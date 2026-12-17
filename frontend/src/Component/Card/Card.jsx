import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  IoChevronBack,
  IoChevronForward,
  IoHeart,
  IoHeartOutline,
  IoLocationOutline,
  IoStar,
} from 'react-icons/io5';
import { imageUrl } from '../../api';
import { useUser } from '../../Context/Usercontext';
import './Card.css';

export default function Card({
  listing,
  image1,
  image2,
  image3,
  title,
  price,
  listingId,
  location,
  category,
  bedrooms,
  maxGuests,
  rating,
}) {
  const photos = (listing?.images?.length ? listing.images : [image1, image2, image3]).filter(Boolean);
  const id = listing?._id || listingId;
  const cardTitle = listing?.title || title;
  const cardPrice = listing?.price ?? price;
  const cardLocation = listing?.location || location;
  const cardCategory = listing?.category || category;
  const cardBedrooms = listing?.bedrooms ?? bedrooms;
  const cardGuests = listing?.maxGuests ?? maxGuests;
  const cardRating = listing?.rating ?? rating;

  const [photoIdx, setPhotoIdx] = useState(0);
  const [savingFav, setSavingFav] = useState(false);
  const { user, toggleFavorite } = useUser();
  const navigate = useNavigate();

  const isSaved = Boolean(id && user?.favorites?.includes(id));

  const prevPhoto = e => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx(i => (i === 0 ? photos.length - 1 : i - 1));
  };

  const nextPhoto = e => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx(i => (i === photos.length - 1 ? 0 : i + 1));
  };

  const handleFavorite = async e => {
    e.preventDefault();
    e.stopPropagation();
    if (!id) return;
    if (!user) {
      navigate('/Login', { state: { from: `/property/${id}` } });
      return;
    }
    setSavingFav(true);
    try {
      await toggleFavorite(id);
    } catch {
      // ignore transient error
    } finally {
      setSavingFav(false);
    }
  };

  const currentSrc = photos[photoIdx];
  const resolvedSrc = currentSrc?.startsWith?.('/uploads/') ? imageUrl(currentSrc) : currentSrc;

  return (
    <article className="card">
      <div className="card-media">
        <Link to={id ? `/property/${id}` : '/Houses'} className="card-image-link">
          {resolvedSrc ? (
            <img src={resolvedSrc} alt={`${cardTitle} view ${photoIdx + 1}`} loading="lazy" />
          ) : (
            <div className="card-placeholder">No photo</div>
          )}
        </Link>

        {cardCategory && <span className="card-badge">{cardCategory}</span>}

        {id && (
          <button
            type="button"
            className={`card-fav${isSaved ? ' saved' : ''}`}
            aria-label={isSaved ? 'Remove from favorites' : 'Save property'}
            disabled={savingFav}
            onClick={handleFavorite}
          >
            {isSaved ? <IoHeart /> : <IoHeartOutline />}
          </button>
        )}

        {photos.length > 1 && (
          <>
            <button
              type="button"
              className="card-arrow card-arrow-left"
              aria-label="Previous photo"
              onClick={prevPhoto}
            >
              <IoChevronBack />
            </button>
            <button
              type="button"
              className="card-arrow card-arrow-right"
              aria-label="Next photo"
              onClick={nextPhoto}
            >
              <IoChevronForward />
            </button>
            <div className="card-dots" aria-hidden="true">
              {photos.map((_, idx) => (
                <span key={idx} className={idx === photoIdx ? 'active' : ''} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="card-body">
        <div className="card-top-row">
          <Link to={id ? `/property/${id}` : '/Houses'} className="cardspan1">
            {cardTitle}
          </Link>
          {Number(cardRating) > 0 && (
            <span className="card-rating">
              <IoStar /> {Number(cardRating).toFixed(1)}
            </span>
          )}
        </div>

        {cardLocation && (
          <p className="card-location">
            <IoLocationOutline /> {cardLocation}
          </p>
        )}

        {(cardBedrooms !== undefined || cardGuests !== undefined) && (
          <p className="card-specs">
            {cardBedrooms > 0 ? `${cardBedrooms} Bed` : 'Studio / Space'}
            {cardGuests ? ` · Up to ${cardGuests} guests` : ''}
          </p>
        )}

        <div className="card-footer-row">
          <span className="cardspan2">
            <strong>₹{Number(String(cardPrice || 0).replace(/,/g, '')).toLocaleString('en-IN')}</strong>
            <span>/month</span>
          </span>
          {id && (
            <Link to={`/property/${id}`} className="card-book-btn">
              View &amp; Book
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
