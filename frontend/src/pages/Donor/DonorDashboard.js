import { API_URL } from '../../config';
import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { FaSignOutAlt, FaPlus, FaBox, FaClock, FaCheckCircle, FaSpinner, FaHandHoldingHeart, FaHistory, FaBullhorn } from 'react-icons/fa';
import { toast } from 'react-toastify';

const DonorDashboard = () => {
  const { user, logout, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalDonations: 0,
    pending: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || user.role !== 'donor') {
      navigate('/login');
      return;
    }
    fetchStats();
    // eslint-disable-next-line
  }, [user, navigate, token]);

  const fetchStats = async () => {
    try {
      const response = await axios.get(API_URL + '/api/donations/my-donations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const donations = response.data.donations;
      const pending = donations.filter(d => d.status === 'Pending').length;
      const scheduled = donations.filter(d => d.status === 'Scheduled').length;
      const collected = donations.filter(d => d.status === 'Collected').length;
      const delivered = donations.filter(d => d.status === 'Delivered').length;
      setStats({
        totalDonations: donations.length,
        pending: pending + scheduled,
        completed: collected + delivered,
      });
    } catch (error) {
      console.error('Fetch stats error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <FaSpinner className="animate-spin text-purple-600 text-6xl" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/" className="flex items-center">
              <FaHandHoldingHeart className="text-purple-600 text-3xl mr-2" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">ClothConnect</h1>
                <p className="text-xs text-gray-600">Donor Dashboard</p>
              </div>
            </Link>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-600">Donor Account</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-semibold"
              >
                <FaSignOutAlt className="mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-8 mb-8 text-white shadow-xl">
          <h2 className="text-3xl font-bold mb-2">Welcome back, {user.name}! 👋</h2>
          <p className="text-white/90 text-lg">
            Thank you for being part of ClothConnect. Your generosity is making a real difference!
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaBox className="text-purple-600 text-3xl" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{stats.totalDonations}</span>
            </div>
            <h3 className="text-gray-600 font-semibold">Total Donations</h3>
            <p className="text-sm text-gray-500 mt-1">All time donations</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <FaClock className="text-yellow-600 text-3xl" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{stats.pending}</span>
            </div>
            <h3 className="text-gray-600 font-semibold">Pending</h3>
            <p className="text-sm text-gray-500 mt-1">Awaiting pickup</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaCheckCircle className="text-green-600 text-3xl" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{stats.completed}</span>
            </div>
            <h3 className="text-gray-600 font-semibold">Completed</h3>
            <p className="text-sm text-gray-500 mt-1">Successfully delivered</p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">Quick Actions</h3>
          <div className="grid md:grid-cols-3 gap-6">

            {/* Post Donation */}
            <Link
              to="/donor/post-donation"
              className="group bg-white rounded-xl shadow-md p-8 border-2 border-gray-200 hover:border-purple-500 hover:shadow-xl transition"
            >
              <div className="flex items-start">
                <div className="p-4 bg-purple-100 rounded-lg group-hover:bg-purple-600 transition">
                  <FaPlus className="text-purple-600 group-hover:text-white text-3xl transition" />
                </div>
                <div className="ml-6">
                  <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition">
                    Post New Donation
                  </h4>
                  <p className="text-gray-600">
                    Upload photos and details of clothes you want to donate.
                  </p>
                </div>
              </div>
            </Link>

            {/* My Donations */}
            <Link
              to="/donor/my-donations"
              className="group bg-white rounded-xl shadow-md p-8 border-2 border-gray-200 hover:border-blue-500 hover:shadow-xl transition"
            >
              <div className="flex items-start">
                <div className="p-4 bg-blue-100 rounded-lg group-hover:bg-blue-600 transition">
                  <FaHistory className="text-blue-600 group-hover:text-white text-3xl transition" />
                </div>
                <div className="ml-6">
                  <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition">
                    My Donations
                  </h4>
                  <p className="text-gray-600">
                    View and track all your donation history and status.
                  </p>
                </div>
              </div>
            </Link>

            {/* ── NEW: Campaigns ── */}
            <Link
              to="/campaigns"
              className="group bg-white rounded-xl shadow-md p-8 border-2 border-gray-200 hover:border-pink-500 hover:shadow-xl transition"
            >
              <div className="flex items-start">
                <div className="p-4 bg-pink-100 rounded-lg group-hover:bg-pink-600 transition">
                  <FaBullhorn className="text-pink-600 group-hover:text-white text-3xl transition" />
                </div>
                <div className="ml-6">
                  <h4 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-pink-600 transition">
                    Fundraising Campaigns
                  </h4>
                  <p className="text-gray-600">
                    Support NGO campaigns with monetary donations via Khalti.
                  </p>
                </div>
              </div>
            </Link>

          </div>
        </div>

        {/* Impact Section */}
        <div className="bg-white rounded-xl shadow-md p-8 border border-gray-200">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">Your Impact</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-purple-50 rounded-lg">
              <div className="text-4xl font-bold text-purple-600 mb-2">{stats.totalDonations}</div>
              <p className="text-gray-600 font-semibold">Donations Made</p>
            </div>
            <div className="text-center p-6 bg-green-50 rounded-lg">
              <div className="text-4xl font-bold text-green-600 mb-2">{stats.completed}</div>
              <p className="text-gray-600 font-semibold">Families Helped</p>
            </div>
            <div className="text-center p-6 bg-blue-50 rounded-lg">
              <div className="text-4xl font-bold text-blue-600 mb-2">{stats.completed * 2}</div>
              <p className="text-gray-600 font-semibold">Items Donated</p>
            </div>
          </div>
          <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
            <p className="text-center text-gray-700">
              <strong className="text-purple-600">Thank you!</strong> Your donations have made a real difference in {stats.completed} families' lives.
              Keep spreading warmth and happiness! 💜
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default DonorDashboard;