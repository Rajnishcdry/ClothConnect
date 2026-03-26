import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  FaHandHoldingHeart, FaArrowLeft, FaSpinner,
  FaBullhorn, FaMoneyBillWave, FaUsers, FaCalendar
} from 'react-icons/fa';

const CampaignsPage = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [donatingId, setDonatingId] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchCampaigns();
  }, [user, navigate]);

  const fetchCampaigns = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/campaigns', {
        headers: { Authorization: 'Bearer ' + token }
      });
      setCampaigns(response.data.campaigns);
    } catch (error) {
      toast.error('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  const handleDonate = async (campaign) => {
    setDonatingId(campaign._id);
    try {
      const response = await axios.post(
        'http://localhost:5000/api/campaigns/' + campaign._id + '/initiate',
        { amount: 1000 },
        { headers: { Authorization: 'Bearer ' + token } }
      );
      // Redirect to Khalti payment page
      window.location.href = response.data.payment_url;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to initiate payment');
      setDonatingId(null);
    }
  };

  const getProgressPercent = (collected, target) => {
    const percent = (collected / target) * 100;
    return Math.min(percent, 100).toFixed(0);
  };

  const getDaysLeft = (endDate) => {
    const end = new Date(endDate);
    const today = new Date();
    const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link
              to={
                user.role === 'donor' ? '/donor/dashboard' :
                user.role === 'ngo' ? '/ngo/dashboard' :
                user.role === 'volunteer' ? '/volunteer/dashboard' :
                '/'
              }
              className="flex items-center text-gray-700 hover:text-purple-600 transition"
            >
              <FaArrowLeft className="mr-2" />
              <span className="font-semibold">Back to Dashboard</span>
            </Link>
            <div className="flex items-center">
              <FaHandHoldingHeart className="text-purple-600 text-2xl mr-2" />
              <span className="font-bold text-gray-900">ClothConnect</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 mb-8 text-white shadow-xl">
          <h1 className="text-3xl font-bold mb-2">Fundraising Campaigns</h1>
          <p className="text-white/90 text-lg">
            Support NGOs in their mission to help communities in need across Nepal
          </p>
        </div>

        {/* Campaigns Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <FaSpinner className="animate-spin text-purple-600 text-6xl" />
          </div>
        ) : campaigns.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-gray-200">
            <FaBullhorn className="text-gray-300 text-6xl mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-700 mb-2">No Active Campaigns</h3>
            <p className="text-gray-500">NGOs will post fundraising campaigns here soon.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {campaigns.map((campaign) => (
              <div key={campaign._id} className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition">

                {/* Campaign Header */}
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6">
                  <h3 className="text-xl font-bold text-white mb-1">{campaign.title}</h3>
                  <p className="text-white/80 text-sm">
                    by {campaign.createdBy?.organizationName || campaign.createdBy?.name}
                  </p>
                </div>

                <div className="p-6">

                  {/* Description */}
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {campaign.description}
                  </p>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-semibold text-gray-900">
                        Rs. {campaign.collectedAmount.toLocaleString()}
                      </span>
                      <span className="text-gray-500">
                        of Rs. {campaign.targetAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
                        style={{ width: getProgressPercent(campaign.collectedAmount, campaign.targetAmount) + '%' }}
                      />
                    </div>
                    <p className="text-right text-xs text-gray-500 mt-1">
                      {getProgressPercent(campaign.collectedAmount, campaign.targetAmount)}% funded
                    </p>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                    <div className="bg-gray-50 rounded-lg p-2">
                      <FaUsers className="text-purple-500 mx-auto mb-1" />
                      <p className="text-xs text-gray-500">Supporters</p>
                      <p className="font-bold text-gray-900 text-sm">{campaign.supporterCount}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <FaCalendar className="text-blue-500 mx-auto mb-1" />
                      <p className="text-xs text-gray-500">Days Left</p>
                      <p className="font-bold text-gray-900 text-sm">{getDaysLeft(campaign.endDate)}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <FaMoneyBillWave className="text-green-500 mx-auto mb-1" />
                      <p className="text-xs text-gray-500">Target</p>
                      <p className="font-bold text-gray-900 text-sm">
                        Rs. {(campaign.targetAmount / 1000).toFixed(0)}K
                      </p>
                    </div>
                  </div>

                  {/* Donate Button */}
                  {campaign.status === 'Active' && user.role !== 'ngo' && (
                    <button
                      onClick={() => handleDonate(campaign)}
                      disabled={donatingId === campaign._id}
                      className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2"
                    >
                      {donatingId === campaign._id ? (
                        <><FaSpinner className="animate-spin" />Processing...</>
                      ) : (
                        <><FaHandHoldingHeart />Donate via Khalti</>
                      )}
                    </button>
                  )}

                  {campaign.status === 'Fulfilled' && (
                    <div className="w-full bg-green-100 text-green-700 font-bold py-3 rounded-lg text-center">
                      🎉 Campaign Fulfilled!
                    </div>
                  )}

                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default CampaignsPage;