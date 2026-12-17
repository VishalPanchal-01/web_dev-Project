import { useEffect, useRef, useState } from 'react';
import './Nav.css';
import logo from '../../assets/p.jpg';
import { IoSearch, IoClose } from 'react-icons/io5';
import { GiHamburgerMenu, GiFamilyHouse, GiWoodCabin } from 'react-icons/gi';
import { CgProfile } from 'react-icons/cg';
import { MdOutlineWhatshot, MdBedroomParent, MdOutlinePool, MdApartment } from 'react-icons/md';
import { PiFarm } from 'react-icons/pi';
import { SiHomeassistantcommunitystore } from 'react-icons/si';
import { LuTentTree } from 'react-icons/lu';
import { FaTreeCity } from 'react-icons/fa6';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../../Context/Usercontext';

const CATEGORIES = [
  { label: 'Trending', to: '/', icon: MdOutlineWhatshot, match: loc => loc.pathname === '/' },
  {
    label: 'All Stays',
    to: '/Houses',
    icon: MdApartment,
    match: loc => loc.pathname === '/Houses' && !new URLSearchParams(loc.search).get('category'),
  },
  {
    label: 'Houses',
    to: '/Houses?category=House',
    icon: GiFamilyHouse,
    match: loc =>
      loc.pathname === '/Houses' && new URLSearchParams(loc.search).get('category') === 'House',
  },
  {
    label: 'Rooms',
    to: '/Houses?category=Room',
    icon: MdBedroomParent,
    match: loc =>
      loc.pathname === '/Houses' && new URLSearchParams(loc.search).get('category') === 'Room',
  },
  {
    label: 'Farm Houses',
    to: '/Houses?category=Farmhouse',
    icon: PiFarm,
    match: loc =>
      loc.pathname === '/Houses' && new URLSearchParams(loc.search).get('category') === 'Farmhouse',
  },
  {
    label: 'Pool Houses',
    to: '/Houses?category=Pool+House',
    icon: MdOutlinePool,
    match: loc =>
      loc.pathname === '/Houses' &&
      new URLSearchParams(loc.search).get('category') === 'Pool House',
  },
  {
    label: 'Tent Houses',
    to: '/Houses?category=Tent+House',
    icon: LuTentTree,
    match: loc =>
      loc.pathname === '/Houses' &&
      new URLSearchParams(loc.search).get('category') === 'Tent House',
  },
  {
    label: 'Cabins',
    to: '/Houses?category=Cabin',
    icon: GiWoodCabin,
    match: loc =>
      loc.pathname === '/Houses' && new URLSearchParams(loc.search).get('category') === 'Cabin',
  },
  {
    label: 'Shops',
    to: '/Houses?category=Shop',
    icon: SiHomeassistantcommunitystore,
    match: loc =>
      loc.pathname === '/Houses' && new URLSearchParams(loc.search).get('category') === 'Shop',
  },
  {
    label: 'Forest Houses',
    to: '/Houses?category=Forest+House',
    icon: FaTreeCity,
    match: loc =>
      loc.pathname === '/Houses' &&
      new URLSearchParams(loc.search).get('category') === 'Forest House',
  },
];

export default function Nav() {
  const [visible, setVisible] = useState(false);
  const location = useLocation();
  const [search, setSearch] = useState(
    () => new URLSearchParams(location.search).get('search') || ''
  );
  const navRef = useRef(null);
  const { user, logout } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    const q = new URLSearchParams(location.search).get('search') || '';
    setSearch(q);
  }, [location.search]);

  useEffect(() => {
    const closeMenu = event => {
      if (event.key === 'Escape' || !navRef.current?.contains(event.target)) {
        setVisible(false);
      }
    };
    document.addEventListener('keydown', closeMenu);
    document.addEventListener('click', closeMenu);
    return () => {
      document.removeEventListener('keydown', closeMenu);
      document.removeEventListener('click', closeMenu);
    };
  }, []);

  const signOut = () => {
    logout();
    setVisible(false);
    navigate('/');
  };

  const submitSearch = event => {
    event.preventDefault();
    const params = new URLSearchParams(location.pathname === '/Houses' ? location.search : '');
    const query = search.trim();
    if (query) params.set('search', query);
    else params.delete('search');
    const qs = params.toString();
    navigate(qs ? `/Houses?${qs}` : '/Houses');
  };

  const initials = user?.name
    ? user.name
        .split(' ')
        .map(w => w[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : '';

  return (
    <header id="Nav" ref={navRef}>
      {visible && (
        <div className="hamburger" role="menu">
          {user ? (
            <>
              <div className="ham-header">
                <strong>{user.name}</strong>
                <span>{user.email}</span>
              </div>
              <Link to="/MyBookings" className="ham1" onClick={() => setVisible(false)}>
                My Bookings &amp; Requests
              </Link>
              <Link to="/MyProperties" className="ham1" onClick={() => setVisible(false)}>
                My Properties
              </Link>
              <Link to="/Profile" className="ham1" onClick={() => setVisible(false)}>
                Profile &amp; Saved
              </Link>
              <Link to="/Listing" className="ham1" onClick={() => setVisible(false)}>
                List Your Home
              </Link>
              <Link to="/Contact" className="ham1" onClick={() => setVisible(false)}>
                Help Center
              </Link>
              <button type="button" className="ham1 ham-logout" onClick={signOut}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/Login" className="ham1" onClick={() => setVisible(false)}>
                Login
              </Link>
              <Link to="/Signup" className="ham1" onClick={() => setVisible(false)}>
                Sign up
              </Link>
              <Link to="/Listing" className="ham1" onClick={() => setVisible(false)}>
                List Your Home
              </Link>
              <Link to="/Contact" className="ham1" onClick={() => setVisible(false)}>
                Help Center
              </Link>
            </>
          )}
        </div>
      )}

      <div className="nav1">
        <Link to="/" className="logo">
          <img src={logo} alt="Private Property Rental" width="44" height="44" />
          <h1>Private Property Rental</h1>
        </Link>

        <form className="search" onSubmit={submitSearch}>
          <div className="search-input-wrap">
            <input
              type="search"
              placeholder="Search city, title, or stay..."
              aria-label="Search destination"
              value={search}
              onChange={event => setSearch(event.target.value)}
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                <IoClose />
              </button>
            )}
          </div>
          <button type="submit" className="search-submit">
            <span>Search</span> <IoSearch />
          </button>
        </form>

        <div className="ham">
          {user && (
            <Link to="/MyBookings" className="nav-quick-link">
              Bookings
            </Link>
          )}
          <Link to="/Listing" id="btn1">
            List Your Home
          </Link>
          <button
            id="btn2"
            type="button"
            aria-label="Open account menu"
            aria-expanded={visible}
            onClick={() => setVisible(v => !v)}
          >
            <GiHamburgerMenu id="svg1" />
            {user ? (
              <span className="nav-avatar" aria-hidden="true">
                {initials}
              </span>
            ) : (
              <CgProfile id="svg2" />
            )}
          </button>
        </div>
      </div>

      <nav className="nav2" aria-label="Property categories">
        {CATEGORIES.map(item => {
          const Icon = item.icon;
          const isActive = item.match(location);
          return (
            <Link
              key={item.label}
              to={item.to}
              className={`svg11${isActive ? ' active-cat' : ''}`}
            >
              <Icon />
              <h3>{item.label}</h3>
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
