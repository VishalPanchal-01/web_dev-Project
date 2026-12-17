import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, imageUrl } from '../../api';
import { useUser } from '../../Context/Usercontext';
import './MyProperties.css';

export default function MyProperties() {
  const { user } = useUser();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    apiRequest('/listings/mine')
      .then(data => setListings(data.listings || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (user) load();
    else setLoading(false);
  }, [user]);

  const toggleAvailability = async item => {
    setBusyId(item._id);
    setError('');
    try {
      await apiRequest(`/listings/${item._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isAvailable: !item.isAvailable }),
      });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  const deleteProperty = async id => {
    setBusyId(id);
    setError('');
    try {
      await apiRequest(`/listings/${id}`, { method: 'DELETE' });
      setConfirmDeleteId('');
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId('');
    }
  };

  if (!user) {
    return (
      <main id="my-properties">
        <div className="mp-empty">
          <h2>My Properties</h2>
          <p>
            Please <Link to="/Login" state={{ from: '/MyProperties' }}>log in</Link> to manage
            your listed properties.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main id="my-properties">
      <div className="mp-head">
        <div>
          <h1>My Listed Properties</h1>
          <p>Manage availability, edit details, or add a new rental listing.</p>
        </div>
        <Link to="/Listing" className="mp-add-btn">
          + Add Property
        </Link>
      </div>

      {error && (
        <p className="mp-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <div className="mp-empty">Loading your properties…</div>
      ) : listings.length === 0 ? (
        <div className="mp-empty">
          <p>You have not listed any properties yet.</p>
          <Link to="/Listing" className="mp-add-btn">
            List Your First Property
          </Link>
        </div>
      ) : (
        <div className="mp-grid">
          {listings.map(item => (
            <article key={item._id} className="mp-card">
              <div className="mp-img-wrap">
                {item.images?.[0] && (
                  <img src={imageUrl(item.images[0])} alt={item.title} />
                )}
                <span className={`mp-avail ${item.isAvailable ? 'open' : 'paused'}`}>
                  {item.isAvailable ? 'Available' : 'Paused'}
                </span>
              </div>

              <div className="mp-body">
                <h3>{item.title}</h3>
                <p className="mp-loc">{item.location}</p>
                <p className="mp-price">
                  ₹{Number(item.price).toLocaleString('en-IN')}/month · {item.category}
                </p>

                <div className="mp-stats">
                  <span>Pending requests: {item.stats?.pendingBookings || 0}</span>
                  <span>Confirmed stays: {item.stats?.confirmedBookings || 0}</span>
                </div>

                <div className="mp-actions">
                  <Link to={`/property/${item._id}`} className="mp-btn">
                    View
                  </Link>
                  <Link to={`/Listing/${item._id}`} className="mp-btn">
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="mp-btn"
                    disabled={busyId === item._id}
                    onClick={() => toggleAvailability(item)}
                  >
                    {item.isAvailable ? 'Pause' : 'Activate'}
                  </button>

                  {confirmDeleteId === item._id ? (
                    <>
                      <button
                        type="button"
                        className="mp-btn mp-btn-danger"
                        disabled={busyId === item._id}
                        onClick={() => deleteProperty(item._id)}
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        className="mp-btn"
                        onClick={() => setConfirmDeleteId('')}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="mp-btn mp-btn-danger"
                      onClick={() => setConfirmDeleteId(item._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
