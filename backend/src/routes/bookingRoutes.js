import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import {
  createBooking,
  myBookings,
  hostBookings,
  updateBookingStatus,
  cancelBooking,
} from '../controllers/bookingController.js';

const router = Router();
router.use(protect);

router.post('/', createBooking);
router.get('/mine', myBookings);
router.get('/host', hostBookings);
router.patch('/:id/status', updateBookingStatus);
router.patch('/:id/cancel', cancelBooking);

export default router;
