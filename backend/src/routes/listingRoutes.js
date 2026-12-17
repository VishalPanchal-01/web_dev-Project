import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { protect } from '../middleware/auth.js';
import {
  getListings,
  getMyListings,
  getListing,
  createListing,
  updateListing,
  deleteListing,
  addReview,
} from '../controllers/listingController.js';
import { uploadsDirectory } from '../config/paths.js';

const router = Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDirectory),
  filename: (req, file, cb) =>
    cb(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 5 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|jpg|png|webp|avif)$/.test(file.mimetype)) {
      cb(null, true);
    } else {
      const err = new Error('Only JPEG, PNG, WEBP, or AVIF images are allowed.');
      err.status = 400;
      cb(err);
    }
  },
});

router.get('/', getListings);
router.get('/mine', protect, getMyListings);
router.get('/:id', getListing);
router.post('/', protect, upload.array('images', 5), createListing);
router.patch('/:id', protect, upload.array('images', 5), updateListing);
router.delete('/:id', protect, deleteListing);
router.post('/:id/reviews', protect, addReview);

export default router;
