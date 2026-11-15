import { Classroom } from '../models/Classroom.js';
import { User } from '../models/User.js';
import { Planner } from '../models/Planner.js';
import { TestResult } from '../models/TestResult.js';
import { ChatMessage } from '../models/ChatMessage.js';
import { ClassroomChat } from '../models/ClassroomChat.js';
import { Syllabus } from '../models/Syllabus.js';
import { SyllabusTopic } from '../models/SyllabusTopic.js';
import { PrivateMessage } from '../models/PrivateMessage.js';
import { createNotification } from './notificationController.js';
import { parseSyllabusWithGemini } from '../services/geminiService.js';
import { injectClassroomScheduleIntoStudent } from '../services/schedulingEngine.js';

const generateJoinCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'PREP-';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

export const createClassroom = async (req, res, next) => {
  try {
    const { name, classroomName, subject, scheduleTime, description, targetClass = 'MCA' } = req.body;
    const finalName = name || classroomName;

    if (!finalName || !finalName.trim()) {
      return res.status(400).json({ success: false, error: 'Classroom name is required.' });
    }

    let joinCode = generateJoinCode();
    // Ensure uniqueness
    while (await Classroom.findOne({ joinCode })) {
      joinCode = generateJoinCode();
    }

    const classroom = await Classroom.create({
      teacherId: req.user._id,
      classroomName: finalName.trim(),
      joinCode,
      targetClass: targetClass || 'MCA',
      subject: subject || 'Computer Science & Engineering',
      scheduleTime: scheduleTime || '09:00 - 10:30',
      description: description || 'Interactive learning, daily study tracking, automated mock testing, and doubt clearance.',
      studentIds: [],
      materials: [
        { title: 'Data Structures & Algorithms Handbook', fileType: 'PDF', description: 'Core tree and graph invariants' },
        { title: 'Computer Networks Lecture Notes', fileType: 'PDF', description: 'Transport layer protocols and subnetting' }
      ],
      homework: [
        { title: 'BST Balancing Practice Problem Set', dueDate: '2026-10-01', documentCount: 2, instructions: 'Implement left and right AVL rotations' },
        { title: 'TCP Flow Control Analysis Worksheet', dueDate: '2026-10-05', documentCount: 1, instructions: 'Analyze sliding window congestion logs' }
      ],
      syllabusTextbooks: [
        { title: 'Algorithms Manual', badgeColor: 'indigo', code: 'A' },
        { title: 'Computer Networks Essentials', badgeColor: 'teal', code: 'B' }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Classroom created successfully!',
      classroom
    });
  } catch (error) {
    next(error);
  }
};

export const getClassroomMetrics = async (req, res, next) => {
  try {
    // Find classroom belonging to educator or specified in query
    let classroom = null;
    if (req.query.classroomId) {
      classroom = await Classroom.findById(req.query.classroomId).populate('studentIds', '-passwordHash');
    } else {
      classroom = await Classroom.findOne({ teacherId: req.user._id }).populate('studentIds', '-passwordHash');
    }

    // If teacher hasn't created a classroom yet, check if any exists or create a default demo one
    if (!classroom) {
      const allClassrooms = await Classroom.find().populate('studentIds', '-passwordHash');
      if (allClassrooms.length > 0) {
        classroom = allClassrooms[0];
      } else {
        // Auto-seed an active classroom for immediate demonstration
        classroom = await Classroom.create({
          teacherId: req.user._id,
          classroomName: 'MCA Batch 2026 - Systems Core',
          joinCode: 'PREP-2026',
          subject: 'Computer Science & Engineering',
          scheduleTime: '08:00 - 09:30',
          studentIds: [],
          materials: [
            { title: 'Binary Trees & Graphs Quick Reference', fileType: 'PDF' },
            { title: 'OSI & TCP/IP Comparison Chart', fileType: 'PDF' }
          ],
          homework: [
            { title: 'Dynamic Programming Weekly Drill', dueDate: '2026-09-30', documentCount: 2 }
          ],
          syllabusTextbooks: [
            { title: 'Data Structures Compendium', badgeColor: 'amber', code: 'A' },
            { title: 'Computer Networks Guide', badgeColor: 'purple', code: 'B' }
          ]
        });
      }
    }

    // Fetch all enrolled students
    let enrolledStudents = classroom.studentIds || [];

    // If roster is empty, include registered students for rich educator metrics
    if (enrolledStudents.length === 0) {
      enrolledStudents = await User.find({ role: 'student' }).select('-passwordHash').limit(10);
    }

    let atRiskCount = 0;
    const studentRoster = await Promise.all(
      enrolledStudents.map(async (student) => {
        const studentId = student._id;

        // Fetch planner progress
        const planner = await Planner.findOne({ studentId });
        let totalTopics = 0;
        let completedTopics = 0;

        if (planner && planner.schedule) {
          planner.schedule.forEach(day => {
            day.topics.forEach(t => {
              totalTopics++;
              if (t.completed) completedTopics++;
            });
          });
        }

        const completionRate = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 45;

        // Fetch recent test scores
        const recentTests = await TestResult.find({ studentId }).sort({ completedAt: -1 }).limit(3);
        const avgScore = recentTests.length > 0
          ? Math.round(recentTests.reduce((a, b) => a + b.scorePercentage, 0) / recentTests.length)
          : 68;

        const isAtRisk = student.dynamicStatus === 'NEEDS_ATTENTION' || completionRate < 40 || avgScore < 50;
        if (isAtRisk) atRiskCount++;

        const dynamicStatus = isAtRisk ? 'NEEDS_ATTENTION' : (completionRate > 75 ? 'EXCELLENT' : 'IMPROVING');
        const riskLevel = isAtRisk ? (avgScore < 50 ? 'AT_RISK' : 'NEEDS_ATTENTION') : (completionRate > 75 ? 'EXCELLENT' : 'IMPROVING');
        const xp = student.gamification?.xp || 0;
        const streak = student.gamification?.currentStreak || 0;

        return {
          _id: student._id,
          name: student.name,
          email: student.email,
          avatarUrl: student.profile?.avatarUrl || '',
          studentClass: student.profile?.studentClass || 'MCA',
          targetExam: student.profile?.targetExam || 'Final Exam',
          xpPoints: xp,
          xp,
          streakCount: streak,
          streak,
          completionRate,
          averageScore: avgScore,
          avgScore,
          dynamicStatus,
          riskLevel,
          lastActiveDate: student.gamification?.lastActiveDate || student.updatedAt
        };
      })
    );

    const totalStudents = studentRoster.length;
    const avgCompletionRate = totalStudents > 0
      ? Math.round(studentRoster.reduce((sum, s) => sum + s.completionRate, 0) / totalStudents)
      : 0;
    const avgXP = totalStudents > 0
      ? Math.round(studentRoster.reduce((sum, s) => sum + (s.xp || 0), 0) / totalStudents)
      : 0;

    const metricsObj = {
      totalStudents,
      avgCompletionRate,
      avgXP,
      atRiskCount
    };

    res.status(200).json({
      success: true,
      classroomId: classroom._id,
      classroomName: classroom.classroomName,
      targetClass: classroom.targetClass || 'MCA',
      isPinned: !!classroom.isPinned,
      joinCode: classroom.joinCode,
      totalStudents,
      atRiskCount,
      metrics: metricsObj,
      students: studentRoster,
      materials: classroom.materials || [],
      homework: classroom.homework || [],
      syllabusTextbooks: classroom.syllabusTextbooks || []
    });
  } catch (error) {
    next(error);
  }
};

export const getMyClassrooms = async (req, res, next) => {
  try {
    let classrooms = [];
    if (req.user.role === 'educator' || req.user.role === 'teacher') {
      classrooms = await Classroom.find({ teacherId: req.user._id }).sort({ isPinned: -1, createdAt: -1 });
      if (classrooms.length === 0) {
        classrooms = await Classroom.find().sort({ isPinned: -1, createdAt: -1 }).limit(5);
      }
    } else {
      if (req.user.classroomId) {
        classrooms = await Classroom.find({ _id: req.user.classroomId });
      }
      if (classrooms.length === 0) {
        classrooms = await Classroom.find().sort({ isPinned: -1, createdAt: -1 }).limit(5);
      }
    }

    res.status(200).json({
      success: true,
      classrooms
    });
  } catch (error) {
    next(error);
  }
};

export const togglePinClassroom = async (req, res, next) => {
  try {
    const { id } = req.params;
    const classroom = await Classroom.findById(id);
    if (!classroom) {
      return res.status(404).json({ success: false, error: 'Classroom not found.' });
    }
    classroom.isPinned = !classroom.isPinned;
    await classroom.save();

    res.status(200).json({
      success: true,
      message: classroom.isPinned ? 'Classroom pinned to top!' : 'Classroom unpinned.',
      isPinned: classroom.isPinned,
      classroom
    });
  } catch (error) {
    next(error);
  }
};

export const addMaterial = async (req, res, next) => {
  try {
    const { classroomId, title, description, fileType } = req.body;
    const classroom = await Classroom.findById(classroomId);
    if (!classroom) return res.status(404).json({ success: false, error: 'Classroom not found.' });

    classroom.materials.push({
      title,
      description: description || '',
      fileType: fileType || 'PDF',
      uploadedAt: new Date()
    });

    await classroom.save();
    res.status(200).json({ success: true, materials: classroom.materials });
  } catch (error) {
    next(error);
  }
};

export const addHomework = async (req, res, next) => {
  try {
    const { classroomId, title, dueDate, instructions, questions, attachmentUrl, attachmentName } = req.body;
    const classroom = await Classroom.findById(classroomId);
    if (!classroom) return res.status(404).json({ success: false, error: 'Classroom not found.' });

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: 'Homework title is required.' });
    }

    let parsedQuestions = [];
    if (Array.isArray(questions)) {
      parsedQuestions = questions.filter(q => q && String(q).trim()).map(q => String(q).trim());
    } else if (typeof questions === 'string' && questions.trim()) {
      parsedQuestions = questions.split('\n').map(q => q.trim()).filter(Boolean);
    }

    const newHw = {
      title: title.trim(),
      dueDate: dueDate || '',
      instructions: instructions || '',
      questions: parsedQuestions,
      attachmentUrl: attachmentUrl || '',
      attachmentName: attachmentName || '',
      documentCount: attachmentUrl ? 1 : (parsedQuestions.length > 0 ? 1 : 0),
      assignedAt: new Date(),
      uploadedBy: req.user?.name || 'Educator'
    };

    classroom.homework.push(newHw);
    await classroom.save();

    // Notify enrolled students
    const studentIds = classroom.studentIds || [];
    for (const stId of studentIds) {
      await createNotification({
        recipientId: stId,
        senderId: req.user._id,
        senderName: req.user.name,
        type: 'HOMEWORK',
        title: 'New Homework Questions Assigned 📝',
        message: `${req.user.name} assigned homework "${title.trim()}" in ${classroom.classroomName}.`,
        link: '/classroom'
      });
    }

    // Post announcement in classroom group chat
    await ChatMessage.create({
      classroomId: classroom._id,
      senderId: req.user._id,
      senderName: req.user.name,
      senderRole: 'educator',
      messageType: 'ANNOUNCEMENT',
      content: `📝 New Assignment Assigned: "${title.trim()}". Check the Homework panel to review questions.`
    });

    res.status(201).json({
      success: true,
      message: 'Homework assigned and questions posted to classroom.',
      homework: classroom.homework
    });
  } catch (error) {
    next(error);
  }
};

