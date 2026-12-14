import { API_URL } from '../../config';
import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  FaHandHoldingHeart, FaArrowLeft, FaSpinner,
  FaBullhorn, FaMoneyBillWave, FaUsers, FaCalendar,
  FaHistory, FaTimes
} from 'react-icons/fa';

const CampaignsPage = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [donatingId, setDonatingId] = useState(null);
  const [donationAmounts, setDonationAmounts] = useState({});

  // Transaction history modal state
  const [showTransactions, setShowTransactions] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchCampaigns();
  }, [user, navigate]);

  const fetchCampaigns = async () => {
    try {
      const response = await axios.get(API_URL + '/api/campaigns', {
        headers: { Authorization: 'Bearer ' + token }
      });
      setCampaigns(response.data.campaigns);
    } catch (error) {
      toast.error('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  // Fetch transactions for a specific campaign
  const fetchTransactions = async (campaign) => {
    setSelectedCampaign(campaign);
    setShowTransactions(true);
    setTransactionsLoading(true);
    try {
      const response = await axios.get(
        API_URL + '/api/campaigns/' + campaign._id + '/transactions',
        { headers: { Authorization: 'Bearer ' + token } }
      );
      setTransactions(response.data.transactions || []);
    } catch (error) {
      toast.error('Failed to load transactions');
      setTransactions([]);
    } finally {
      setTransactionsLoading(false);
    }
  };

  const handleDonate = async (campaign) => {
  const amount = parseInt(donationAmounts[campaign._id] || 0);
  if (!amount || amount < 10) {
    toast.error('Please enter a valid amount (minimum Rs. 10)');
    return;
  }
  setDonatingId(campaign._id);
  try {
    const response = await axios.post(
      API_URL + '/api/campaigns/' + campaign._id + '/initiate',
      { amount: amount * 100 }, // convert to paisa for Khalti
      { headers: { Authorization: 'Bearer ' + token } }
    );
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

      {/* Transaction History Modal */}
      {showTransactions && selectedCampaign && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-screen overflow-y-auto">

            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Transaction History</h2>
                <p className="text-gray-500 text-sm mt-1">{selectedCampaign.title}</p>
              </div>
              <button
                onClick={() => setShowTransactions(false)}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <FaTimes className="text-2xl" />
              </button>
            </div>

            {/* Campaign Summary */}
            <div className="p-6 bg-purple-50 border-b">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-sm text-gray-500">Total Collected</p>
                  <p className="text-xl font-bold text-purple-700">
                    Rs. {selectedCampaign.collectedAmount.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Target</p>
                  <p className="text-xl font-bold text-gray-900">
                    Rs. {selectedCampaign.targetAmount.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Supporters</p>
                  <p className="text-xl font-bold text-gray-900">
                    {selectedCampaign.supporterCount}
                  </p>
                </div>
              </div>
            </div>

            {/* Transactions List */}
            <div className="p-6">
              {transactionsLoading ? (
                <div className="flex justify-center py-8">
                  <FaSpinner className="animate-spin text-purple-600 text-4xl" />
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-8">
                  <FaMoneyBillWave className="text-gray-300 text-5xl mx-auto mb-3" />
                  <p className="text-gray-500">No transactions yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {transactions.map((tx, index) => (
                    <div
                      key={tx._id || index}
                      className="flex justify-between items-center p-4 bg-gray-50 rounded-xl border border-gray-200"
                    >
                      <div>
                        <p className="font-semibold text-gray-900">
                          {tx.donor?.name || 'Anonymous'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(tx.createdAt).toLocaleDateString('en-GB', {
                            day: 'numeric', month: 'short', year: 'numeric'
                          })}
                        </p>
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">
                          {tx.status || 'Completed'}
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-600">
                          Rs. {tx.amount?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-40">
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

                  {/* Donation Amount Input — only for donors */}
                  {campaign.status === 'Active' && user.role !== 'ngo' && (
  <div className="mb-3">
    <label className="block text-sm font-semibold text-gray-700 mb-1">
      Enter Amount (NPR)
    </label>
    <input
      type="number"
      min="10"
      placeholder="e.g. 500"
      value={donationAmounts[campaign._id] || ''}
      onChange={(e) => setDonationAmounts(prev => ({
        ...prev,
        [campaign._id]: e.target.value
      }))}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
    />
  </div>
)}

                  {/* Donate Button */}
                  {campaign.status === 'Active' && user.role !== 'ngo' && (
                    <button
                      onClick={() => handleDonate(campaign)}
                      disabled={donatingId === campaign._id}
                      className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-bold py-3 rounded-lg transition flex items-center justify-center gap-2 mb-3"
                    >
                      {donatingId === campaign._id ? (
                        <><FaSpinner className="animate-spin" />Processing...</>
                      ) : (
                        <><FaHandHoldingHeart />Donate via Khalti</>
                      )}
                    </button>
                  )}

                  {/* View Transactions Button — visible to all */}
                  <button
                    onClick={() => fetchTransactions(campaign)}
                    className="w-full border border-purple-300 text-purple-600 hover:bg-purple-50 font-semibold py-2.5 rounded-lg transition flex items-center justify-center gap-2 text-sm"
                  >
                    <FaHistory />
                    View Transaction History
                  </button>

                  {campaign.status === 'Fulfilled' && (
                    <div className="w-full bg-green-100 text-green-700 font-bold py-3 rounded-lg text-center mt-3">
                      Campaign Fulfilled!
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