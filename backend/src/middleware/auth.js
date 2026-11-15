import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export const authenticate = async (req, res, next) => {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'Authentication token missing. Please sign in.'
      });
    }

    const secret = process.env.JWT_SECRET || 'super_secret_jwt_key_preptalk_2026_dev';
    const decoded = jwt.verify(token, secret);

    const user = await User.findById(decoded.userId || decoded.id).select('-passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found or session expired.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired authentication token.'
    });
  }
};

export const requireRole = (allowedRoles = []) => {
  const normalized = allowedRoles.map(r => r.toLowerCase());
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'Unauthorized.' });
    }

    const userRole = (req.user.role || '').toLowerCase();
    if (!normalized.includes(userRole)) {
      return res.status(403).json({
        success: false,
        error: `Access denied. Role '${userRole}' does not have required permissions.`
      });
    }

    next();
  };
};
