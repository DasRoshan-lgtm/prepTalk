import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { Classroom } from '../models/Classroom.js';
import { injectClassroomScheduleIntoStudent } from '../services/schedulingEngine.js';
import { createNotification } from './notificationController.js';

const generateToken = (userId, role) => {
  const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_preptalk_2026_dev';
  const expiresIn = process.env.JWT_EXPIRES_IN || '24h';
  return jwt.sign({ userId, role }, secret, { expiresIn });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'student', studentClass = 'MCA' } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide name, email, and password.'
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: 'An account with this email address already exists.'
      });
    }

    // Salt and hash password (12 rounds)
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    const normalizedRole = (role || 'student').toLowerCase() === 'educator' || (role || '').toUpperCase() === 'TEACHER'
      ? 'educator'
      : 'student';

    const user = await User.create({
      name,
      email: email.toLowerCase().trim(),
      passwordHash,
      role: normalizedRole,
      profile: {
        studentClass: studentClass || 'MCA',
        targetExam: 'Final Examination 2026',
        dailyAvailableHours: 2,
        preferredStudyDays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
      },
      gamification: {
        xp: 100, // Welcome bonus
        currentStreak: 1,
        longestStreak: 1,
        lastActiveDate: new Date(),
        badges: [
          {
            badgeId: 'WELCOME',
            title: 'Welcome Scholar',
            description: 'Joined the PREPTALK AI learning ecosystem',
            icon: '🎓'
          }
        ]
      }
    });

    const token = generateToken(user._id, user.role);

    const userObj = user.toJSON();
    delete userObj.passwordHash;

    res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      token,
      user: userObj
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both email and password.'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password.'
      });
    }

    // Refresh streak / activity on login
    if (user.role === 'student') {
      user.gamification.lastActiveDate = new Date();
      await user.save();
    }

    const token = generateToken(user._id, user.role);

    const userObj = user.toJSON();
    delete userObj.passwordHash;

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: userObj
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    res.status(200).json({
      success: true,
      user
    });
  } catch (error) {
    next(error);
  }
};

export const joinClassroom = async (req, res, next) => {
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

    // Add student to classroom roster if not already present
    if (!classroom.studentIds.includes(req.user._id)) {
      classroom.studentIds.push(req.user._id);
      await classroom.save();
    }

    // Update user's classroom reference
    const user = await User.findById(req.user._id);
    user.classroomId = classroom._id;
    await user.save();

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
      message: `Successfully enrolled into ${classroom.classroomName}!${planInjected ? ' Teacher study plan synced to your calendar.' : ''}`,
      classroom,
      planInjected
    });
  } catch (error) {
    next(error);
  }
};

export const updateMe = async (req, res, next) => {
  try {
    const { name, avatarUrl, targetExam, dailyAvailableHours, preferredStudyDays, studentClass } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    if (name && typeof name === 'string' && name.trim()) {
      user.name = name.trim();
    }

    if (!user.profile) {
      user.profile = {};
    }

    if (avatarUrl !== undefined) user.profile.avatarUrl = avatarUrl;
    if (studentClass !== undefined) user.profile.studentClass = studentClass;
    if (targetExam !== undefined) user.profile.targetExam = targetExam;
    if (dailyAvailableHours !== undefined) user.profile.dailyAvailableHours = Number(dailyAvailableHours);
    if (Array.isArray(preferredStudyDays)) user.profile.preferredStudyDays = preferredStudyDays;

    await user.save();

    const userObj = user.toJSON();
    delete userObj.passwordHash;

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: userObj
    });
  } catch (error) {
    next(error);
  }
};

