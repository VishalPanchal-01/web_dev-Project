import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  IoBedOutline,
  IoCheckmarkCircleOutline,
  IoHeart,
  IoHeartOutline,
  IoLocationOutline,
  IoPeopleOutline,
  IoStar,
  IoWaterOutline,
} from 'react-icons/io5';
import { apiRequest, imageUrl } from '../../api';
import { useUser } from '../../Context/Usercontext';
import './PropertyDetail.css';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export default function PropertyDetail() {
  const { id } = useParams();
  const { user, toggleFavorite } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const [listing, setListing] = useState(null);
  const [bookedDates, setBookedDates] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [activePhoto, setActivePhoto] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [bookingForm, setBookingForm] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1,
    guestPhone: '',
    notes: '',
  });
  const [bookingBusy, setBookingBusy] = useState(false);
  const [bookingMsg, setBookingMsg] = useState('');
  const [bookingErr, setBookingErr] = useState('');

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewBusy, setReviewBusy] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');
  const [reviewErr, setReviewErr] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    apiRequest(`/listings/${id}`)
      .then(data => {
        setListing(data.listing);
        setBookedDates(data.bookedDates || []);
        setReviews(data.reviews || []);
        setActivePhoto(0);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user?.phone) {
      setBookingForm(prev => (prev.guestPhone ? prev : { ...prev, guestPhone: user.phone }));
    }
  }, [user]);

  const isOwner = Boolean(user && listing?.owner?._id === user.id);
  const isSaved = Boolean(listing && user?.favorites?.includes(listing._id));

  const stayEstimate = useMemo(() => {
    if (!bookingForm.checkIn || !bookingForm.checkOut || !listing) return null;
    const start = new Date(bookingForm.checkIn);
    const end = new Date(bookingForm.checkOut);
    if (Number.isNaN(+start) || Number.isNaN(+end) || end <= start) return null;
    const nights = Math.max(1, Math.round((end - start) / MS_PER_DAY));
    const total = Math.max(1, Math.round((listing.price / 30) * nights));
    return { nights, total };
  }, [bookingForm.checkIn, bookingForm.checkOut, listing]);

  const todayStr = new Date().toISOString().slice(0, 10);

  const handleBooking = async e => {
    e.preventDefault();
    setBookingErr('');
    setBookingMsg('');

    if (!user) {
      navigate('/Login', { state: { from: location.pathname } });
      return;
    }

    setBookingBusy(true);
    try {
      const result = await apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          listingId: listing._id,
          ...bookingForm,
        }),
      });
      setBookingMsg(result.message || 'Booking request submitted!');
      setBookedDates(prev => [
        ...prev,
        {
          _id: result.booking?._id || Date.now(),
          checkIn: bookingForm.checkIn,
          checkOut: bookingForm.checkOut,
          status: 'pending',
        },
      ]);
      setBookingForm(prev => ({ ...prev, checkIn: '', checkOut: '', notes: '' }));
    } catch (err) {
      setBookingErr(err.message);
    } finally {
      setBookingBusy(false);
    }
  };

  const handleReviewSubmit = async e => {
    e.preventDefault();
    setReviewErr('');
    setReviewMsg('');
    if (!user) {
      navigate('/Login', { state: { from: location.pathname } });
      return;
    }
    setReviewBusy(true);
    try {
      const data = await apiRequest(`/listings/${listing._id}/reviews`, {
        method: 'POST',
        body: JSON.stringify(reviewForm),
      });
      setReviews(data.reviews || []);
      setListing(prev => ({
        ...prev,
        rating: data.rating,
        reviewCount: data.reviewCount,
      }));
      setReviewForm({ rating: 5, comment: '' });
      setReviewMsg('Thank you! Your review has been published.');
    } catch (err) {
      setReviewErr(err.message);
    } finally {
      setReviewBusy(false);
    }
  };

  const handleFavorite = async () => {
    if (!user) {
      navigate('/Login', { state: { from: location.pathname } });
      return;
    }
    await toggleFavorite(listing._id);
  };

  if (loading) {
    return (
      <main id="property-detail">
        <div className="pd-status">Loading property details…</div>
      </main>
    );
  }

  if (error || !listing) {
    return (
      <main id="property-detail">
        <div className="pd-status pd-error">
          <p>{error || 'Property not found.'}</p>
          <Link to="/Houses">Back to properties</Link>
        </div>
      </main>
    );
  }

  const photos = listing.images || [];
  const mainPhoto = photos[activePhoto];

  return (
    <main id="property-detail">
      <div className="pd-breadcrumb">
        <Link to="/">Home</Link> / <Link to="/Houses">Properties</Link> / <span>{listing.title}</span>
      </div>

      <section className="pd-header">
        <div>
          <span className="pd-cat-pill">{listing.category}</span>
          <h1>{listing.title}</h1>
          <div className="pd-meta-row">
            <span>
              <IoLocationOutline /> {listing.location}
            </span>
            {listing.rating > 0 && (
              <span>
                <IoStar className="star-gold" /> {listing.rating.toFixed(1)} ({listing.reviewCount}{' '}
                {listing.reviewCount === 1 ? 'review' : 'reviews'})
              </span>
            )}
            <span>{listing.furnished}</span>
          </div>
        </div>

        <button
          type="button"
          className={`pd-save-btn${isSaved ? ' saved' : ''}`}
          onClick={handleFavorite}
        >
          {isSaved ? <IoHeart /> : <IoHeartOutline />}
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </section>

      <section className="pd-gallery">
        <div className="pd-main-photo">
          {mainPhoto ? (
            <img src={imageUrl(mainPhoto)} alt={listing.title} />
          ) : (
            <div className="pd-no-photo">No photo available</div>
          )}
        </div>
        {photos.length > 1 && (
          <div className="pd-thumbs">
            {photos.map((src, idx) => (
              <button
                key={idx}
                type="button"
                className={idx === activePhoto ? 'active' : ''}
                onClick={() => setActivePhoto(idx)}
              >
                <img src={imageUrl(src)} alt={`${listing.title} thumbnail ${idx + 1}`} />
              </button>
            ))}
          </div>
        )}
      </section>

      <div className="pd-layout">
        <div className="pd-main-col">
          <div className="pd-specs-bar">
            <div>
              <IoBedOutline />
              <span>{listing.bedrooms > 0 ? `${listing.bedrooms} Bedrooms` : 'Studio / Commercial'}</span>
            </div>
            <div>
              <IoWaterOutline />
              <span>{listing.bathrooms} Bathrooms</span>
            </div>
            <div>
              <IoPeopleOutline />
              <span>Up to {listing.maxGuests} Guests</span>
            </div>
          </div>

          <section className="pd-card">
            <h2>About this property</h2>
            <p className="pd-description">{listing.description}</p>
          </section>

          {listing.amenities?.length > 0 && (
            <section className="pd-card">
              <h2>Amenities included</h2>
              <div className="pd-amenities">
                {listing.amenities.map(item => (
                  <span key={item} className="pd-amenity-chip">
                    <IoCheckmarkCircleOutline /> {item}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section className="pd-card">
            <h2>Hosted by {listing.owner?.name || 'Property Owner'}</h2>
            {listing.owner?.bio && <p className="pd-host-bio">{listing.owner.bio}</p>}
            <p className="pd-host-contact">
              Contact: {listing.owner?.email}
              {listing.owner?.phone ? ` · ${listing.owner.phone}` : ''}
            </p>
          </section>

          <section className="pd-card">
            <h2>Guest Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <p className="pd-muted">No reviews yet. Be the first to review this property.</p>
            ) : (
              <div className="pd-reviews-list">
                {reviews.map(rev => (
                  <article key={rev._id} className="pd-review-item">
                    <div className="pd-review-head">
                      <strong>{rev.author?.name || 'Guest'}</strong>
                      <span>
                        <IoStar className="star-gold" /> {rev.rating}/5
                      </span>
                    </div>
                    <p>{rev.comment}</p>
                    <small>{new Date(rev.createdAt).toLocaleDateString()}</small>
                  </article>
                ))}
              </div>
            )}

            {!isOwner && (
              <form className="pd-review-form" onSubmit={handleReviewSubmit}>
                <h3>Leave a review</h3>
                <div className="pd-review-controls">
                  <label htmlFor="rev-rating">Rating</label>
                  <select
                    id="rev-rating"
                    value={reviewForm.rating}
                    onChange={e => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  >
                    <option value={5}>5 — Excellent</option>
                    <option value={4}>4 — Very Good</option>
                    <option value={3}>3 — Good</option>
                    <option value={2}>2 — Fair</option>
                    <option value={1}>1 — Poor</option>
                  </select>
                </div>
                <textarea
                  placeholder="Share your experience with this stay..."
                  maxLength="1000"
                  required
                  value={reviewForm.comment}
                  onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })}
                />
                {reviewErr && <p className="pd-msg-err">{reviewErr}</p>}
                {reviewMsg && <p className="pd-msg-ok">{reviewMsg}</p>}
                <button type="submit" disabled={reviewBusy}>
                  {reviewBusy ? 'Submitting…' : user ? 'Post Review' : 'Log in to Review'}
                </button>
              </form>
            )}
          </section>
        </div>

        <aside className="pd-sidebar">
          <div className="pd-booking-box">
            <div className="pd-price-line">
              <strong>₹{Number(listing.price).toLocaleString('en-IN')}</strong>
              <span>/ month</span>
            </div>

            {!listing.isAvailable && (
              <p className="pd-msg-err">This property is currently paused by the host.</p>
            )}

            {isOwner ? (
              <div className="pd-owner-actions">
                <p className="pd-muted">You own this property listing.</p>
                <Link to={`/Listing/${listing._id}`} className="pd-primary-btn">
                  Edit Property
                </Link>
                <Link to="/MyBookings" className="pd-secondary-btn">
                  Manage Booking Requests
                </Link>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="pd-booking-form">
                <div className="pd-date-pair">
                  <div>
                    <label htmlFor="bk-in">Check-in</label>
                    <input
                      id="bk-in"
                      type="date"
                      required
                      min={todayStr}
                      value={bookingForm.checkIn}
                      onChange={e => setBookingForm({ ...bookingForm, checkIn: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-out">Check-out</label>
                    <input
                      id="bk-out"
                      type="date"
                      required
                      min={bookingForm.checkIn || todayStr}
                      value={bookingForm.checkOut}
                      onChange={e => setBookingForm({ ...bookingForm, checkOut: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bk-guests">Guests (max {listing.maxGuests})</label>
                  <input
                    id="bk-guests"
                    type="number"
                    min="1"
                    max={listing.maxGuests || 20}
                    value={bookingForm.guests}
                    onChange={e =>
                      setBookingForm({ ...bookingForm, guests: Number(e.target.value) })
                    }
                  />
                </div>

                <div>
                  <label htmlFor="bk-phone">Phone number</label>
                  <input
                    id="bk-phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={bookingForm.guestPhone}
                    onChange={e =>
                      setBookingForm({ ...bookingForm, guestPhone: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label htmlFor="bk-notes">Message to host (optional)</label>
                  <textarea
                    id="bk-notes"
                    rows="2"
                    maxLength="500"
                    placeholder="Check-in time, workation needs, questions..."
                    value={bookingForm.notes}
                    onChange={e => setBookingForm({ ...bookingForm, notes: e.target.value })}
                  />
                </div>

                {stayEstimate && (
                  <div className="pd-estimate">
                    <div>
                      <span>Estimated duration</span>
                      <strong>
                        {stayEstimate.nights} {stayEstimate.nights === 1 ? 'night' : 'nights'}
                      </strong>
                    </div>
                    <div className="pd-estimate-total">
                      <span>Estimated total</span>
                      <strong>₹{stayEstimate.total.toLocaleString('en-IN')}</strong>
                    </div>
                  </div>
                )}

                {bookingErr && <p className="pd-msg-err" role="alert">{bookingErr}</p>}
                {bookingMsg && (
                  <div className="pd-msg-ok" role="status">
                    {bookingMsg} <Link to="/MyBookings">View in My Bookings →</Link>
                  </div>
                )}

                <button
                  type="submit"
                  className="pd-primary-btn"
                  disabled={bookingBusy || listing.isAvailable === false}
                >
                  {bookingBusy
                    ? 'Submitting request…'
                    : user
                      ? 'Request to Book'
                      : 'Log in to Book'}
                </button>
              </form>
            )}

            {bookedDates.length > 0 && (
              <div className="pd-booked-list">
                <h3>Reserved dates</h3>
                <ul>
                  {bookedDates.map(b => (
                    <li key={b._id}>
                      {new Date(b.checkIn).toLocaleDateString()} –{' '}
                      {new Date(b.checkOut).toLocaleDateString()} ({b.status})
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
