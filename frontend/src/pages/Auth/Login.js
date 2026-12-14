import { API_URL } from '../../config';
import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { FaHandHoldingHeart, FaEnvelope, FaLock, FaSpinner } from 'react-icons/fa';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);

  const { email, password } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(API_URL + '/api/auth/login', formData);
      
      // Save to context and localStorage
      login(res.data.token, res.data.user);
      
      toast.success('Login successful!');

      // Force redirect based on role
      setTimeout(() => {
        if (res.data.user.role === 'donor') {
          window.location.href = '/donor/dashboard';
        } else if (res.data.user.role === 'ngo') {
          window.location.href = '/ngo/dashboard';
        } else if (res.data.user.role === 'volunteer') {
          window.location.href = '/volunteer/dashboard';
        } else if (res.data.user.role === 'admin') {
          window.location.href = '/admin/dashboard';
        }
      }, 500);

    } catch (error) {
      console.error('Login error:', error);
      toast.error(error.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link to="/" className="flex items-center">
            <FaHandHoldingHeart className="text-purple-600 text-3xl mr-2" />
            <div>
              <h1 className="text-xl font-bold text-gray-900">ClothConnect</h1>
              <p className="text-xs text-gray-600">Connecting Hearts Through Clothes</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full">
          
          {/* Title */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back</h2>
            <p className="text-gray-600">Login to continue making a difference</p>
          </div>

          {/* Login Card */}
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Email */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-4 text-gray-400" />
                  <input
                    type="email"
                    name="email"
                    value={email}
                    onChange={handleChange}
                    placeholder="your.email@example.com"
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <FaLock className="absolute left-4 top-4 text-gray-400" />
                  <input
                    type="password"
                    name="password"
                    value={password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 text-white font-bold py-4 rounded-lg hover:bg-purple-700 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    Logging in...
                  </>
                ) : (
                  'Login'
                )}
              </button>

            </form>

</div>
            {/* Forgot Password Link */}
<div className="mt-4 text-center">
  <Link
    to="/forgot-password"
    className="text-sm text-purple-600 hover:text-purple-700 transition font-medium"
  >
    Forgot your password?
  </Link>
</div>

{/* Register Link */}
<div className="mt-4 text-center">
  <p className="text-gray-600">
    Don't have an account?{' '}
    <Link to="/register" className="text-purple-600 font-semibold hover:text-purple-700 transition">
      Create one now
    </Link>
  </p>
</div>

          {/* Back to Home */}
          <div className="text-center mt-6">
            <Link to="/" className="text-gray-600 hover:text-gray-900 transition text-sm">
              ← Back to Home
            </Link>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Login;