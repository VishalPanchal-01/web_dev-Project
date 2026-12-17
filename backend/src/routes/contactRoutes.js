import { Router } from 'express';
import Message from '../models/Message.js';
const router = Router();
router.post('/', async (req, res) => {
  const { name, email, message } = req.body;
  if (!name?.trim() || !email?.trim() || !message?.trim()) return res.status(400).json({ message: 'Name, email and message are required.' });
  const saved = await Message.create({ name, email, message });
  res.status(201).json({ message: 'Your message has been received.', id: saved._id });
});
export default router;
