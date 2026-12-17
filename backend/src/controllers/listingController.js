import fs from 'node:fs/promises';
import path from 'node:path';
import Listing, { LISTING_CATEGORIES } from '../models/Listing.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import { uploadsDirectory } from '../config/paths.js';

const CATEGORY_ALIASES = {
  houses: 'House',
  house: 'House',
  rooms: 'Room',
  room: 'Room',
  'farm houses': 'Farmhouse',
  farmhouse: 'Farmhouse',
  farmhouses: 'Farmhouse',
  'pool houses': 'Pool House',
  'pool house': 'Pool House',
  'tent houses': 'Tent House',
  'tent house': 'Tent House',
  cabins: 'Cabin',
  cabin: 'Cabin',
  shops: 'Shop',
  shop: 'Shop',
  'forest houses': 'Forest House',
  'forest house': 'Forest House',
  villas: 'Villa',
  villa: 'Villa',
  apartments: 'Apartment',
  apartment: 'Apartment',
  other: 'Other',
};

function normalizeCategory(raw) {
  if (!raw || raw === 'All') return null;
  const key = String(raw).trim().toLowerCase();
  if (CATEGORY_ALIASES[key]) return CATEGORY_ALIASES[key];
  return LISTING_CATEGORIES.includes(raw) ? raw : raw;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseAmenities(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return [...new Set(raw.map(item => String(item).trim()).filter(Boolean))];
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return [...new Set(parsed.map(item => String(item).trim()).filter(Boolean))];
        }
      } catch {
        // Fallback to comma-separated parsing below
      }
    }
    return [...new Set(trimmed.split(',').map(item => item.trim()).filter(Boolean))];
  }
  return [];
}

async function unlinkLocalUpload(imagePath) {
  if (!imagePath?.startsWith('/uploads/') || imagePath.startsWith('/uploads/seed/')) return;
  try {
    await fs.unlink(path.join(uploadsDirectory, path.basename(imagePath)));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

export async function getListings(req, res) {
  const {
    search,
    location,
    category,
    minPrice,
    maxPrice,
    bedrooms,
    guests,
    furnished,
    sort = 'newest',
    includeUnavailable,
  } = req.query;

  const filter = {};
  if (includeUnavailable !== 'true') {
    filter.isAvailable = { $ne: false };
  }

  if (search?.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { title: rx },
      { location: rx },
      { description: rx },
      { category: rx },
    ];
  }

  if (location?.trim()) {
    filter.location = { $regex: escapeRegex(location.trim()), $options: 'i' };
  }

  const normalizedCategory = normalizeCategory(category);
  if (normalizedCategory) {
    filter.category = normalizedCategory;
  }

  if (minPrice || maxPrice) {
    filter.price = {
      ...(minPrice ? { $gte: Number(minPrice) } : {}),
      ...(maxPrice ? { $lte: Number(maxPrice) } : {}),
    };
  }

  if (bedrooms) {
    filter.bedrooms = { $gte: Number(bedrooms) };
  }

  if (guests) {
    filter.maxGuests = { $gte: Number(guests) };
  }

  if (furnished && furnished !== 'All') {
    filter.furnished = furnished;
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1, createdAt: -1 },
    price_desc: { price: -1, createdAt: -1 },
    rating: { rating: -1, reviewCount: -1, createdAt: -1 },
  };

  const listings = await Listing.find(filter)
    .populate('owner', 'name')
    .sort(sortMap[sort] || sortMap.newest);

  res.json({ listings });
}

export async function getMyListings(req, res) {
  const listings = await Listing.find({ owner: req.user._id }).sort({ createdAt: -1 }).lean();
  const listingIds = listings.map(l => l._id);

  const bookingStats = await Booking.aggregate([
    { $match: { listing: { $in: listingIds } } },
    {
      $group: {
        _id: '$listing',
        totalBookings: { $sum: 1 },
        pendingBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
        },
        confirmedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] },
        },
      },
    },
  ]);

  const statsMap = new Map(bookingStats.map(s => [s._id.toString(), s]));
  const enriched = listings.map(item => ({
    ...item,
    stats: statsMap.get(item._id.toString()) || {
      totalBookings: 0,
      pendingBookings: 0,
      confirmedBookings: 0,
    },
  }));

  res.json({ listings: enriched });
}

