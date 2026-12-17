import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MdOutlinePersonAddAlt1 } from 'react-icons/md';
import { IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';
import { apiRequest } from '../../api';
import { useUser } from '../../Context/Usercontext';
import './Signup.css';

export default function Signup() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { saveSession } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const submit = async e => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      return setError('Passwords do not match.');
    }
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
      };
      const data = await apiRequest('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      saveSession(data);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main id="signup">
      <form onSubmit={submit}>
        <div>
          <span id="signuptitle">Create account</span>
          <p className="signup-subtitle">Join Private Property Rental to rent stays or host your home.</p>
        </div>

        <div className="list">
          <label htmlFor="name">Full Name</label>
          <input
            id="name"
            autoComplete="name"
            placeholder="Your full name"
            required
            maxLength="60"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="list">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div className="list">
          <label htmlFor="phone">Phone (optional)</label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+91 98765 43210"
            maxLength="20"
            value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })}
          />
        </div>

        <div className="list">
          <label htmlFor="pass1">Password</label>
          <div className="password-wrap">
            <input
              id="pass1"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              minLength="8"
              required
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
            <button
              type="button"
              className="password-toggle"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword(v => !v)}
            >
              {showPassword ? <IoEyeOffOutline /> : <IoEyeOutline />}
            </button>
          </div>
        </div>

        <div className="list">
          <label htmlFor="conpass1">Confirm Password</label>
          <input
            id="conpass1"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Repeat your password"
            required
            value={form.confirmPassword}
            onChange={e => setForm({ ...form, confirmPassword: e.target.value })}
          />
        </div>

        {error && <p role="alert">{error}</p>}

        <button id="signupbtn" type="submit" disabled={loading}>
          {loading ? 'Creating account…' : <>Sign Up <MdOutlinePersonAddAlt1 /></>}
        </button>

        <p>
          Already registered? <Link to="/Login" state={{ from: redirectTo }}>Login</Link>
        </p>
      </form>
    </main>
  );
}
