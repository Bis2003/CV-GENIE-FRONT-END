import React, { useState } from 'react';
import { auth } from '../firebaseConfig';
import { signInWithEmailAndPassword, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { useNavigate, useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/";

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    try {
      // Set persistence to LOCAL before signing in
      await setPersistence(auth, browserLocalPersistence);
      console.log('Persistence set to LOCAL'); // Debug log
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await userCredential.user.getIdToken();
      console.log('Firebase ID Token:', idToken); // Debug log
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
      console.error('Login error:', err);
      if (err.code === 'auth/invalid-email') {
        setError('Invalid email format.');
      } else if (err.code === 'auth/user-not-found') {
        setError('No user found with this email.');
      } else if (err.code === 'auth/wrong-password') {
        setError('Incorrect password.');
      } else if (err.code === 'auth/invalid-credential') {
        setError('Invalid credentials. Please check your email and password.');
      } else {
        setError('Failed to log in: ' + err.message);
      }
    }
  };

  return (
    <div className="page-container">
      <h2 className="page-title">Login</h2>
      {error && <p className="error-message">{error}</p>}
      <form onSubmit={handleLogin}>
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
          <button type="submit" className="btn-primary">Login</button>
        </div>
      </form>
      <p style={{ paddingTop: '20px', paddingBottom: '20px' }}>
        Don't have an account? <Link to="/signup" style={{ color: 'white' }} className="link">Sign Up</Link>
      </p>
    </div>
  );
};

export default Login;