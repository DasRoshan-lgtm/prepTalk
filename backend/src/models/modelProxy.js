import mongoose from 'mongoose';
import { memoryDb } from '../config/memoryStore.js';

export function createModelProxy(mongooseModel, collectionName) {
  const memoryStore = memoryDb[collectionName];

  return new Proxy(mongooseModel, {
    get(target, prop) {
      // If MongoDB connection is active (readyState === 1), use native Mongoose
      if (mongoose.connection.readyState === 1) {
        return target[prop];
      }

      // Otherwise delegate to in-memory store
      if (typeof memoryStore[prop] === 'function') {
        return memoryStore[prop].bind(memoryStore);
      }

      return target[prop];
    }
  });
}
