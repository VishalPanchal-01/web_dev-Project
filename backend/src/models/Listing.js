import mongoose from 'mongoose';

export const LISTING_CATEGORIES = [
  'House',
  'Room',
  'Farmhouse',
  'Pool House',
  'Tent House',
  'Cabin',
  'Shop',
  'Forest House',
  'Villa',
  'Apartment',
  'Other',
];

const listingSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, maxlength: 2000 },
    price: { type: Number, required: true, min: 1 },
    location: { type: String, required: true, trim: true },
    category: { type: String, enum: LISTING_CATEGORIES, default: 'House' },
    bedrooms: { type: Number, min: 0, max: 20, default: 1 },
    bathrooms: { type: Number, min: 0, max: 20, default: 1 },
    maxGuests: { type: Number, min: 1, max: 20, default: 2 },
    furnished: {
      type: String,
      enum: ['Furnished', 'Semi-Furnished', 'Unfurnished'],
      default: 'Furnished',
    },
    amenities: [{ type: String, trim: true }],
    images: [{ type: String }],
    isAvailable: { type: Boolean, default: true },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    reviewCount: { type: Number, min: 0, default: 0 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

listingSchema.index({ title: 'text', description: 'text', location: 'text' });
listingSchema.index({ category: 1, price: 1, isAvailable: 1 });

export default mongoose.model('Listing', listingSchema);
