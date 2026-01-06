import axios from 'axios';
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import '../Login/Auth.css';

const Signup = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: signup form, 2: verify OTP
  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    setLoading(true);

    try {
      // Step 1: register user and send OTP
      const result = await axios.post('http://localhost:5000/auth/signup', {
        fullname: formData.fullname,
        email: formData.email,
        password: formData.password
      });

      console.log(result.data);

      // Success toast
      toast.success('Account created! OTP sent to your email.');

      // Go to OTP verification step
      setStep(2);
    } catch (err) {
      console.log(err);
      const errorMessage = err.response?.data?.message || 'Signup failed. Please try again.';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp.trim()) {
      toast.error('Please enter the OTP sent to your email');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/otp/verify-otp', {
        email: formData.email,
        otp,
        context: 'SIGNUP'
      });

      // On success, backend returns token and user
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      toast.success('Email verified and account activated! 🎉');

      setTimeout(() => {

        navigate('/');

      }, 1500);
    } catch (err) {
      console.log(err);
      const errorMessage = err.response?.data?.message || 'OTP verification failed. Please try again.';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Toast Container */}
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#fff',
            color: '#2a2a3e',
            padding: '12px 20px',
            borderRadius: '8px',
            fontSize: '14px',
            boxShadow: '0 4px 12px rgba(154, 109, 206, 0.15)',
          },
          success: {
            iconTheme: {
              primary: '#9a6dce',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />

      <div className="auth-container">
        <div className="auth-overlay"></div>

        <div className="auth-card">
          {/* LOGO */}
          <div className="auth-logo">
            <img
              src="./logo.png"
              alt="Brand Logo"
            />
          </div>

          <h1 className="auth-title">
            {step === 1 ? 'Create Account' : 'Verify OTP'}
          </h1>
          <p className="auth-subtitle">
            {step === 1
              ? 'Join us for an amazing shopping experience'
              : `We have sent an OTP to ${formData.email}. Please enter it to verify your email.`}
          </p>

          {step === 1 && (
            <form onSubmit={handleSubmit}>
              <div className="auth-input-group">
                <label className="auth-label">
                  Full Name
                </label>
                <input
                  type="text"
                  name="fullname"
                  value={formData.fullname}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  className="auth-input"
                />
              </div>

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
                    placeholder="Create a password"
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

              <div className="auth-input-group">
                <label className="auth-label">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    required
                    className="auth-input"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="password-toggle"
                  >
                    {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="auth-button"
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyOtp}>
              <div className="auth-input-group">
                <label className="auth-label">
                  Enter OTP
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="Enter the OTP sent to your email"
                  required
                  className="auth-input"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="auth-button"
              >
                {loading ? 'Verifying...' : 'Verify OTP & Continue'}
              </button>
            </form>
          )}

          <div className="auth-divider">
            <div className="auth-divider-line"></div>
            <span className="auth-divider-text">OR</span>
            <div className="auth-divider-line"></div>
          </div>

          <p className="auth-footer">
            Already have an account?{' '}
            <Link
              to="/login"
              className="auth-link">
              Login
            </Link>
          </p>
        </div>
      </div>
    </>
  );
};

export default Signup;
