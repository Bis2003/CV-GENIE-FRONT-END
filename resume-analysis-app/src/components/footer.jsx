import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3 className="footer-title">CV Genie</h3>
            <p className="footer-text">
              Empowering your career with AI-driven resume insights and
              analytics.
            </p>
          </div>
          <div className="footer-section">
            <h4 className="footer-subtitle">Quick Links</h4>
            <ul className="footer-links">
              <li>
                <Link to="/" className="footer-link">
                  About
                </Link>
              </li>
              <li>
                <Link to="/resume-analysis" className="footer-link">
                  Analyze Single Resume
                </Link>
              </li>
              <li>
                <Link to="/multiple-resume-analysis" className="footer-link">
                  Analyze Multiple Resume
                </Link>
              </li>
              {/* <li>
                <Link to="/contact" className="footer-link">Contact</Link>
              </li> */}
            </ul>
          </div>
          <div className="footer-section">
            <h4 className="footer-subtitle">Contact Us</h4>
            <p className="footer-text">
              Email:{" "}
              <a href="mailto:support@cvgenie.com" className="footer-link">
                support@cvgenie.com
              </a>
            </p>
            <p className="footer-text">
              Phone:{" "}
              <a href="tel:+1234567890" className="footer-link">
                +1 (234) 567-890
              </a>
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <p className="footer-text">
            © {new Date().getFullYear()} CV Genie. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
