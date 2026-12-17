import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MdLogin } from 'react-icons/md';
import { IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';
import { apiRequest } from '../../api';
import { useUser } from '../../Context/Usercontext';
import './Login.css';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { saveSession } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const submitLogin = async credentials => {
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      });
      saveSession(data);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const submit = e => {
    e.preventDefault();
    submitLogin(form);
  };

  const fillAndLogin = (email, password) => {
    const creds = { email, password };
    setForm(creds);
    submitLogin(creds);
  };

  return (
    <main id="login">
      <form onSubmit={submit}>
        <div>
          <span id="logintitle">Welcome back</span>
          <p className="login-subtitle">Sign in to book stays, save favorites, or manage your properties.</p>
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
          <label htmlFor="pass">Password</label>
          <div className="password-wrap">
            <input
              id="pass"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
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

        {error && <p role="alert">{error}</p>}

        <button id="loginbtn" type="submit" disabled={loading}>
          {loading ? 'Signing in…' : <>Login <MdLogin /></>}
        </button>

        <div className="demo-box">
          <span>Quick demo sign-in:</span>
          <div className="demo-actions">
            <button
              type="button"
              disabled={loading}
              onClick={() => fillAndLogin('guest@ppr.com', 'Password123!')}
            >
              Demo Renter
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => fillAndLogin('host@ppr.com', 'Password123!')}
            >
              Demo Host
            </button>
          </div>
        </div>

        <p>
          New here? <Link to="/Signup" state={{ from: redirectTo }}>Create an account</Link>
        </p>
      </form>
    </main>
  );
}
