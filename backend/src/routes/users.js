import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import User from '../models/User.js';

const router = Router();

router.put('/profile', auth, async (req, res, next) => {
  try {
    const { name, phone, address } = req.body;
    const user = await User.findByIdAndUpdate(
      req.userId,
      { ...(name && { name }), ...(phone != null && { phone }), ...(address != null && { address }) },
      { new: true }
    ).select('-password');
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

router.put('/change-password', auth, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      const err = new Error('Current password and new password are required');
      err.statusCode = 400;
      return next(err);
    }
    if (newPassword.length < 6) {
      const err = new Error('New password must be at least 6 characters');
      err.statusCode = 400;
      return next(err);
    }
    const user = await User.findById(req.userId);
    if (!user) {
      const err = new Error('User not found');
      err.statusCode = 404;
      return next(err);
    }
    const valid = await user.comparePassword(currentPassword);
    if (!valid) {
      const err = new Error('Current password is incorrect');
      err.statusCode = 400;
      return next(err);
    }
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated' });
  } catch (e) {
    next(e);
  }
});

export default router;
