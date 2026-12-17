import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api';
import { useUser } from '../../Context/Usercontext';
import Card from '../Card/Card';
import './Profile.css';

export default function Profile() {
  const { user, updateUser } = useUser();

  const [profileForm, setProfileForm] = useState({ name: '', phone: '', bio: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [profileBusy, setProfileBusy] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwErr, setPwErr] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  const [favorites, setFavorites] = useState([]);
  const [favLoading, setFavLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setFavLoading(false);
      return;
    }
    setProfileForm({
      name: user.name || '',
      phone: user.phone || '',
      bio: user.bio || '',
    });
    apiRequest('/auth/favorites')
      .then(data => setFavorites(data.favorites || []))
      .catch(() => {})
      .finally(() => setFavLoading(false));
  }, [user]);

  const saveProfile = async e => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setProfileBusy(true);
    try {
      const data = await apiRequest('/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify(profileForm),
      });
      updateUser(data.user);
      setProfileMsg(data.message);
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setProfileBusy(false);
    }
  };

  const savePassword = async e => {
    e.preventDefault();
    setPwMsg('');
    setPwErr('');
    setPwBusy(true);
    try {
      const data = await apiRequest('/auth/password', {
        method: 'PATCH',
        body: JSON.stringify(pwForm),
      });
      setPwMsg(data.message);
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwErr(err.message);
    } finally {
      setPwBusy(false);
    }
  };

  if (!user) {
    return (
      <main id="profile-page">
        <div className="pr-empty">
          <h2>Profile &amp; Saved Stays</h2>
          <p>
            Please <Link to="/Login" state={{ from: '/Profile' }}>log in</Link> to manage your
            account and saved properties.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main id="profile-page">
      <div className="pr-head">
        <h1>Account &amp; Saved Stays</h1>
        <p>{user.email}</p>
      </div>

      <div className="pr-forms-grid">
        <form className="pr-card" onSubmit={saveProfile}>
          <h2>Profile Details</h2>
          <label>
            Full Name
            <input
              type="text"
              required
              maxLength="60"
              value={profileForm.name}
              onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
            />
          </label>
          <label>
            Phone Number
            <input
              type="tel"
              maxLength="20"
              placeholder="+91 98765 43210"
              value={profileForm.phone}
              onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
            />
          </label>
          <label>
            Short Bio
            <textarea
              rows="3"
              maxLength="300"
              placeholder="Tell hosts or guests a little about yourself..."
              value={profileForm.bio}
              onChange={e => setProfileForm({ ...profileForm, bio: e.target.value })}
            />
          </label>
          {profileErr && <p className="pr-err">{profileErr}</p>}
          {profileMsg && <p className="pr-ok">{profileMsg}</p>}
          <button type="submit" disabled={profileBusy}>
            {profileBusy ? 'Saving…' : 'Save Profile'}
          </button>
        </form>

        <form className="pr-card" onSubmit={savePassword}>
          <h2>Change Password</h2>
          <label>
            Current Password
            <input
              type="password"
              required
              value={pwForm.currentPassword}
              onChange={e => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            />
          </label>
          <label>
            New Password (min 8 characters)
            <input
              type="password"
              required
              minLength="8"
              value={pwForm.newPassword}
              onChange={e => setPwForm({ ...pwForm, newPassword: e.target.value })}
            />
          </label>
          {pwErr && <p className="pr-err">{pwErr}</p>}
          {pwMsg && <p className="pr-ok">{pwMsg}</p>}
          <button type="submit" disabled={pwBusy}>
            {pwBusy ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      </div>

      <section className="pr-saved">
        <h2>Saved Properties ({favorites.length})</h2>
        {favLoading ? (
          <p className="pr-muted">Loading saved stays…</p>
        ) : favorites.length === 0 ? (
          <div className="pr-empty">
            <p>
              You haven&apos;t saved any properties yet. Tap the heart icon on any stay to save it
              here.
            </p>
            <Link to="/Houses">Explore stays →</Link>
          </div>
        ) : (
          <div className="pr-fav-grid">
            {favorites.map(item => (
              <Card key={item._id} listing={item} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
