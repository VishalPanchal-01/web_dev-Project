import Booking from '../models/Booking.js';
import Listing from '../models/Listing.js';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export async function createBooking(req, res) {
  const { listingId, checkIn, checkOut, guests = 1, guestPhone = '', notes = '' } = req.body;

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const today = new Date(new Date().toDateString());

  if (
    !listingId ||
    !checkIn ||
    !checkOut ||
    Number.isNaN(+start) ||
    Number.isNaN(+end) ||
    end <= start ||
    start < today
  ) {
    return res.status(400).json({ message: 'Choose valid future check-in and check-out dates.' });
  }

  const guestCount = Number(guests);
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) {
    return res.status(400).json({ message: 'Guests must be between 1 and 20.' });
  }

  const listing = await Listing.findById(listingId);
  if (!listing) return res.status(404).json({ message: 'Property not found.' });

  if (listing.isAvailable === false) {
    return res.status(400).json({ message: 'This property is currently unavailable for booking.' });
  }

  if (listing.owner.equals(req.user._id)) {
    return res.status(400).json({ message: 'You cannot book your own property.' });
  }

  if (guestCount > (listing.maxGuests || 20)) {
    return res.status(400).json({
      message: `This property accommodates up to ${listing.maxGuests} guest(s).`,
    });
  }

  const conflict = await Booking.findOne({
    listing: listingId,
    status: { $in: ['pending', 'confirmed'] },
    checkIn: { $lt: end },
    checkOut: { $gt: start },
  });

  if (conflict) {
    return res.status(409).json({
      message: 'These dates overlap with an existing booking. Please choose other dates.',
    });
  }

  const nights = Math.max(1, Math.round((end - start) / MS_PER_DAY));
  const totalPrice = Math.max(1, Math.round((listing.price / 30) * nights));

  const booking = await Booking.create({
    listing: listingId,
    guest: req.user._id,
    checkIn: start,
    checkOut: end,
    guests: guestCount,
    nights,
    totalPrice,
    guestPhone: String(guestPhone || req.user.phone || '').trim(),
    notes: String(notes || '').trim(),
  });

  const populated = await Booking.findById(booking._id).populate({
    path: 'listing',
    select: 'title location price images category owner',
    populate: { path: 'owner', select: 'name email phone' },
  });

  res.status(201).json({ message: 'Booking request submitted.', booking: populated });
}

export async function myBookings(req, res) {
  const bookings = await Booking.find({ guest: req.user._id })
    .populate({
      path: 'listing',
      select: 'title location price images category owner',
      populate: { path: 'owner', select: 'name email phone' },
    })
    .sort({ createdAt: -1 });
  res.json({ bookings });
}

export async function hostBookings(req, res) {
  const ownedListings = await Listing.find({ owner: req.user._id }).select('_id');
  const listingIds = ownedListings.map(item => item._id);

  if (listingIds.length === 0) {
    return res.json({ bookings: [] });
  }

  const bookings = await Booking.find({ listing: { $in: listingIds } })
    .populate('listing', 'title location price images category')
    .populate('guest', 'name email phone')
    .sort({ createdAt: -1 });

  res.json({ bookings });
}

export async function updateBookingStatus(req, res) {
  const { status } = req.body;
  if (!['confirmed', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Status must be confirmed or rejected.' });
  }

  const booking = await Booking.findById(req.params.id).populate('listing');
  if (!booking) return res.status(404).json({ message: 'Booking not found.' });

  if (!booking.listing) {
    return res.status(404).json({ message: 'Associated property no longer exists.' });
  }

  if (!booking.listing.owner.equals(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Only the property owner can manage this booking.' });
  }

  if (booking.status !== 'pending') {
    return res.status(400).json({ message: `Cannot update a booking that is already ${booking.status}.` });
  }

  if (status === 'confirmed') {
    const conflict = await Booking.findOne({
      _id: { $ne: booking._id },
      listing: booking.listing._id,
      status: 'confirmed',
      checkIn: { $lt: booking.checkOut },
      checkOut: { $gt: booking.checkIn },
    });
    if (conflict) {
      return res.status(409).json({
        message: 'Another confirmed booking overlaps these dates.',
      });
    }
  }

  booking.status = status;
  await booking.save();

  res.json({
    message: status === 'confirmed' ? 'Booking confirmed.' : 'Booking request declined.',
    booking,
  });
}

export async function cancelBooking(req, res) {
  const booking = await Booking.findById(req.params.id);
  if (!booking) return res.status(404).json({ message: 'Booking not found.' });

  if (!booking.guest.equals(req.user._id)) {
    return res.status(403).json({ message: 'You cannot cancel this booking.' });
  }

  if (['cancelled', 'rejected'].includes(booking.status)) {
    return res.status(400).json({ message: `This booking is already ${booking.status}.` });
  }

  if (booking.status === 'confirmed' && booking.checkIn <= new Date()) {
    return res.status(400).json({ message: 'Confirmed bookings cannot be cancelled after check-in.' });
  }

  booking.status = 'cancelled';
  await booking.save();
  res.json({ message: 'Booking cancelled.', booking });
}
