import { Link } from "react-router-dom";

function About() {
  return (
    <div className="about-page">
      {/* Hero Section */}
      <section className="hero-section">
        <h1 className="hero-title">
          Revolutionize Your Resume Journey
        </h1>
        <p className="hero-subtitle">
          Empower your career with AI-driven tools designed to craft, evaluate, and perfect your resume.
        </p>
        <Link to="/resume-analysis" className="cta-button">
          Get Started Now
        </Link>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <h2 className="features-title">What We Offer</h2>
        <div className="features-grid">
          {/* Feature 1: Chatbot */}
          <div className="feature-card">
            <div className="feature-pattern pattern-orbit">
              <span className="dot dot-1"></span>
              <span className="dot dot-2"></span>
              <span className="dot dot-3"></span>
            </div>
            <h3 className="feature-title">AI Chatbot Assistance</h3>
            <p className="feature-description">
              Our intelligent chatbot guides you through resume building, offering personalized tips and suggestions to create a standout resume tailored to your career goals.
            </p>
            <p className="feature-link">AI Bot Guide</p>
          </div>

          {/* Feature 2: Resume Scoring */}
          <div className="feature-card">
            <div className="feature-pattern pattern-wave">
              <span className="wave-bar bar-1"></span>
              <span className="wave-bar bar-2"></span>
              <span className="wave-bar bar-3"></span>
              <span className="wave-bar bar-4"></span>
            </div>
            <h3 className="feature-title">Resume Scoring & Insights</h3>
            <p className="feature-description">
              Upload your resume, add a job description and title, and get a detailed evaluation score. Download or share a comprehensive report via email to optimize your application.
            </p>
            <Link to="/resume-analysis" className="feature-link">
              Try It Now
            </Link>
          </div>

          {/* Feature 3: Bulk Resume Evaluation */}
          <div className="feature-card">
            <div className="feature-pattern pattern-pulse">
              <span className="pulse-circle circle-1"></span>
              <span className="pulse-circle circle-2"></span>
            </div>
            <h3 className="feature-title">Bulk Resume Analysis</h3>
            <p className="feature-description">
              Upload multiple resumes with a job description and title. We’ll evaluate and rank them, providing detailed reports you can download or share via email.
            </p>
            <Link to="/multiple-resume-analysis" className="feature-link">
              Explore Now
            </Link>
          </div>

          {/* Feature 4: Editable Templates */}
          <div className="feature-card">
            <div className="feature-pattern pattern-grid">
              <span className="grid-dot"></span>
              <span className="grid-dot"></span>
              <span className="grid-dot"></span>
              <span className="grid-dot"></span>
              <span className="grid-dot"></span>
              <span className="grid-dot"></span>
              <span className="grid-dot"></span>
              <span className="grid-dot"></span>
              <span className="grid-dot"></span>
            </div>
            <h3 className="feature-title">Customizable Templates</h3>
            <p className="feature-description">
              Choose from professional templates, edit them to fit your style, and download your polished resume ready to impress recruiters.
            </p>
            <Link to="/editable-template" className="feature-link">
              Start Editing
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <h2 className="stats-title">Our Impact</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3 className="stat-number">10K+</h3>
            <p className="stat-label">Resumes Analyzed</p>
          </div>
          <div className="stat-card">
            <h3 className="stat-number">5K+</h3>
            <p className="stat-label">Users Empowered</p>
          </div>
          <div className="stat-card">
            <h3 className="stat-number">98%</h3>
            <p className="stat-label">Satisfaction Rate</p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="cta-section">
        <h2 className="cta-title">Ready to Elevate Your Career?</h2>
        <p className="cta-text">
          Join thousands of professionals using our AI-powered tools to land their dream jobs.
        </p>
        <Link to="/editable-template" className="cta-button">
          Start Building Your Resume
        </Link>
      </section>
    </div>
  );
}

export default About;

