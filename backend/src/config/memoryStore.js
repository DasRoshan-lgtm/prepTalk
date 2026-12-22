// Zero-config in-memory data store for immediate out-of-the-box operation
// when an external MongoDB instance is not connected.

let idCounter = 1;
const generateId = () => `mem_${Date.now().toString(36)}_${(idCounter++).toString(36)}`;

class MemoryCollection {
  constructor(name) {
    this.name = name;
    this.data = new Map();
  }

  wrapDoc(doc) {
    if (!doc) return null;
    const self = this;

    // Create an active document instance with .save() and virtuals
    const wrapped = {
      ...doc,
      _id: doc._id || generateId(),
      id: doc.id || doc._id || generateId(),
      save: async function () {
        self.data.set(this._id.toString(), { ...this });
        return this;
      },
      toJSON: function () {
        const copy = { ...this };
        delete copy.save;
        delete copy.toJSON;
        delete copy.toObject;
        return copy;
      },
      toObject: function () {
        return this.toJSON();
      }
    };

    return wrapped;
  }

  async create(obj) {
    const _id = obj._id || generateId();
    const doc = {
      ...obj,
      _id,
      id: obj.id || _id,
      createdAt: obj.createdAt || obj.created_at || new Date(),
      updatedAt: obj.updatedAt || new Date()
    };
    this.data.set(_id.toString(), doc);
    return this.wrapDoc(doc);
  }

  makeQueryChain(initialValue, isList = false) {
    let current = initialValue;
    const chain = {
      select: () => chain,
      sort: (sortObj = {}) => {
        if (isList && Array.isArray(current)) {
          const sortKeys = Object.keys(sortObj);
          if (sortKeys.length > 0) {
            const key = sortKeys[0];
            const dir = sortObj[key];
            current.sort((a, b) => {
              const valA = a[key];
              const valB = b[key];
              if (valA === valB) return 0;
              return (valA > valB ? 1 : -1) * dir;
            });
          }
        }
        return chain;
      },
      limit: (n) => {
        if (isList && Array.isArray(current)) {
          current = current.slice(0, n);
        }
        return chain;
      },
      lean: () => chain,
      populate: (field) => {
        if (field === 'studentIds') {
          const hydrate = (doc) => {
            if (!doc || !Array.isArray(doc.studentIds)) return doc;
            doc.studentIds = doc.studentIds
              .map((sid) => {
                if (sid && typeof sid === 'object' && sid._id) return sid;
                const u = memoryDb.users.data.get(String(sid));
                return u ? memoryDb.users.wrapDoc(u) : null;
              })
              .filter(Boolean);
            return doc;
          };
          if (isList && Array.isArray(current)) current = current.map(hydrate);
          else if (current) current = hydrate(current);
        }
        return chain;
      },
      then: (resolve, reject) => Promise.resolve(current).then(resolve, reject),
      catch: (reject) => Promise.resolve(current).catch(reject),
      finally: (fn) => Promise.resolve(current).finally(fn)
    };
    return chain;
  }

  find(query = {}) {
    const results = [];
    for (const doc of this.data.values()) {
      if (this.matches(doc, query)) {
        results.push(this.wrapDoc(doc));
      }
    }
    return this.makeQueryChain(results, true);
  }

  findOne(query = {}) {
    for (const doc of this.data.values()) {
      if (this.matches(doc, query)) {
        return this.makeQueryChain(this.wrapDoc(doc), false);
      }
    }
    return this.makeQueryChain(null, false);
  }

  findById(id) {
    if (!id) return this.makeQueryChain(null, false);
    const strId = id.toString ? id.toString() : String(id);
    const doc = this.data.get(strId);
    return this.makeQueryChain(doc ? this.wrapDoc(doc) : null, false);
  }

  async findByIdAndUpdate(id, update = {}, options = {}) {
    const existing = await this.findById(id);
    if (!existing) return null;
    const updateFields = update.$set ? { ...update.$set } : { ...update };
    delete updateFields.$inc;
    delete updateFields.$push;

    if (update.$inc) {
      for (const [k, v] of Object.entries(update.$inc)) {
        existing[k] = (Number(existing[k]) || 0) + Number(v);
      }
    }
    if (update.$push) {
      for (const [k, v] of Object.entries(update.$push)) {
        if (!Array.isArray(existing[k])) existing[k] = [];
        existing[k].push(v);
      }
    }

    Object.assign(existing, updateFields);
    existing.updatedAt = new Date();
    this.data.set(existing._id.toString(), { ...existing });
    return this.wrapDoc(existing);
  }

