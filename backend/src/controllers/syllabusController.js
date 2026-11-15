import { Syllabus } from '../models/Syllabus.js';
import { SyllabusTopic } from '../models/SyllabusTopic.js';
import { parseSyllabusWithGemini } from '../services/geminiService.js';
import { createNotification } from './notificationController.js';

export const uploadSyllabus = async (req, res, next) => {
  try {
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

    // Call Gemini extraction service with strict validation guardrails
    const extractedData = await parseSyllabusWithGemini(buffer, mimetype, originalname);

    if (!extractedData || !Array.isArray(extractedData.subjects) || extractedData.subjects.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Invalid syllabus image or unable to fetch data. Please upload a clear image of your syllabus.'
      });
    }

    // Calculate total topics and sanitize subjects & units
    let totalTopics = 0;
    const subjects = (extractedData.subjects || []).map(sub => {
      // Map units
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

      // Also ensure flat topics array for compatibility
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
      courseTitle: extractedData.courseTitle || 'Extracted Course Syllabus',
      subjects,
      totalTopics,
      parsedAt: new Date()
    });

    // Populate dedicated SyllabusTopic collection (Requirement 6)
    for (const sub of subjects) {
      for (const unit of (sub.units || [])) {
        for (const t of (unit.topics || [])) {
          await SyllabusTopic.create({
            source_type: 'STUDENT_UPLOAD',
            classroom_id: null,
            student_id: req.user._id,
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

    // Notify user of successful extraction
    await createNotification({
      recipientId: req.user._id,
      type: 'SYSTEM',
      title: 'Syllabus Extracted by Gemini AI 📚',
      message: `Extracted ${totalTopics} topics across ${subjects.length} subjects for "${syllabus.courseTitle}". Ready for study planning.`,
      link: '/syllabus'
    });

    res.status(201).json({
      success: true,
      message: 'Syllabus successfully parsed with Gemini AI.',
      syllabus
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

export const getSyllabusById = async (req, res, next) => {
  try {
    const syllabus = await Syllabus.findById(req.params.id);
    if (!syllabus) {
      return res.status(404).json({ success: false, error: 'Syllabus not found.' });
    }

    res.status(200).json({
      success: true,
      syllabus
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update and persist edited syllabus structure (Requirement 2: review/edit topics)
 */
export const updateSyllabusStructure = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { courseTitle, subjects } = req.body;

    const syllabus = await Syllabus.findById(id);
    if (!syllabus) {
      return res.status(404).json({ success: false, error: 'Syllabus not found.' });
    }

    // Verify ownership
    if (syllabus.userId.toString() !== req.user._id.toString() && req.user.role !== 'educator' && req.user.role !== 'teacher') {
      return res.status(403).json({ success: false, error: 'Unauthorized to edit this syllabus.' });
    }

    if (courseTitle) syllabus.courseTitle = courseTitle.trim();

    if (Array.isArray(subjects)) {
      let totalTopics = 0;
      syllabus.subjects = subjects.map(sub => {
        const units = (sub.units || []).map(u => ({
          unitName: u.unitName || 'Unit',
          chapter: u.chapter || '',
          topics: (u.topics || []).map(t => {
            totalTopics++;
            return {
              topicName: t.topicName,
              subtopics: Array.isArray(t.subtopics) ? t.subtopics : [],
              estimatedMinutes: Number(t.estimatedMinutes) || 60,
              difficulty: t.difficulty || 'MEDIUM'
            };
          })
        }));

        let flatTopics = (sub.topics || []).map(t => ({
          topicName: t.topicName,
          subtopics: Array.isArray(t.subtopics) ? t.subtopics : [],
          estimatedMinutes: Number(t.estimatedMinutes) || 60,
          difficulty: t.difficulty || 'MEDIUM'
        }));

        if (flatTopics.length === 0 && units.length > 0) {
          flatTopics = units.flatMap(u => u.topics);
        } else if (units.length === 0 && flatTopics.length > 0) {
          totalTopics += flatTopics.length;
        }

        return {
          subjectName: sub.subjectName,
          units,
          topics: flatTopics
        };
      });

      syllabus.totalTopics = totalTopics;
    }

    await syllabus.save();

    res.status(200).json({
      success: true,
      message: 'Syllabus structure successfully updated and saved in database.',
      syllabus
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all syllabi belonging to the logged in student / educator
 */
export const getMySyllabuses = async (req, res, next) => {
  try {
    const syllabuses = await Syllabus.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      syllabuses
    });
  } catch (error) {
    next(error);
  }
};
