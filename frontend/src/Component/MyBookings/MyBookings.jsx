import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, imageUrl } from '../../api';
import { useUser } from '../../Context/Usercontext';
import './MyBookings.css';

export default function MyBookings() {
  const { user } = useUser();
  const [tab, setTab] = useState('guest');
  const [guestBookings, setGuestBookings] = useState([]);
  const [hostBookings, setHostBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  const loadAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [mine, host] = await Promise.all([
        apiRequest('/bookings/mine'),
        apiRequest('/bookings/host'),
      ]);
      setGuestBookings(mine.bookings || []);
      setHostBookings(host.bookings || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadAll();
    else setLoading(false);
  }, [user]);

  async function cancelBooking(id) {
    setBusyId(id);
    setError('');
    try {
      await apiRequest(`/bookings/${id}/cancel`, { method: 'PATCH' });
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  async function updateStatus(id, status) {
    setBusyId(id);
    setError('');
    try {
      await apiRequest(`/bookings/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  }

  if (!user) {
    return (
      <main id="my-bookings">
        <div className="mb-empty">
          <h2>My Bookings &amp; Rental Requests</h2>
          <p>
            Please <Link to="/Login" state={{ from: '/MyBookings' }}>log in</Link> to manage your
            trips and incoming host requests.
          </p>
        </div>
      </main>
    );
  }

  const pendingHostCount = hostBookings.filter(b => b.status === 'pending').length;

  return (
    <main id="my-bookings">
      <div className="mb-head">
        <div>
          <h1>Bookings &amp; Rental Requests</h1>
          <p>Track your upcoming stays or approve bookings for your listed properties.</p>
        </div>
        <div className="mb-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'guest'}
            className={tab === 'guest' ? 'active' : ''}
            onClick={() => setTab('guest')}
          >
            My Stays ({guestBookings.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'host'}
            className={tab === 'host' ? 'active' : ''}
            onClick={() => setTab('host')}
          >
            Host Requests ({hostBookings.length})
            {pendingHostCount > 0 && <span className="mb-badge-count">{pendingHostCount}</span>}
          </button>
        </div>
      </div>

      {error && (
        <p className="mb-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <div className="mb-empty">Loading bookings…</div>
      ) : tab === 'guest' ? (
        guestBookings.length === 0 ? (
          <div className="mb-empty">
            <p>You have not requested any bookings yet.</p>
            <Link to="/Houses" className="mb-cta">
              Browse Properties
            </Link>
          </div>
        ) : (
          <div className="mb-list">
            {guestBookings.map(booking => (
              <article key={booking._id} className="mb-card">
                {booking.listing?.images?.[0] && (
                  <Link to={`/property/${booking.listing._id}`} className="mb-thumb">
                    <img src={imageUrl(booking.listing.images[0])} alt={booking.listing.title} />
                  </Link>
                )}

                <div className="mb-info">
                  <div className="mb-title-row">
                    <Link to={booking.listing ? `/property/${booking.listing._id}` : '#'}>
                      <h3>{booking.listing?.title || 'Property no longer available'}</h3>
                    </Link>
                    <span className={`mb-status status-${booking.status}`}>{booking.status}</span>
                  </div>

                  {booking.listing?.location && <p className="mb-loc">{booking.listing.location}</p>}

                  <p className="mb-dates">
                    Check-in: <strong>{new Date(booking.checkIn).toLocaleDateString()}</strong> ·
                    Check-out: <strong>{new Date(booking.checkOut).toLocaleDateString()}</strong>
                    {booking.nights ? ` (${booking.nights} nights)` : ''}
                  </p>

                  <p className="mb-meta">
                    Guests: {booking.guests}
                    {booking.totalPrice
                      ? ` · Estimated Total: ₹${Number(booking.totalPrice).toLocaleString('en-IN')}`
                      : ''}
                  </p>

                  {booking.listing?.owner && (
                    <p className="mb-meta">
                      Host: {booking.listing.owner.name} ({booking.listing.owner.email}
                      {booking.listing.owner.phone ? `, ${booking.listing.owner.phone}` : ''})
                    </p>
                  )}

                  {booking.notes && <p className="mb-notes">Note: “{booking.notes}”</p>}

                  {['pending', 'confirmed'].includes(booking.status) && (
                    <div className="mb-actions">
                      <button
                        type="button"
                        className="mb-btn-cancel"
                        disabled={busyId === booking._id}
                        onClick={() => cancelBooking(booking._id)}
                      >
                        {busyId === booking._id ? 'Cancelling…' : 'Cancel Booking'}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )
      ) : hostBookings.length === 0 ? (
        <div className="mb-empty">
          <p>No guests have requested bookings for your properties yet.</p>
          <Link to="/Listing" className="mb-cta">
            List a Property
          </Link>
        </div>
      ) : (
        <div className="mb-list">
          {hostBookings.map(booking => (
            <article key={booking._id} className="mb-card">
              {booking.listing?.images?.[0] && (
                <Link to={`/property/${booking.listing._id}`} className="mb-thumb">
                  <img src={imageUrl(booking.listing.images[0])} alt={booking.listing.title} />
                </Link>
              )}

              <div className="mb-info">
                <div className="mb-title-row">
                  <Link to={`/property/${booking.listing?._id}`}>
                    <h3>{booking.listing?.title || 'Property'}</h3>
                  </Link>
                  <span className={`mb-status status-${booking.status}`}>{booking.status}</span>
                </div>

                <p className="mb-meta">
                  Guest: <strong>{booking.guest?.name || 'Guest'}</strong> (
                  {booking.guest?.email}
                  {booking.guestPhone || booking.guest?.phone
                    ? ` · ${booking.guestPhone || booking.guest?.phone}`
                    : ''}
                  )
                </p>

                <p className="mb-dates">
                  {new Date(booking.checkIn).toLocaleDateString()} →{' '}
                  {new Date(booking.checkOut).toLocaleDateString()} · {booking.nights} nights ·{' '}
                  {booking.guests} guests ·{' '}
                  <strong>₹{Number(booking.totalPrice || 0).toLocaleString('en-IN')}</strong>
                </p>

                {booking.notes && <p className="mb-notes">Guest note: “{booking.notes}”</p>}

                {booking.status === 'pending' && (
                  <div className="mb-actions">
                    <button
                      type="button"
                      className="mb-btn-confirm"
                      disabled={busyId === booking._id}
                      onClick={() => updateStatus(booking._id, 'confirmed')}
                    >
                      {busyId === booking._id ? 'Updating…' : 'Confirm Booking'}
                    </button>
                    <button
                      type="button"
                      className="mb-btn-cancel"
                      disabled={busyId === booking._id}
                      onClick={() => updateStatus(booking._id, 'rejected')}
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
