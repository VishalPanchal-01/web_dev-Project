import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from './config/db.js';
import { uploadsDirectory } from './config/paths.js';
import User from './models/User.js';
import Listing from './models/Listing.js';
import Booking from './models/Booking.js';
import Review from './models/Review.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendAssetsDir = path.resolve(__dirname, '../../frontend/src/assets');
const seedUploadsDir = path.join(uploadsDirectory, 'seed');

async function copySeedImage(filename) {
  const src = path.join(frontendAssetsDir, filename);
  const dest = path.join(seedUploadsDir, filename);
  try {
    await fs.copyFile(src, dest);
    return `/uploads/seed/${filename}`;
  } catch {
    return null;
  }
}

async function resolveImages(filenames) {
  const results = await Promise.all(filenames.map(copySeedImage));
  return results.filter(Boolean);
}

async function seed() {
  await connectDB();
  await fs.mkdir(seedUploadsDir, { recursive: true });

  const passwordHash = await bcrypt.hash('Password123!', 12);

  let host = await User.findOne({ email: 'host@ppr.com' });
  if (!host) {
    host = await User.create({
      name: 'Aarav Sharma',
      email: 'host@ppr.com',
      password: passwordHash,
      phone: '+91 98765 43210',
      bio: 'Verified property host offering curated stays across North & West India.',
    });
  }

  let guest = await User.findOne({ email: 'guest@ppr.com' });
  if (!guest) {
    guest = await User.create({
      name: 'Priya Verma',
      email: 'guest@ppr.com',
      password: passwordHash,
      phone: '+91 91234 56789',
      bio: 'Remote designer looking for peaceful monthly rentals.',
    });
  }

  const force = process.argv.includes('--force');

  if (force) {
    await Promise.all([
      Listing.deleteMany({}),
      Booking.deleteMany({}),
      Review.deleteMany({}),
    ]);
  }

  const sampleData = [
    {
      title: '3BHK Sunlit Villa in Jhansi',
      description:
        'Spacious 3-bedroom independent villa with modular kitchen, bright living hall, private balcony, and dedicated parking in a peaceful residential enclave.',
      price: 40000,
      location: 'Jhansi, Uttar Pradesh',
      category: 'Villa',
      bedrooms: 3,
      bathrooms: 3,
      maxGuests: 6,
      furnished: 'Furnished',
      amenities: ['Wi-Fi', 'Air Conditioning', 'Modular Kitchen', 'Parking', 'Power Backup'],
      files: ['house.jpg', 'housekichen.jpg', 'houseliving.jpg'],
    },
    {
      title: 'Green Acres Farmhouse in Lucknow',
      description:
        'Serene 1BHK farmhouse surrounded by lush lawns and orchard trees. Ideal for peaceful monthly retreats, remote work, and weekend gatherings.',
      price: 60000,
      location: 'Lucknow, Uttar Pradesh',
      category: 'Farmhouse',
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 5,
      furnished: 'Furnished',
      amenities: ['Private Garden', 'Wi-Fi', 'Parking', 'Pet Friendly', 'Outdoor Dining'],
      files: ['farmhouse2.jpg', 'farmhouse1.jpg', 'farmhouse.jpg'],
    },
    {
      title: 'Alpine View Cabin in Manali',
      description:
        'Cozy timber cabin overlooking snow-dusted peaks in Manali. Equipped with high-speed fiber Wi-Fi, heater, and warm wooden interiors.',
      price: 55000,
      location: 'Manali, Himachal Pradesh',
      category: 'Cabin',
      bedrooms: 2,
      bathrooms: 1,
      maxGuests: 4,
      furnished: 'Furnished',
      amenities: ['Mountain View', 'Room Heater', 'Wi-Fi', 'Kitchenette', 'Balcony'],
      files: ['ski.avif', 'ski1.avif', 'ski2.avif'],
    },
    {
      title: 'Modern 1BHK Studio Apartment in Kanpur',
      description:
        'Newly renovated 1BHK studio apartment close to metro and business hubs. Includes ergonomic workspace, smart TV, and 24/7 security.',
      price: 28000,
      location: 'Kanpur, Uttar Pradesh',
      category: 'Apartment',
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 2,
      furnished: 'Furnished',
      amenities: ['Wi-Fi', 'Workspace', 'Smart TV', 'Washing Machine', '24/7 Security'],
      files: ['roomhouse.avif', 'roomhouse1.avif', 'roomhouse3.avif'],
    },
    {
      title: 'Luxury Pool House Villa in Goa',
      description:
        'Private pool house steps from North Goa beaches. Features open-plan lounge, poolside deck, high-speed internet, and housekeeping.',
      price: 75000,
      location: 'Anjuna, Goa',
      category: 'Pool House',
      bedrooms: 3,
      bathrooms: 3,
      maxGuests: 6,
      furnished: 'Furnished',
      amenities: ['Private Pool', 'Wi-Fi', 'Air Conditioning', 'Kitchen', 'Parking'],
      files: ['poolhouse.jpg', 'poolhouse2.jpg', 'villa.jpg'],
    },
    {
      title: '2BHK Heritage Villa in Jhansi',
      description:
        'Contemporary 2BHK villa blending modern finishes with airy courtyards. Quiet neighborhood with easy access to shopping and transit.',
      price: 50000,
      location: 'Jhansi, Uttar Pradesh',
      category: 'House',
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      furnished: 'Semi-Furnished',
      amenities: ['Courtyard', 'Parking', 'Wi-Fi', 'Air Conditioning', 'Inverter Backup'],
      files: ['villa3.jpg', 'villa.jpg', 'villa1.jpg'],
    },
    {
      title: 'Cedar Forest House in Kasol',
      description:
        'Handcrafted wooden hut-style forest house tucked beside pine trails in Kasol. Enjoy tranquil mornings and starlit evenings.',
      price: 45000,
      location: 'Kasol, Himachal Pradesh',
      category: 'Forest House',
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 3,
      furnished: 'Furnished',
      amenities: ['Forest Trail Access', 'Bonfire Area', 'Wi-Fi', 'Hot Water', 'Mountain View'],
      files: ['huthouse2.jpg', 'huthouse.jpg', 'huthouse1.jpg'],
    },
    {
      title: 'Riverside Tent House Retreat in Rishikesh',
      description:
        'Luxury weatherproof glamping tent house with attached private bath, deck seating, and serene valley views near the Ganges.',
      price: 35000,
      location: 'Rishikesh, Uttarakhand',
      category: 'Tent House',
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 2,
      furnished: 'Furnished',
      amenities: ['Private Deck', 'Attached Bath', 'Breakfast Included', 'Yoga Lawn', 'Wi-Fi'],
      files: ['hut3.avif', 'hut2.avif', 'hut1.avif'],
    },
    {
      title: 'Minimalist Private Room in Jaipur',
      description:
        'Bright private room on a quiet upper floor with dedicated washroom, fast Wi-Fi, and shared terrace lounge.',
      price: 18000,
      location: 'Jaipur, Rajasthan',
      category: 'Room',
      bedrooms: 1,
      bathrooms: 1,
      maxGuests: 2,
      furnished: 'Furnished',
      amenities: ['Wi-Fi', 'Air Conditioning', 'Terrace Access', 'Wardrobe', 'Work Desk'],
      files: ['room.jpg', 'room1.jpg', 'room2.jpg'],
    },
    {
      title: 'High-Street Boutique Shop Space in Delhi',
      description:
        'Ground-floor commercial boutique shop with wide glass frontage, storage room, and steady footfall in South Delhi.',
      price: 65000,
      location: 'New Delhi, Delhi',
      category: 'Shop',
      bedrooms: 0,
      bathrooms: 1,
      maxGuests: 4,
      furnished: 'Semi-Furnished',
      amenities: ['Glass Frontage', 'Power Backup', 'Air Conditioning', 'CCTV', 'Washroom'],
      files: ['roomnew.avif', 'roomnew1.avif', 'roomnew2.avif'],
    },
    {
      title: 'Hilltop Stone Cottage in Manali',
      description:
        'Restored Himalayan stone cottage offering panoramic valley views, cozy fireplace nook, and organic apple orchard surroundings.',
      price: 42000,
      location: 'Manali, Himachal Pradesh',
      category: 'House',
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      furnished: 'Furnished',
      amenities: ['Fireplace', 'Orchard View', 'Wi-Fi', 'Kitchen', 'Parking'],
      files: ['mountain.avif', 'mountain1.avif', 'mountain3.avif'],
    },
    {
      title: 'Countryside Courtyard Home in Udaipur',
      description:
        'Charming 2BHK village-inspired house with sunlit verandah, terracotta accents, and peaceful lakeside proximity.',
      price: 32000,
      location: 'Udaipur, Rajasthan',
      category: 'House',
      bedrooms: 2,
      bathrooms: 2,
      maxGuests: 4,
      furnished: 'Furnished',
      amenities: ['Verandah', 'Wi-Fi', 'Kitchen', 'Parking', 'Air Conditioning'],
      files: ['village1.avif', 'village2.avif', 'village3.avif'],
    },
  ];

  const createdListings = [];
  for (const item of sampleData) {
    const exists = await Listing.findOne({ title: item.title });
    if (exists) {
      createdListings.push(exists);
      continue;
    }
    const images = await resolveImages(item.files);
    const listing = await Listing.create({
      title: item.title,
      description: item.description,
      price: item.price,
      location: item.location,
      category: item.category,
      bedrooms: item.bedrooms,
      bathrooms: item.bathrooms,
      maxGuests: item.maxGuests,
      furnished: item.furnished,
      amenities: item.amenities,
      images,
      owner: host._id,
      rating: 4.8,
      reviewCount: 1,
    });
    createdListings.push(listing);
  }

  const bookingCount = await Booking.countDocuments({ guest: guest._id });
  if (createdListings.length >= 5 && bookingCount === 0) {
    const now = new Date();
    const checkIn1 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5);
    const checkOut1 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 12);
    const nights1 = 7;

    const checkIn2 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 18);
    const checkOut2 = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 28);
    const nights2 = 10;

    await Booking.create([
      {
        listing: createdListings[0]._id,
        guest: guest._id,
        checkIn: checkIn1,
        checkOut: checkOut1,
        guests: 2,
        nights: nights1,
        totalPrice: Math.round((createdListings[0].price / 30) * nights1),
        guestPhone: guest.phone,
        notes: 'Arriving around 2 PM for a workation week.',
        status: 'confirmed',
      },
      {
        listing: createdListings[4]._id,
        guest: guest._id,
        checkIn: checkIn2,
        checkOut: checkOut2,
        guests: 4,
        nights: nights2,
        totalPrice: Math.round((createdListings[4].price / 30) * nights2),
        guestPhone: guest.phone,
        notes: 'Family getaway — please confirm pool heating availability.',
        status: 'pending',
      },
    ]);

    for (const listing of createdListings) {
      await Review.findOneAndUpdate(
        { listing: listing._id, author: guest._id },
        {
          rating: 5,
          comment: 'Spotless property, accurate photos, and smooth check-in with the host!',
        },
        { upsert: true }
      );
    }

    guest.favorites = [createdListings[0]._id, createdListings[4]._id];
    await guest.save();
  }

  console.log(`Seeded ${createdListings.length} properties, 2 demo users, sample bookings & reviews.`);
  await disconnectDB();
}

seed().catch(async err => {
  console.error('Seed failed:', err);
  await disconnectDB();
  process.exit(1);
});
