import './Footer.css';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer id="footer">
      <div className="footertop">
        <div className="box">
          <span id="contact1">Contact Us</span>
          <span>+91 98765 43210</span>
          <span>support@ppr-rentals.in</span>
          <span>New Delhi, India</span>
        </div>

        <div className="box">
          <span id="services">Our Services</span>
          <Link to="/">Home</Link>
          <Link to="/Houses">Browse Rentals</Link>
          <Link to="/Listing">Add Listing</Link>
          <Link to="/MyBookings">My Bookings</Link>
        </div>

        <div className="box">
          <span id="Quick">Account</span>
          <Link to="/MyProperties">Host Dashboard</Link>
          <Link to="/Profile">Saved &amp; Profile</Link>
          <Link to="/Contact">Help Center</Link>
        </div>

        <div className="box">
          <span id="logo">Private Property Rental</span>
          <p className="footer-tagline">Curated homes, cabins &amp; villas backed by MongoDB.</p>
          <Link className="contact-link" to="/Contact">
            Contact Us
          </Link>
        </div>
      </div>

      <div className="footerbuttom">
        <span>© {new Date().getFullYear()} Private Property Rental</span>
        <span>·</span>
        <span>Privacy Policy</span>
        <span>·</span>
        <span>Terms of Use</span>
      </div>
    </footer>
  );
}

export default Footer;
