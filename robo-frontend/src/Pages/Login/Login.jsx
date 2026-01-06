import axios from 'axios';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await axios.post('http://localhost:5000/auth/login', {
        email: formData.email,
        password: formData.password
      });

      console.log(result.data);

      // Store token based on rememberMe
      if (formData.rememberMe) {
        localStorage.setItem('token', result.data.token);
        localStorage.setItem('user', JSON.stringify(result.data.user));
      } else {
        sessionStorage.setItem('token', result.data.token);
        sessionStorage.setItem('user', JSON.stringify(result.data.user));
      }

      // Redirect to about landing page after successful login
      navigate('/');

    } catch (err) {
      console.log(err);
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-overlay"></div>

      <div className="auth-card">
        <div className="auth-logo">
          <img
            src="./logo.png"
            alt="Brand Logo"
          />
        </div>

        <h1 className="auth-title">
          Welcome Back
        </h1>
        <p className="auth-subtitle">
          Sign in to continue shopping
        </p>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="auth-input-group">
            <label className="auth-label">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="auth-input"
            />
          </div>

          <div className="auth-input-group">
            <label className="auth-label">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className="auth-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="password-toggle"
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
          </div>

          <div className="form-options">
            <label className="checkbox-container">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
                className="checkbox-input"
              />
              <span className="text-sm text-[var(--color-text-secondary)]">Remember me</span>
            </label>
            <Link
              to="/forgot-password"
              className="text-sm text-[var(--color-primary)] hover:text-[var(--color-primary-lighter)] transition-colors font-medium"
            >
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="auth-button"
          >
            {loading ? 'Logging In...' : 'Login'}
          </button>
        </form>

        <div className="auth-divider">
          <div className="auth-divider-line"></div>
          <span className="auth-divider-text">OR</span>
          <div className="auth-divider-line"></div>
        </div>

        <p className="auth-footer">
          Don't have an account?{' '}
          <Link
            to="/signup"
            className="auth-link"
          >
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
