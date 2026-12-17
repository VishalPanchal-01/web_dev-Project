import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import './Houses.css';
import Card from '../Card/Card';
import { apiRequest } from '../../api';

const CATEGORIES = [
  'All',
  'House',
  'Apartment',
  'Villa',
  'Farmhouse',
  'Room',
  'Pool House',
  'Tent House',
  'Cabin',
  'Shop',
  'Forest House',
  'Other',
];

export default function Houses() {
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'All';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const bedrooms = searchParams.get('bedrooms') || '';
  const sort = searchParams.get('sort') || 'newest';

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All') next.delete(key);
    else next.set(key, value);
    setSearchParams(next);
  };

  const resetFilters = () => setSearchParams({});

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    const qs = new URLSearchParams();
    if (search.trim()) qs.set('search', search.trim());
    if (category && category !== 'All') qs.set('category', category);
    if (minPrice) qs.set('minPrice', minPrice);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (bedrooms) qs.set('bedrooms', bedrooms);
    if (sort) qs.set('sort', sort);

    const endpoint = qs.toString() ? `/listings?${qs.toString()}` : '/listings';
    apiRequest(endpoint, { signal: controller.signal })
      .then(data => setListings(data.listings || []))
      .catch(err => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, category, minPrice, maxPrice, bedrooms, sort]);

  return (
    <main id="houses">
      <section className="houses-header">
        <div>
          <h1>
            {category !== 'All'
              ? `${category} Rentals`
              : search
                ? `Results for “${search}”`
                : 'Explore All Properties'}
          </h1>
          <p>
            {loading
              ? 'Searching MongoDB listings…'
              : `${listings.length} ${listings.length === 1 ? 'property' : 'properties'} matched`}
          </p>
        </div>
      </section>

      <section className="houses-filters" aria-label="Filter properties">
        <div className="filter-group">
          <label htmlFor="f-search">Search</label>
          <input
            id="f-search"
            type="text"
            placeholder="City, title, keyword..."
            value={search}
            onChange={e => updateParam('search', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="f-cat">Category</label>
          <select
            id="f-cat"
            value={category}
            onChange={e => updateParam('category', e.target.value)}
          >
            {CATEGORIES.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="f-min">Min Rent (₹)</label>
          <input
            id="f-min"
            type="number"
            min="0"
            placeholder="10000"
            value={minPrice}
            onChange={e => updateParam('minPrice', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="f-max">Max Rent (₹)</label>
          <input
            id="f-max"
            type="number"
            min="0"
            placeholder="80000"
            value={maxPrice}
            onChange={e => updateParam('maxPrice', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label htmlFor="f-bed">Bedrooms</label>
          <select
            id="f-bed"
            value={bedrooms}
            onChange={e => updateParam('bedrooms', e.target.value)}
          >
            <option value="">Any</option>
            <option value="1">1+ Bed</option>
            <option value="2">2+ Beds</option>
            <option value="3">3+ Beds</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="f-sort">Sort by</label>
          <select id="f-sort" value={sort} onChange={e => updateParam('sort', e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        <button type="button" className="filter-reset" onClick={resetFilters}>
          Reset
        </button>
      </section>

      {error && (
        <p className="house-feedback house-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && listings.length === 0 && (
        <div className="house-feedback">
          <p>No properties matched your filters. Try clearing filters or searching another city.</p>
          <button type="button" className="filter-reset" onClick={resetFilters}>
            Show all properties
          </button>
        </div>
      )}

      {!loading && listings.length > 0 && (
        <section className="houses-grid">
          {listings.map(item => (
            <Card key={item._id} listing={item} />
          ))}
        </section>
      )}
    </main>
  );
}