export async function getListing(req, res) {
  const listing = await Listing.findById(req.params.id).populate('owner', 'name email phone bio');
  if (!listing) return res.status(404).json({ message: 'Property not found.' });

  const [bookedDates, reviews] = await Promise.all([
    Booking.find({
      listing: listing._id,
      status: { $in: ['pending', 'confirmed'] },
      checkOut: { $gte: new Date(new Date().toDateString()) },
    })
      .select('checkIn checkOut status')
      .sort({ checkIn: 1 }),
    Review.find({ listing: listing._id })
      .populate('author', 'name')
      .sort({ createdAt: -1 }),
  ]);

  res.json({ listing, bookedDates, reviews });
}

export async function createListing(req, res) {
  const {
    title,
    description,
    price,
    location,
    category,
    bedrooms = 1,
    bathrooms = 1,
    maxGuests = 2,
    furnished = 'Furnished',
    amenities,
  } = req.body;

  if (!title?.trim() || !description?.trim() || !price || !location?.trim()) {
    return res.status(400).json({ message: 'Title, description, price and location are required.' });
  }

  const images = (req.files || []).map(file => `/uploads/${file.filename}`);
  if (!images.length) {
    return res.status(400).json({ message: 'Upload at least one property image.' });
  }

  const listing = await Listing.create({
    title: title.trim(),
    description: description.trim(),
    price: Number(price),
    location: location.trim(),
    category: normalizeCategory(category) || 'House',
    bedrooms: Number(bedrooms) || 1,
    bathrooms: Number(bathrooms) || 1,
    maxGuests: Number(maxGuests) || 2,
    furnished,
    amenities: parseAmenities(amenities),
    images,
    owner: req.user._id,
  });

  res.status(201).json({ message: 'Property listed successfully.', listing });
}

export async function updateListing(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Property not found.' });

  if (!listing.owner.equals(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You cannot edit this property.' });
  }

  const editableFields = [
    'title',
    'description',
    'price',
    'location',
    'bedrooms',
    'bathrooms',
    'maxGuests',
    'furnished',
    'isAvailable',
  ];

  for (const field of editableFields) {
    if (req.body[field] === undefined) continue;
    if (['price', 'bedrooms', 'bathrooms', 'maxGuests'].includes(field)) {
      listing[field] = Number(req.body[field]);
    } else if (field === 'isAvailable') {
      listing.isAvailable = req.body.isAvailable === true || req.body.isAvailable === 'true';
    } else {
      listing[field] = String(req.body[field]).trim();
    }
  }

  if (req.body.category !== undefined) {
    listing.category = normalizeCategory(req.body.category) || listing.category;
  }

  if (req.body.amenities !== undefined) {
    listing.amenities = parseAmenities(req.body.amenities);
  }

  const uploadedImages = (req.files || []).map(file => `/uploads/${file.filename}`);
  if (uploadedImages.length > 0) {
    if (req.body.replaceImages === 'true') {
      await Promise.all(listing.images.map(unlinkLocalUpload));
      listing.images = uploadedImages.slice(0, 5);
    } else {
      listing.images = [...listing.images, ...uploadedImages].slice(0, 5);
    }
  }

  await listing.save();
  res.json({ message: 'Property updated successfully.', listing });
}

export async function deleteListing(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Property not found.' });

  if (!listing.owner.equals(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You cannot delete this property.' });
  }

  await Promise.all(listing.images.map(unlinkLocalUpload));
  await Promise.all([
    Booking.deleteMany({ listing: listing._id }),
    Review.deleteMany({ listing: listing._id }),
    listing.deleteOne(),
  ]);

  res.json({ message: 'Property deleted successfully.' });
}

export async function addReview(req, res) {
  const { rating, comment } = req.body;
  const numericRating = Number(rating);

  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
  }
  if (!comment?.trim()) {
    return res.status(400).json({ message: 'Please write a short review comment.' });
  }

  const listing = await Listing.findById(req.params.id);
  if (!listing) return res.status(404).json({ message: 'Property not found.' });

  if (listing.owner.equals(req.user._id)) {
    return res.status(400).json({ message: 'Property owners cannot review their own listing.' });
  }

  await Review.findOneAndUpdate(
    { listing: listing._id, author: req.user._id },
    { rating: numericRating, comment: comment.trim() },
    { upsert: true, new: true, runValidators: true }
  );

  const reviews = await Review.find({ listing: listing._id })
    .populate('author', 'name')
    .sort({ createdAt: -1 });

  const reviewCount = reviews.length;
  const avgRating =
    reviewCount > 0
      ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount) * 10) / 10
      : 0;

  listing.rating = avgRating;
  listing.reviewCount = reviewCount;
  await listing.save();

  res.status(201).json({
    message: 'Review saved.',
    rating: avgRating,
    reviewCount,
    reviews,
  });
}