  async findOneAndUpdate(query = {}, update = {}, options = {}) {
    const existing = await this.findOne(query);
    if (!existing) {
      if (options.upsert) {
        return this.create({ ...query, ...(update.$set || update) });
      }
      return null;
    }
    return this.findByIdAndUpdate(existing._id, update, options);
  }

  async updateOne(query = {}, update = {}) {
    const doc = await this.findOne(query);
    if (!doc) return { matchedCount: 0, modifiedCount: 0 };
    await this.findByIdAndUpdate(doc._id, update);
    return { matchedCount: 1, modifiedCount: 1 };
  }

  async updateMany(query = {}, update = {}) {
    let count = 0;
    for (const doc of this.data.values()) {
      if (this.matches(doc, query)) {
        await this.findByIdAndUpdate(doc._id, update);
        count++;
      }
    }
    return { matchedCount: count, modifiedCount: count };
  }

  async deleteOne(query = {}) {
    for (const [id, doc] of this.data.entries()) {
      if (this.matches(doc, query)) {
        this.data.delete(id);
        return { deletedCount: 1 };
      }
    }
    return { deletedCount: 0 };
  }

  async deleteMany(query = {}) {
    let count = 0;
    for (const [id, doc] of this.data.entries()) {
      if (this.matches(doc, query)) {
        this.data.delete(id);
        count++;
      }
    }
    return { deletedCount: count };
  }

  async countDocuments(query = {}) {
    let count = 0;
    for (const doc of this.data.values()) {
      if (this.matches(doc, query)) count++;
    }
    return count;
  }

  matches(doc, query) {
    if (!query || Object.keys(query).length === 0) return true;

    // Handle $or operator
    if (query.$or && Array.isArray(query.$or)) {
      const passesOr = query.$or.some(subQuery => this.matches(doc, subQuery));
      if (!passesOr) return false;
    }

    for (const key of Object.keys(query)) {
      if (key === '$or') continue;
      const qVal = query[key];
      const dVal = doc[key];

      if (qVal && typeof qVal === 'object' && !Array.isArray(qVal) && !(qVal instanceof Date)) {
        // Handle operators
        if (qVal.$in && Array.isArray(qVal.$in)) {
          const strDVal = dVal?.toString ? dVal.toString() : String(dVal);
          const hasMatch = qVal.$in.some(item => {
            const strItem = item?.toString ? item.toString() : String(item);
            return strItem === strDVal;
          });
          if (!hasMatch) return false;
        }
        if (qVal.$ne !== undefined) {
          if (String(dVal) === String(qVal.$ne)) return false;
        }
        if (qVal.$exists !== undefined) {
          const exists = dVal !== undefined && dVal !== null;
          if (qVal.$exists !== exists) return false;
        }
        if (qVal.$gte !== undefined && dVal < qVal.$gte) return false;
        if (qVal.$lte !== undefined && dVal > qVal.$lte) return false;
      } else {
        if (dVal !== undefined && qVal !== undefined) {
          const strD = dVal?.toString ? dVal.toString().toLowerCase() : String(dVal).toLowerCase();
          const strQ = qVal?.toString ? qVal.toString().toLowerCase() : String(qVal).toLowerCase();
          if (strD !== strQ) {
            return false;
          }
        } else if (qVal !== undefined && dVal === undefined) {
          return false;
        }
      }
    }
    return true;
  }
}

export const memoryDb = {
  users: new MemoryCollection('users'),
  syllabuses: new MemoryCollection('syllabuses'),
  planners: new MemoryCollection('planners'),
  testresults: new MemoryCollection('testresults'),
  classrooms: new MemoryCollection('classrooms'),
  notifications: new MemoryCollection('notifications'),
  chatmessages: new MemoryCollection('chatmessages'),
  privatemessages: new MemoryCollection('privatemessages'),
  classroomchats: new MemoryCollection('classroomchats'),
  syllabustopics: new MemoryCollection('syllabustopics'),
  usertopicprogress: new MemoryCollection('usertopicprogress')
};
