import React, { useState } from 'react';
import { auth } from '../firebaseConfig';
import { createUserWithEmailAndPassword, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { useNavigate, useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    try {
      // Set persistence to LOCAL before signing up
      await setPersistence(auth, browserLocalPersistence);
      console.log('Persistence set to LOCAL'); // Debug log
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const idToken = await userCredential.user.getIdToken();
      console.log('Firebase ID Token (Signup):', idToken); // Debug log
      const response = await fetch('http://127.0.0.1:8000/verify-token', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          Authorization: `Bearer ${idToken}` 
        }
      });
      if (!response.ok) {
        let errorMessage = 'Unknown error';
        try {
          const errorData = await response.json();
          errorMessage = errorData.detail || response.statusText;
        } catch {
          errorMessage = response.statusText || 'Backend error';
        }
        console.error('Fetch error:', errorMessage); // Debug log
        throw new Error(`Backend error: ${errorMessage}`);
      }
      const responseData = await response.json();
      console.log('Backend response:', responseData); // Debug log
      navigate(from, { replace: true });
    } catch (err) {
      console.error('Signup error:', err);
      if (err.code === 'auth/email-already-in-use') {
        setError('This email is already in use.');
      } else if (err.code === 'auth/invalid-email') {
        setError('Invalid email format.');
      } else if (err.code === 'auth/weak-password') {
        setError('Password should be at least 6 characters.');
      } else {
        setError('Failed to sign up: ' + err.message);
      }
    }
  };

  return (
    <div className="page-container">
      <h2 className="page-title">Sign Up</h2>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleSignup}>
        <div className="form-group">
          <label htmlFor="email" className="form-label">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="form-input"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="password" className="form-label">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="form-input"
            required
          />
        </div>
        <div>
          <button type="submit" className="btn-primary">Sign Up</button>
        </div>
      </form>
      <p style={{ paddingTop: '20px', paddingBottom: '20px' }}>
        Already have an account? <Link to="/login" style={{ color: 'white' }} className="link">Log In</Link>
      </p>
    </div>
  );
};

export default Signup;