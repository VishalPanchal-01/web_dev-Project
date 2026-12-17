import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Listing from '../models/Listing.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const makeToken = id => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

export const publicUser = user => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone || '',
  bio: user.bio || '',
  favorites: (user.favorites || []).map(fav => (typeof fav === 'object' && fav._id ? fav._id.toString() : fav.toString())),
});

export async function signup(req, res) {
  const { name, email, password, phone = '' } = req.body;
  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ message: 'Name, email and password are required.' });
  }
  const normalizedEmail = email.toLowerCase().trim();
  if (!EMAIL_RE.test(normalizedEmail)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
  }
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    return res.status(409).json({ message: 'This email is already registered.' });
  }
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    password: await bcrypt.hash(password, 12),
  });
  res.status(201).json({
    message: 'Account created successfully.',
    token: makeToken(user._id),
    user: publicUser(user),
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const normalizedEmail = email?.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (!user || !(await bcrypt.compare(password || '', user.password))) {
    return res.status(401).json({ message: 'Incorrect email or password.' });
  }
  res.json({
    message: 'Login successful.',
    token: makeToken(user._id),
    user: publicUser(user),
  });
}

export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

export async function updateProfile(req, res) {
  const { name, phone, bio } = req.body;
  if (name !== undefined) {
    if (!name.trim()) return res.status(400).json({ message: 'Name cannot be empty.' });
    req.user.name = name.trim();
  }
  if (phone !== undefined) req.user.phone = phone.trim();
  if (bio !== undefined) req.user.bio = bio.trim();
  await req.user.save();
  res.json({ message: 'Profile updated successfully.', user: publicUser(req.user) });
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Current and new password are required.' });
  }
  if (newPassword.length < 8) {
    return res.status(400).json({ message: 'New password must be at least 8 characters.' });
  }
  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    return res.status(401).json({ message: 'Current password is incorrect.' });
  }
  user.password = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: 'Password updated successfully.' });
}

export async function getFavorites(req, res) {
  const user = await User.findById(req.user._id).populate({
    path: 'favorites',
    populate: { path: 'owner', select: 'name' },
  });
  const favorites = (user?.favorites || []).filter(Boolean);
  res.json({ favorites });
}

export async function toggleFavorite(req, res) {
  const { listingId } = req.params;
  const listing = await Listing.findById(listingId);
  if (!listing) {
    return res.status(404).json({ message: 'Property not found.' });
  }
  const exists = req.user.favorites.some(id => id.equals(listing._id));
  if (exists) {
    req.user.favorites = req.user.favorites.filter(id => !id.equals(listing._id));
  } else {
    req.user.favorites.push(listing._id);
  }
  await req.user.save();
  res.json({
    message: exists ? 'Removed from saved properties.' : 'Saved to your favorites.',
    saved: !exists,
    favorites: req.user.favorites.map(id => id.toString()),
  });
}
