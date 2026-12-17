import { useEffect, useState } from 'react';
import { IoMdAddCircleOutline } from 'react-icons/io';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest, imageUrl } from '../../api';
import { useUser } from '../../Context/Usercontext';
import './Listing.css';

const CATEGORIES = [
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

const AMENITY_OPTIONS = [
  'Wi-Fi',
  'Air Conditioning',
  'Kitchen',
  'Parking',
  'Power Backup',
  'Workspace',
  'Washing Machine',
  'Pet Friendly',
  'Private Pool',
  '24/7 Security',
  'Balcony',
  'Mountain View',
];

export default function Listing() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useUser();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    location: '',
    category: 'House',
    bedrooms: 1,
    bathrooms: 1,
    maxGuests: 2,
    furnished: 'Furnished',
  });
  const [amenities, setAmenities] = useState(['Wi-Fi', 'Parking']);
  const [images, setImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingInitial, setLoadingInitial] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    setLoadingInitial(true);
    apiRequest(`/listings/${id}`)
      .then(({ listing }) => {
        setForm({
          title: listing.title || '',
          description: listing.description || '',
          price: listing.price || '',
          location: listing.location || '',
          category: listing.category || 'House',
          bedrooms: listing.bedrooms ?? 1,
          bathrooms: listing.bathrooms ?? 1,
          maxGuests: listing.maxGuests ?? 2,
          furnished: listing.furnished || 'Furnished',
        });
        setAmenities(listing.amenities || []);
        setExistingImages(listing.images || []);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoadingInitial(false));
  }, [id, isEdit]);

  useEffect(() => {
    const urls = images.map(file => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach(url => URL.revokeObjectURL(url));
  }, [images]);

  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  const toggleAmenity = amenity => {
    setAmenities(prev =>
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  const submit = async e => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!user) return setError('Please log in before listing a property.');
    if (!isEdit && !images.length) return setError('Please upload at least one image.');

    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    body.append('amenities', JSON.stringify(amenities));
    images.forEach(file => body.append('images', file));

    setLoading(true);
    try {
      const result = await apiRequest(isEdit ? `/listings/${id}` : '/listings', {
        method: isEdit ? 'PATCH' : 'POST',
        body,
      });
      setSuccess(result.message || 'Saved successfully!');
      const targetId = result.listing?._id || id;
      setTimeout(() => navigate(targetId ? `/property/${targetId}` : '/MyProperties'), 650);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loadingInitial) {
    return (
      <main id="Listing">
        <div className="listing-card">
          <p>Loading property details…</p>
        </div>
      </main>
    );
  }

  return (
    <main id="Listing">
      <form className="listing-card" onSubmit={submit}>
        <div>
          <span id="listingtitle">{isEdit ? 'Edit Property Listing' : 'List Your Property'}</span>
          <p className="listing-subtitle">
            Share your house, flat, cabin, or commercial space with verified renters.
          </p>
        </div>

        {!user && (
          <p className="listing-auth-note">
            Please <Link to="/Login" state={{ from: '/Listing' }}>log in</Link> to publish a property.
          </p>
        )}

        <div className="listing-grid">
          <div className="list">
            <label htmlFor="title">Property Title</label>
            <input
              id="title"
              name="title"
              placeholder="e.g. Sunlit 2BHK Apartment near Lake"
              value={form.title}
              onChange={change}
              required
              maxLength="100"
            />
          </div>

          <div className="list">
            <label htmlFor="loc">Location</label>
            <input
              id="loc"
              name="location"
              placeholder="City, State"
              value={form.location}
              onChange={change}
              required
            />
          </div>

          <div className="list">
            <label htmlFor="category">Property Type</label>
            <select id="category" name="category" value={form.category} onChange={change}>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="list">
            <label htmlFor="price">Monthly Rent (₹)</label>
            <input
              id="price"
              name="price"
              type="number"
              min="1"
              placeholder="35000"
              value={form.price}
              onChange={change}
              required
            />
          </div>

          <div className="list">
            <label htmlFor="furnished">Furnishing</label>
            <select id="furnished" name="furnished" value={form.furnished} onChange={change}>
              <option value="Furnished">Furnished</option>
              <option value="Semi-Furnished">Semi-Furnished</option>
              <option value="Unfurnished">Unfurnished</option>
            </select>
          </div>

          <div className="listing-mini-row">
            <div className="list">
              <label htmlFor="bedrooms">Bedrooms</label>
              <input
                id="bedrooms"
                name="bedrooms"
                type="number"
                min="0"
                max="20"
                value={form.bedrooms}
                onChange={change}
              />
            </div>
            <div className="list">
              <label htmlFor="bathrooms">Bathrooms</label>
              <input
                id="bathrooms"
                name="bathrooms"
                type="number"
                min="0"
                max="20"
                value={form.bathrooms}
                onChange={change}
              />
            </div>
            <div className="list">
              <label htmlFor="maxGuests">Max Guests</label>
              <input
                id="maxGuests"
                name="maxGuests"
                type="number"
                min="1"
                max="20"
                value={form.maxGuests}
                onChange={change}
              />
            </div>
          </div>
        </div>

        <div className="list">
          <label>Amenities</label>
          <div className="amenity-picker">
            {AMENITY_OPTIONS.map(item => {
              const selected = amenities.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  className={`amenity-chip${selected ? ' selected' : ''}`}
                  onClick={() => toggleAmenity(item)}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="list">
          <label htmlFor="des">Description</label>
          <textarea
            id="des"
            name="description"
            placeholder="Describe the neighborhood, highlights, rules, and nearby landmarks..."
            value={form.description}
            onChange={change}
            required
            maxLength="2000"
          />
        </div>

        <div className="list">
          <label htmlFor="images">
            Property Images (up to 5{isEdit ? ' — upload to add more' : ''})
          </label>
          <input
            id="images"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            multiple
            required={!isEdit}
            onChange={e => setImages(Array.from(e.target.files || []).slice(0, 5))}
          />
          <small className="file-hint">
            {images.length} new image(s) selected. Maximum 5 MB each (JPG, PNG, WEBP, AVIF).
          </small>

          {(previews.length > 0 || existingImages.length > 0) && (
            <div className="image-preview-grid">
              {existingImages.map((src, i) => (
                <img key={`existing-${i}`} src={imageUrl(src)} alt={`Saved ${i + 1}`} />
              ))}
              {previews.map((src, i) => (
                <img key={`new-${i}`} src={src} alt={`Selected ${i + 1}`} />
              ))}
            </div>
          )}
        </div>

        {error && <p role="alert" className="form-alert">{error}</p>}
        {success && <p role="status" className="form-success">{success}</p>}

        <button id="listbtn" type="submit" disabled={loading}>
          {loading
            ? isEdit
              ? 'Saving changes…'
              : 'Publishing…'
            : isEdit
              ? 'Save Changes'
              : <>Publish Property <IoMdAddCircleOutline /></>}
        </button>
      </form>
    </main>
  );
}
