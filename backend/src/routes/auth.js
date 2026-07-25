import { Router } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
import { sendPasswordResetEmail, isEmailConfigured } from '../utils/email.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone, address, role } = req.body;
    if (!name || !email || !password) {
      const err = new Error('Name, email and password are required');
      err.statusCode = 400;
      return next(err);
    }
    const existing = await User.findOne({ email });
    if (existing) {
      const err = new Error('Email already registered');
      err.statusCode = 400;
      return next(err);
    }
    
    // Only allow role selection if it's a valid role, default to customer
    const userRole = ['admin', 'customer', 'saler'].includes(role) ? role : 'customer';
    
    const user = await User.create({ name, email, password, phone, address, role: userRole });
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({
      success: true,
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (e) {
    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      const err = new Error('Email and password are required');
      err.statusCode = 400;
      return next(err);
    }
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      const err = new Error('Invalid email or password');
      err.statusCode = 401;
      return next(err);
    }
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      success: true,
      token,
      user: { _id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (e) {
    next(e);
  }
});

router.post('/forgot-password', async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      const err = new Error('Email is required');
      err.statusCode = 400;
      return next(err);
    }
    const user = await User.findOne({ email });
    if (!user) {
      res.json({ success: true, message: 'If that email exists, we sent a reset link.' });
      return;
    }
    const token = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = token;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save({ validateBeforeSave: false });
    const resetLink = `${FRONTEND_URL}/reset-password?token=${token}`;

    const { sent } = await sendPasswordResetEmail(email, resetLink);
    if (sent) {
      res.json({ success: true, message: 'If that email exists, we sent a reset link. Check your inbox.' });
      return;
    }
    res.json({ success: true, message: 'If that email exists, we sent a reset link.', resetLink });
  } catch (e) {
    next(e);
  }
});

router.post('/reset-password', async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      const err = new Error('Token and new password are required');
      err.statusCode = 400;
      return next(err);
    }
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    });
    if (!user) {
      const err = new Error('Invalid or expired reset link. Request a new one.');
      err.statusCode = 400;
      return next(err);
    }
    user.password = password;
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;
    await user.save();
    res.json({ success: true, message: 'Password updated. You can sign in now.' });
  } catch (e) {
    next(e);
  }
});

router.get('/me', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, user });
  } catch (e) {
    next(e);
  }
});

export default router;
