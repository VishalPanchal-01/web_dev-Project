import { Router } from 'express';
import {
  signup,
  login,
  me,
  updateProfile,
  changePassword,
  getFavorites,
  toggleFavorite,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', protect, me);
router.patch('/profile', protect, updateProfile);
router.patch('/password', protect, changePassword);
router.get('/favorites', protect, getFavorites);
router.post('/favorites/:listingId', protect, toggleFavorite);

export default router;
