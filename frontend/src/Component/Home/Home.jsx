import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { IoSearch, IoShieldCheckmarkOutline, IoCalendarOutline, IoHomeOutline } from 'react-icons/io5';
import './Home.css';
import Card from '../Card/Card';
import { apiRequest } from '../../api';

export default function Home() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();

  const fetchListings = () => {
    setLoading(true);
    setError('');
    apiRequest('/listings')
      .then(data => setListings(data.listings || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleQuickSearch = e => {
    e.preventDefault();
    const q = quickQuery.trim();
    navigate(q ? `/Houses?search=${encodeURIComponent(q)}` : '/Houses');
  };

  return (
    <main id="home">
      <section className="hero">
        <div className="hero-content">
          <span className="hero-pill">Private Stays &amp; Monthly Rentals</span>
          <h1>Find a home that feels like yours, anywhere in India.</h1>
          <p>
            Browse verified villas, mountain cabins, farmhouses, and modern apartments. Book
            directly with hosts and track every request from one place.
          </p>

          <form className="hero-search" onSubmit={handleQuickSearch}>
            <input
              type="text"
              placeholder="Where would you like to stay? (e.g. Manali, Goa, Jhansi)"
              value={quickQuery}
              onChange={e => setQuickQuery(e.target.value)}
            />
            <button type="submit">
              <IoSearch /> Explore Stays
            </button>
          </form>

          <div className="hero-actions">
            <Link to="/Houses" className="hero-btn-secondary">
              Browse All Properties
            </Link>
            <Link to="/Listing" className="hero-btn-ghost">
              List Your Property
            </Link>
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="section-head">
          <div>
            <h2>Featured &amp; Live Properties</h2>
            <p>
              {loading
                ? 'Loading properties from MongoDB…'
                : `${listings.length} verified ${listings.length === 1 ? 'property' : 'properties'} available for rent`}
            </p>
          </div>
          <Link to="/Houses" className="section-link">
            Filter &amp; search all →
          </Link>
        </div>

        {error && (
          <div className="home-error" role="alert">
            <span>Could not load live listings: {error}</span>
            <button type="button" onClick={fetchListings}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="property-grid">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="card-skeleton" />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="home-empty">
            <h3>No properties listed yet</h3>
            <p>Be the first host to list a property on Private Property Rental.</p>
            <Link to="/Listing" className="hero-btn-secondary">
              Add a Listing
            </Link>
          </div>
        ) : (
          <div className="property-grid">
            {listings.map(item => (
              <Card key={item._id} listing={item} />
            ))}
          </div>
        )}
      </section>

      <section className="home-highlights">
        <div className="highlight-card">
          <IoCalendarOutline />
          <h3>Instant Date Validation</h3>
          <p>Real-time overlap checks prevent double bookings and calculate estimated rent upfront.</p>
        </div>
        <div className="highlight-card">
          <IoHomeOutline />
          <h3>Host &amp; Renter Dashboards</h3>
          <p>List your home with multiple photos, approve booking requests, and track upcoming stays.</p>
        </div>
        <div className="highlight-card">
          <IoShieldCheckmarkOutline />
          <h3>Verified MongoDB Persistence</h3>
          <p>Accounts, favorites, reviews, and bookings are securely persisted in MongoDB.</p>
        </div>
      </section>
    </main>
  );
}