export const uploadClassroomHomework = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, dueDate, instructions, questions } = req.body;
    const classroom = await Classroom.findById(id);
    if (!classroom) return res.status(404).json({ success: false, error: 'Classroom not found.' });

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: 'Homework title is required.' });
    }

    let parsedQuestions = [];
    if (Array.isArray(questions)) {
      parsedQuestions = questions.filter(q => q && String(q).trim()).map(q => String(q).trim());
    } else if (typeof questions === 'string' && questions.trim()) {
      parsedQuestions = questions.split('\n').map(q => q.trim()).filter(Boolean);
    }

    let attachmentUrl = '';
    let attachmentName = '';
    if (req.file) {
      attachmentUrl = `/uploads/materials/${req.file.filename}`;
      attachmentName = req.file.originalname;
    }

    const newHw = {
      title: title.trim(),
      dueDate: dueDate || '',
      instructions: instructions || '',
      questions: parsedQuestions,
      attachmentUrl,
      attachmentName,
      documentCount: req.file ? 1 : 0,
      assignedAt: new Date(),
      uploadedBy: req.user?.name || 'Educator'
    };

    classroom.homework.push(newHw);
    await classroom.save();

    // Notify enrolled students
    const studentIds = classroom.studentIds || [];
    for (const stId of studentIds) {
      await createNotification({
        recipientId: stId,
        senderId: req.user._id,
        senderName: req.user.name,
        type: 'HOMEWORK',
        title: 'New Homework Uploaded 📝',
        message: `${req.user.name} uploaded homework "${title.trim()}" in ${classroom.classroomName}.`,
        link: '/classroom'
      });
    }

    // Post announcement in classroom group chat
    await ChatMessage.create({
      classroomId: classroom._id,
      senderId: req.user._id,
      senderName: req.user.name,
      senderRole: 'educator',
      messageType: 'ANNOUNCEMENT',
      content: `📝 Homework Uploaded: "${title.trim()}". Review questions and instructions in the Classroom Homework panel.`,
      attachment: req.file ? {
        name: req.file.originalname,
        url: attachmentUrl,
        fileType: req.file.originalname.split('.').pop().toUpperCase(),
        sizeBytes: req.file.size
      } : undefined
    });

    res.status(201).json({
      success: true,
      message: 'Homework uploaded successfully and posted to classroom.',
      homework: classroom.homework
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get messages for a classroom (Requirement 5: Classroom Chat Storage Engine)
 */
export const getClassroomMessages = async (req, res, next) => {
  try {
    const { id } = req.params;
    const classroom = await Classroom.findById(id);
    if (!classroom) {
      return res.status(404).json({ success: false, error: 'Classroom not found.' });
    }

    // Authorization: User must be teacher or enrolled student
    const isTeacher = classroom.teacherId.toString() === req.user._id.toString();
    const isEnrolled = (classroom.studentIds || []).some(sId => sId.toString() === req.user._id.toString());
    const isSpecialStudent = req.user.classroomId && req.user.classroomId.toString() === classroom._id.toString();

    if (!isTeacher && !isEnrolled && !isSpecialStudent && req.user.role !== 'educator' && req.user.role !== 'teacher') {
      return res.status(403).json({ success: false, error: 'Unauthorized to view this classroom.' });
    }

    // Query dedicated ClassroomChat collection
    let messages = await ClassroomChat.find({ classroom_id: id }).sort({ created_at: 1 }).limit(100);

    // Fallback if ClassroomChat has no messages yet
    if (!messages || messages.length === 0) {
      messages = await ChatMessage.find({ classroomId: id }).sort({ createdAt: 1 }).limit(100);
    }

    // Normalize messages matching Requirement 5 schema
    const formattedMessages = messages.map(m => {
      const mObj = m.toObject ? m.toObject() : m;
      return {
        _id: mObj._id || mObj.id,
        id: mObj._id || mObj.id,
        classroom_id: mObj.classroom_id || mObj.classroomId,
        classroomId: mObj.classroom_id || mObj.classroomId,
        sender_id: mObj.sender_id || mObj.senderId,
        senderId: mObj.sender_id || mObj.senderId,
        sender_role: mObj.sender_role || mObj.senderRole || 'student',
        senderRole: mObj.sender_role || mObj.senderRole || 'student',
        sender_name: mObj.sender_name || mObj.senderName || 'Student',
        senderName: mObj.sender_name || mObj.senderName || 'Student',
        sender_avatar: mObj.sender_avatar || mObj.senderAvatar || '',
        senderAvatar: mObj.sender_avatar || mObj.senderAvatar || '',
        message_text: mObj.message_text || mObj.message || mObj.content || '',
        message: mObj.message || mObj.message_text || mObj.content || '',
        content: mObj.message || mObj.message_text || mObj.content || '',
        message_type: mObj.message_type || mObj.messageType || 'CHAT',
        messageType: mObj.message_type || mObj.messageType || 'CHAT',
        attachment: mObj.attachment || {},
        timestamp: mObj.created_at || mObj.createdAt || new Date(),
        created_at: mObj.created_at || mObj.createdAt || new Date(),
        createdAt: mObj.created_at || mObj.createdAt || new Date()
      };
    });

    res.status(200).json({
      success: true,
      messages: formattedMessages
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Post a message to classroom group chat (Requirement 5: Real-time Classroom Chat Persistence)
 */
export const sendClassroomMessage = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { content, message, message_text, messageType = 'CHAT', attachment = null } = req.body;
    const finalContent = (content || message || message_text || '').trim();

    if (!finalContent) {
      return res.status(400).json({ success: false, error: 'Message content cannot be empty.' });
    }

    const classroom = await Classroom.findById(id);
    if (!classroom) {
      return res.status(404).json({ success: false, error: 'Classroom not found.' });
    }

    const isEducator = req.user.role === 'educator' || req.user.role === 'teacher';
    const isTeacher = classroom.teacherId.toString() === req.user._id.toString();
    const isEnrolled = (classroom.studentIds || []).some(sId => sId.toString() === req.user._id.toString());
    const isSpecialStudent = req.user.classroomId && req.user.classroomId.toString() === classroom._id.toString();

    if (!isTeacher && !isEnrolled && !isSpecialStudent && !isEducator) {
      return res.status(403).json({ success: false, error: 'Unauthorized to post in this classroom.' });
    }

    const senderRole = isEducator ? 'teacher' : 'student';

    // Store in dedicated ClassroomChat engine
    const newChat = await ClassroomChat.create({
      classroom_id: id,
      sender_id: req.user._id,
      sender_role: senderRole,
      sender_name: req.user.name,
      sender_avatar: req.user.profile?.avatarUrl || '',
      message: finalContent,
      message_text: finalContent,
      message_type: isEducator && messageType === 'ANNOUNCEMENT' ? 'ANNOUNCEMENT' : 'CHAT',
      attachment: attachment || {},
      created_at: new Date()
    });

    // Sync to ChatMessage for backward compatibility
    await ChatMessage.create({
      classroomId: id,
      senderId: req.user._id,
      senderName: req.user.name,
      senderRole: isEducator ? 'educator' : 'student',
      senderAvatar: req.user.profile?.avatarUrl || '',
      messageType: isEducator && messageType === 'ANNOUNCEMENT' ? 'ANNOUNCEMENT' : 'CHAT',
      content: finalContent,
      attachment: attachment || {}
    });

    // If teacher posts an announcement, notify students
    if (isEducator) {
      const studentIds = classroom.studentIds || [];
      for (const stId of studentIds) {
        if (stId.toString() !== req.user._id.toString()) {
          await createNotification({
            recipientId: stId,
            senderId: req.user._id,
            senderName: req.user.name,
            type: messageType === 'ANNOUNCEMENT' ? 'CLASSROOM_ANNOUNCEMENT' : 'TEACHER_MESSAGE',
            title: messageType === 'ANNOUNCEMENT' ? `Classroom Announcement 📢` : `Message in ${classroom.classroomName}`,
            message: finalContent.slice(0, 140),
            link: '/classroom'
          });
        }
      }
    }

    res.status(201).json({
      success: true,
      message: newChat
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Teacher Syllabus Deployment & Broadcast (Requirement 3):
 * When a teacher submits/updates a syllabus, automatically deploy and inject study plans
 * into personal calendars for every student joined in that classroom.
 */
export const deployClassroomSyllabus = async (req, res, next) => {
  try {
    const { id } = req.params;
    let classroom = null;

    if (id && id !== 'deploy' && id !== 'undefined') {
      classroom = await Classroom.findById(id);
    }

    if (!classroom) {
      if (req.user.role === 'educator' || req.user.role === 'teacher') {
        classroom = await Classroom.findOne({ teacherId: req.user._id });
        if (!classroom) {
          const list = await Classroom.find().sort({ createdAt: -1 });
          if (list.length > 0) classroom = list[0];
        }
      }
    }

    if (!classroom) {
      return res.status(404).json({ success: false, error: 'Classroom not found.' });
    }

    // Authorization: Must be teacher/educator
    if (classroom.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'educator' && req.user.role !== 'teacher') {
      return res.status(403).json({ success: false, error: 'Only the classroom educator can deploy syllabus.' });
    }

    let originalname = 'syllabus.txt';
    let mimetype = 'text/plain';
    let buffer = null;
    let size = 0;

    if (req.file) {
      originalname = req.file.originalname;
      mimetype = req.file.mimetype;
      size = req.file.size;
      buffer = req.file.buffer;
    } else if (req.body.syllabusText && req.body.syllabusText.trim()) {
      const rawText = req.body.syllabusText.trim();
      buffer = Buffer.from(rawText, 'utf-8');
      size = buffer.length;
      originalname = req.body.courseTitle ? `${req.body.courseTitle.trim()}.txt` : 'syllabus_input.txt';
      mimetype = 'text/plain';
    } else {
      return res.status(400).json({
        success: false,
        error: 'Invalid syllabus image or unable to fetch data. Please upload a clear image of your syllabus.'
      });
    }

    // Call Gemini extraction service with strict validation guardrail
    const extractedData = await parseSyllabusWithGemini(buffer, mimetype, originalname);

    if (!extractedData || !Array.isArray(extractedData.subjects) || extractedData.subjects.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid syllabus image or unable to fetch data. Please upload a clear image of your syllabus.'
      });
    }

    let totalTopics = 0;
    const subjects = (extractedData.subjects || []).map(sub => {
      const units = (sub.units || []).map(u => {
        const uTopics = (u.topics || []).map(t => {
          totalTopics++;
          return {
            topicName: t.topicName,
            subtopics: Array.isArray(t.subtopics) ? t.subtopics : [],
            estimatedMinutes: Number(t.estimatedMinutes) || 60,
            difficulty: t.difficulty || 'MEDIUM'
          };
        });
        return {
          unitName: u.unitName || 'Unit',
          chapter: u.chapter || '',
          topics: uTopics
        };
      });

      let flatTopics = (sub.topics || []).map(t => ({
        topicName: t.topicName,
        subtopics: Array.isArray(t.subtopics) ? t.subtopics : [],
        estimatedMinutes: Number(t.estimatedMinutes) || 60,
        difficulty: t.difficulty || 'MEDIUM'
      }));

      if (flatTopics.length === 0 && units.length > 0) {
        flatTopics = units.flatMap(u => u.topics);
      }

      if (units.length === 0 && flatTopics.length > 0) {
        totalTopics += flatTopics.length;
      }

      return {
        subjectName: sub.subjectName,
        units,
        topics: flatTopics
      };
    });

    if (totalTopics === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid syllabus image or unable to fetch data. Please upload a clear image of your syllabus.'
      });
    }

    const syllabus = await Syllabus.create({
      userId: req.user._id,
      originalFilename: originalname,
      fileMimeType: mimetype,
      fileSizeBytes: size,
      courseTitle: req.body.courseTitle?.trim() || extractedData.courseTitle || `${classroom.classroomName} Syllabus`,
      subjects,
      totalTopics,
      parsedAt: new Date()
    });

    // Update Classroom with deployed syllabus
    classroom.syllabusId = syllabus._id;
    classroom.syllabus = {
      courseTitle: syllabus.courseTitle,
      subjects: syllabus.subjects,
      totalTopics: syllabus.totalTopics,
      publishedAt: new Date()
    };
    await classroom.save();

    // Store SyllabusTopics (Requirement 6)
    for (const sub of subjects) {
      for (const unit of (sub.units || [])) {
        for (const t of (unit.topics || [])) {
          await SyllabusTopic.create({
            source_type: 'TEACHER_CLASSROOM',
            classroom_id: classroom._id,
            student_id: null,
            title: t.topicName,
            chapter: unit.unitName || unit.chapter || '',
            subject_name: sub.subjectName,
            subtopics: t.subtopics || [],
            estimated_minutes: t.estimatedMinutes || 60,
            difficulty: t.difficulty || 'MEDIUM'
          });
        }
      }
    }

    // Automated Schedule Ingestion: Inject into every enrolled student's personal calendar
    const enrolledStudents = classroom.studentIds || [];
    for (const stId of enrolledStudents) {
      await injectClassroomScheduleIntoStudent({
        studentId: stId,
        classroom,
        syllabus
      });

      await createNotification({
        recipientId: stId,
        senderId: req.user._id,
        senderName: req.user.name,
        type: 'SYLLABUS',
        title: 'New Classroom Syllabus Published 📚',
        message: `${req.user.name} published the syllabus for ${classroom.classroomName}. Your study plan has been updated!`,
        link: '/planner'
      });
    }

    // Post announcement in ClassroomChat
    await ClassroomChat.create({
      classroom_id: classroom._id,
      sender_id: req.user._id,
      sender_name: req.user.name,
      sender_role: 'teacher',
      message: `📚 Course Syllabus Published: "${syllabus.courseTitle}". Structured daily study plans have been automatically generated and injected into all joined students' calendars.`,
      message_text: `📚 Course Syllabus Published: "${syllabus.courseTitle}". Structured daily study plans have been automatically generated and injected into all joined students' calendars.`,
      message_type: 'ANNOUNCEMENT',
      created_at: new Date()
    });

    res.status(201).json({
      success: true,
      message: `Syllabus deployed to ${classroom.classroomName} and injected into all ${enrolledStudents.length} enrolled students' study plans.`,
      syllabus,
      classroom
    });
  } catch (error) {
    const errorMsg = error.message && error.message.includes('Invalid syllabus image')
      ? error.message
      : 'Invalid syllabus image or unable to fetch data. Please upload a clear image of your syllabus.';
    return res.status(400).json({
      success: false,
      error: errorMsg
    });
  }
};

/**
 * Student Code-Based Classroom Join (Requirement 3):
 * Enrolls student and triggers automated schedule ingestion from teacher syllabus.
 */
export const joinClassroomByCode = async (req, res, next) => {
  try {
    const { joinCode } = req.body;

    if (!joinCode) {
      return res.status(400).json({ success: false, error: 'Classroom join code is required.' });
    }

    const code = joinCode.trim().toUpperCase();
    const classroom = await Classroom.findOne({ joinCode: code });

    if (!classroom) {
      return res.status(404).json({
        success: false,
        error: `No classroom found with code "${code}". Please verify with your teacher.`
      });
    }

    // Enroll student in classroom
    const strUserId = req.user._id.toString();
    const alreadyEnrolled = (classroom.studentIds || []).some(id => id.toString() === strUserId);
    if (!alreadyEnrolled) {
      classroom.studentIds.push(req.user._id);
      await classroom.save();
    }

    // Update user reference
    const user = await User.findById(req.user._id);
    if (user) {
      user.classroomId = classroom._id;
      await user.save();
    }

    // Automated Schedule Ingestion on Join (Requirement 3)
    let planInjected = false;
    if (classroom.syllabus && classroom.syllabus.subjects && classroom.syllabus.subjects.length > 0) {
      await injectClassroomScheduleIntoStudent({
        studentId: req.user._id,
        classroom,
        syllabus: classroom.syllabus
      });
      planInjected = true;

      await createNotification({
        recipientId: req.user._id,
        senderId: classroom.teacherId,
        type: 'SYLLABUS',
        title: 'Classroom Study Plan Synced 📅',
        message: `Welcome to ${classroom.classroomName}! The teacher's published syllabus study plan has been scheduled into your personal calendar.`,
        link: '/planner'
      });
    }

    res.status(200).json({
      success: true,
      message: `Successfully joined ${classroom.classroomName}!${planInjected ? ' Teacher study plan synced to your calendar.' : ''}`,
      classroom,
      planInjected
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Upload learning material file with notifications (Requirement 5: Teacher File Upload)
 */
export const uploadClassroomMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, subject } = req.body;

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Please select a file to upload.' });
    }

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, error: 'Material title is required.' });
    }

    const classroom = await Classroom.findById(id);
    if (!classroom) {
      return res.status(404).json({ success: false, error: 'Classroom not found.' });
    }

    // Verify teacher authorization
    if (classroom.teacherId.toString() !== req.user._id.toString() && req.user.role !== 'educator' && req.user.role !== 'teacher') {
      return res.status(403).json({ success: false, error: 'Only the educator can upload materials to this classroom.' });
    }

    const ext = req.file.originalname.split('.').pop().toUpperCase();
    const downloadUrl = `/uploads/materials/${req.file.filename}`;

    const newMaterial = {
      title: title.trim(),
      description: description || '',
      fileType: ext || 'PDF',
      downloadUrl,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      uploadedAt: new Date()
    };

    classroom.materials.push(newMaterial);
    await classroom.save();

    // Notify all enrolled students (Requirement 5: "When a teacher uploads new material: create notification")
    const studentIds = classroom.studentIds || [];
    for (const stId of studentIds) {
      await createNotification({
        recipientId: stId,
        senderId: req.user._id,
        senderName: req.user.name,
        type: 'STUDY_MATERIAL',
        title: 'New Study Material Uploaded 📂',
        message: `${req.user.name} posted "${title.trim()}" in ${classroom.classroomName}.`,
        link: '/classroom'
      });
    }

    // Also post an automated material notice in classroom group chat
    await ChatMessage.create({
      classroomId: classroom._id,
      senderId: req.user._id,
      senderName: req.user.name,
      senderRole: 'educator',
      messageType: 'MATERIAL',
      content: `Uploaded new study material: "${title.trim()}" (${ext})`,
      attachment: {
        name: req.file.originalname,
        url: downloadUrl,
        fileType: ext,
        sizeBytes: req.file.size
      }
    });

    res.status(201).json({
      success: true,
      message: 'Learning material uploaded successfully and students notified.',
      material: newMaterial,
      materials: classroom.materials
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Teacher sends direct private message to a specific student (Requirement 8)
 */
export const sendTeacherDirectMessage = async (req, res, next) => {
  try {
    const { studentId, message, subject = 'Academic Notice' } = req.body;

    if (!studentId || !message || !message.trim()) {
      return res.status(400).json({ success: false, error: 'Student ID and message text are required.' });
    }

    const student = await User.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, error: 'Target student not found.' });
    }

    // Save message record
    const privateMsg = await PrivateMessage.create({
      teacherId: req.user._id,
      studentId: student._id,
      teacherName: req.user.name,
      studentName: student.name,
      subject: subject.trim(),
      message: message.trim()
    });

    // Create Notification ONLY for that specific student (Requirement 8)
    await createNotification({
      recipientId: student._id,
      senderId: req.user._id,
      senderName: req.user.name,
      type: 'TEACHER_MESSAGE',
      title: `Private Message from ${req.user.name} ✉️`,
      message: message.trim(),
      link: '/classroom',
      metadata: { privateMessageId: privateMsg._id, subject: subject.trim() }
    });

    res.status(200).json({
      success: true,
      message: `Message successfully delivered to ${student.name}.`,
      directMessage: privateMsg
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get private direct messages for student or teacher
 */
export const getMyDirectMessages = async (req, res, next) => {
  try {
    const query = req.user.role === 'educator' || req.user.role === 'teacher'
      ? { teacherId: req.user._id }
      : { studentId: req.user._id };

    const messages = await PrivateMessage.find(query).sort({ createdAt: -1 }).limit(50);

    res.status(200).json({
      success: true,
      messages
    });
  } catch (error) {
    next(error);
  }
};
