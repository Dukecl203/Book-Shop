import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    const err = new Error('Unauthorized');
    err.statusCode = 401;
    return next(err);
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.userId = decoded.userId;
    next();
  } catch {
    const err = new Error('Invalid token');
    err.statusCode = 401;
    next(err);
  }
}

export async function optionalAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.userId = decoded.userId;
  } catch {}
  next();
}

export function adminOnly(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    const err = new Error('Unauthorized');
    err.statusCode = 401;
    return next(err);
  }
  jwt.verify(token, process.env.JWT_SECRET || 'secret', async (err, decoded) => {
    if (err) {
      const e = new Error('Invalid token');
      e.statusCode = 401;
      return next(e);
    }
    const user = await User.findById(decoded.userId);
    if (!user || user.role !== 'admin') {
      const e = new Error('Forbidden');
      e.statusCode = 403;
      return next(e);
    }
    req.userId = decoded.userId;
    next();
  });
}

export function salerOrAdmin(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    const err = new Error('Unauthorized');
    err.statusCode = 401;
    return next(err);
  }
  jwt.verify(token, process.env.JWT_SECRET || 'secret', async (err, decoded) => {
    if (err) {
      const e = new Error('Invalid token');
      e.statusCode = 401;
      return next(e);
    }
    const user = await User.findById(decoded.userId);
    const role = user?.role === 'seller' ? 'saler' : user?.role;
    if (!user || !['admin', 'saler'].includes(role)) {
      const e = new Error('Forbidden - Admin or Saler access required');
      e.statusCode = 403;
      return next(e);
    }
    req.userId = decoded.userId;
    req.userRole = role;
    next();
  });
}
