import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  FaSignOutAlt, FaBox, FaTruck, FaCheckCircle, FaSpinner,
  FaEye, FaHandHoldingHeart, FaMapMarkerAlt, FaTasks,
  FaPlus, FaTrash, FaCalendar, FaUser, FaBullhorn,
  FaMoneyBillWave, FaUsers, FaGift
} from 'react-icons/fa';

const NGODashboard = () => {
  const { user, logout, token } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [stats, setStats] = useState({
    availableDonations: 0,
    scheduled: 0,
    collected: 0,
    delivered: 0,
  });
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Task states
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    taskType: '',
    location: '',
    taskDate: '',
  });
  const [creatingTask, setCreatingTask] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState(null);

  // Campaign states
  const [campaigns, setCampaigns] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(true);
  const [showCreateCampaign, setShowCreateCampaign] = useState(false);
  const [campaignForm, setCampaignForm] = useState({
    title: '',
    description: '',
    targetAmount: '',
    endDate: '',
  });
  const [creatingCampaign, setCreatingCampaign] = useState(false);

  // Main tabs: 'donations' | 'tasks' | 'campaigns'
  const [activeTab, setActiveTab] = useState('donations');

  // Donation sub-tabs: 'available' | 'scheduled' | 'collected' | 'delivered'
  const [donationTab, setDonationTab] = useState('available');

  useEffect(() => {
    if (!user || user.role !== 'ngo') {
      navigate('/login');
      return;
    }
    fetchData();
    fetchTasks();
    fetchCampaigns();
  }, [user, navigate, token]);

  const fetchData = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/donations/available/all', {
        headers: { Authorization: 'Bearer ' + token }
      });
      const allDonations = response.data.donations;
      setDonations(allDonations);
      setStats({
        availableDonations: allDonations.filter(d => d.status === 'Pending').length,
        scheduled: allDonations.filter(d => d.status === 'Scheduled').length,
        collected: allDonations.filter(d => d.status === 'Collected').length,
        delivered: allDonations.filter(d => d.status === 'Delivered').length,
      });
    } catch (error) {
      toast.error('Failed to load donations');
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/tasks/ngo-tasks', {
        headers: { Authorization: 'Bearer ' + token }
      });
      setTasks(response.data.tasks);
    } catch (error) {
      console.error('Failed to load tasks');
    } finally {
      setTasksLoading(false);
    }
  };

  const fetchCampaigns = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/campaigns/ngo', {
        headers: { Authorization: 'Bearer ' + token }
      });
      setCampaigns(response.data.campaigns);
    } catch (error) {
      console.error('Failed to load campaigns');
    } finally {
      setCampaignsLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setCreatingTask(true);
    try {
      await axios.post('http://localhost:5000/api/tasks', taskForm, {
        headers: { Authorization: 'Bearer ' + token }
      });
      toast.success('Task created successfully!');
      setShowCreateTask(false);
      setTaskForm({ title: '', description: '', taskType: '', location: '', taskDate: '' });
      fetchTasks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create task');
    } finally {
      setCreatingTask(false);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    setDeletingTaskId(taskId);
    try {
      await axios.delete('http://localhost:5000/api/tasks/' + taskId, {
        headers: { Authorization: 'Bearer ' + token }
      });
      toast.success('Task deleted successfully!');
      fetchTasks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete task');
    } finally {
      setDeletingTaskId(null);
    }
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    setCreatingCampaign(true);
    try {
      await axios.post('http://localhost:5000/api/campaigns', campaignForm, {
        headers: { Authorization: 'Bearer ' + token }
      });
      toast.success('Campaign created successfully!');
      setShowCreateCampaign(false);
      setCampaignForm({ title: '', description: '', targetAmount: '', endDate: '' });
      fetchCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create campaign');
    } finally {
      setCreatingCampaign(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getTaskStatusColor = (status) => {
    if (status === 'Open') return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    if (status === 'Accepted') return 'bg-blue-100 text-blue-800 border-blue-300';
    if (status === 'Completed') return 'bg-green-100 text-green-800 border-green-300';
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getProgressPercent = (collected, target) => {
    const percent = (collected / target) * 100;
    return Math.min(percent, 100).toFixed(0);
  };

  // Split donations into 4 groups
  const pendingDonations   = donations.filter(d => d.status === 'Pending');
  const scheduledDonations = donations.filter(d => d.status === 'Scheduled');
  const collectedDonations = donations.filter(d => d.status === 'Collected');
  const deliveredDonations = donations.filter(d => d.status === 'Delivered');

  // Donation sub-tab button style helper
  const donationTabStyle = (name) =>
    'px-5 py-2.5 font-semibold text-sm rounded-lg transition border-2 whitespace-nowrap ' +
    (donationTab === name
      ? 'bg-purple-600 text-white border-purple-600'
      : 'bg-white text-gray-600 border-gray-200 hover:border-purple-400 hover:text-purple-600');

  if (!user) return null;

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
                <p className="text-xs text-gray-600">NGO Dashboard</p>
              </div>
            </Link>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <p className="text-sm font-semibold text-gray-900">{user.organizationName}</p>
                <p className="text-xs text-gray-600">NGO Account</p>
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

        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-green-600 to-teal-600 rounded-2xl p-8 mb-8 text-white shadow-xl">
          <h2 className="text-3xl font-bold mb-2">Welcome, {user.organizationName}!</h2>
          <p className="text-white/90 text-lg">
            Manage donations, schedule pickups, assign tasks and create fundraising campaigns
          </p>
        </div>

        {/* Stats Cards - now shows 4 stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div
            onClick={() => { setActiveTab('donations'); setDonationTab('available'); }}
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 cursor-pointer hover:border-purple-400 hover:shadow-lg transition"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaBox className="text-purple-600 text-2xl" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{stats.availableDonations}</span>
            </div>
            <h3 className="text-gray-600 font-semibold">Available</h3>
            <p className="text-sm text-gray-500 mt-1">Ready for pickup</p>
          </div>

          <div
            onClick={() => { setActiveTab('donations'); setDonationTab('scheduled'); }}
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 cursor-pointer hover:border-blue-400 hover:shadow-lg transition"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaTruck className="text-blue-600 text-2xl" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{stats.scheduled}</span>
            </div>
            <h3 className="text-gray-600 font-semibold">Scheduled</h3>
            <p className="text-sm text-gray-500 mt-1">Pickup scheduled</p>
          </div>

          <div
            onClick={() => { setActiveTab('donations'); setDonationTab('collected'); }}
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 cursor-pointer hover:border-purple-400 hover:shadow-lg transition"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <FaCheckCircle className="text-purple-600 text-2xl" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{stats.collected}</span>
            </div>
            <h3 className="text-gray-600 font-semibold">Collected</h3>
            <p className="text-sm text-gray-500 mt-1">Awaiting delivery</p>
          </div>

          <div
            onClick={() => { setActiveTab('donations'); setDonationTab('delivered'); }}
            className="bg-white rounded-xl shadow-md p-6 border border-gray-200 cursor-pointer hover:border-green-400 hover:shadow-lg transition"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaGift className="text-green-600 text-2xl" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{stats.delivered}</span>
            </div>
            <h3 className="text-gray-600 font-semibold">Delivered</h3>
            <p className="text-sm text-gray-500 mt-1">Successfully delivered</p>
          </div>
        </div>

        {/* Main Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
          <button
            onClick={() => setActiveTab('donations')}
            className={
              'px-6 py-3 font-semibold text-sm rounded-t-lg transition border-b-2 whitespace-nowrap ' +
              (activeTab === 'donations'
                ? 'border-purple-600 text-purple-600 bg-purple-50'
                : 'border-transparent text-gray-500 hover:text-gray-700')
            }
          >
            Donations
          </button>
          <button
            onClick={() => setActiveTab('tasks')}
            className={
              'px-6 py-3 font-semibold text-sm rounded-t-lg transition border-b-2 flex items-center gap-2 whitespace-nowrap ' +
              (activeTab === 'tasks'
                ? 'border-purple-600 text-purple-600 bg-purple-50'
                : 'border-transparent text-gray-500 hover:text-gray-700')
            }
          >
            <FaTasks />
            Volunteer Tasks ({tasks.length})
          </button>
          <button
            onClick={() => setActiveTab('campaigns')}
            className={
              'px-6 py-3 font-semibold text-sm rounded-t-lg transition border-b-2 flex items-center gap-2 whitespace-nowrap ' +
              (activeTab === 'campaigns'
                ? 'border-pink-600 text-pink-600 bg-pink-50'
                : 'border-transparent text-gray-500 hover:text-gray-700')
            }
          >
            <FaBullhorn />
            Campaigns ({campaigns.length})
          </button>
        </div>

        {/* ── DONATIONS TAB ── */}
        {activeTab === 'donations' && (
          <div>
            {/* Donation Sub-Tab Buttons */}
            <div className="flex flex-wrap gap-3 mb-6">
              <button
                onClick={() => setDonationTab('available')}
                className={donationTabStyle('available')}
              >
                <FaBox className="inline mr-2" />
                Available ({pendingDonations.length})
              </button>
              <button
                onClick={() => setDonationTab('scheduled')}
                className={donationTabStyle('scheduled')}
              >
                <FaTruck className="inline mr-2" />
                Scheduled ({scheduledDonations.length})
              </button>
              <button
                onClick={() => setDonationTab('collected')}
                className={donationTabStyle('collected')}
              >
                <FaCheckCircle className="inline mr-2" />
                Collected ({collectedDonations.length})
              </button>
              <button
                onClick={() => setDonationTab('delivered')}
                className={donationTabStyle('delivered')}
              >
                <FaGift className="inline mr-2" />
                Delivered ({deliveredDonations.length})
              </button>
            </div>

            {loading ? (
              <div className="flex justify-center py-20">
                <FaSpinner className="animate-spin text-purple-600 text-6xl" />
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">

                {/* ── AVAILABLE tab ── */}
                {donationTab === 'available' && (
                  <>
                    <h3 className="text-2xl font-bold text-gray-900 mb-6">Available Donations</h3>
                    {pendingDonations.length === 0 ? (
                      <div className="text-center py-16">
                        <FaBox className="text-gray-300 text-6xl mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">No available donations at the moment</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {pendingDonations.map((donation) => (
                          <div key={donation._id} className="border border-gray-200 rounded-xl p-5 hover:border-purple-400 hover:shadow-md transition">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <h4 className="text-xl font-bold text-gray-900 mb-1">{donation.title}</h4>
                                <p className="text-gray-500 text-sm mb-3">{donation.description}</p>
                                <div className="grid grid-cols-4 gap-3 mb-3">
                                  <div>
                                    <p className="text-xs text-gray-400">Category</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.category}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-400">Condition</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.condition}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-400">Quantity</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.quantity} items</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-400">City</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.city}</p>
                                  </div>
                                </div>
                                <div className="flex items-center text-gray-600 text-sm mb-1">
                                  <FaMapMarkerAlt className="mr-2 text-purple-500 flex-shrink-0" />
                                  <span>{donation.pickupAddress}</span>
                                </div>
                                <p className="text-gray-500 text-sm ml-5">
                                  Donor: {donation.donor?.name} ({donation.donor?.phone})
                                </p>
                              </div>
                              <Link
                                to={'/ngo/donation/' + donation._id}
                                className="ml-4 flex items-center px-5 py-2.5 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition text-sm flex-shrink-0"
                              >
                                <FaEye className="mr-2" />
                                View Details
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* ── SCHEDULED tab ── */}
                {donationTab === 'scheduled' && (
                  <>
                    <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <FaTruck className="text-blue-600" />
                      Scheduled Pickups
                    </h3>
                    {scheduledDonations.length === 0 ? (
                      <div className="text-center py-16">
                        <FaTruck className="text-gray-300 text-6xl mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">No scheduled pickups at the moment</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {scheduledDonations.map((donation) => (
                          <div key={donation._id} className="border-2 border-blue-200 bg-blue-50 rounded-xl p-5 hover:shadow-md transition">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="text-xl font-bold text-gray-900">{donation.title}</h4>
                                  <span className="px-3 py-1 bg-blue-100 text-blue-800 border border-blue-300 rounded-full text-xs font-bold">Scheduled</span>
                                </div>
                                <div className="grid grid-cols-4 gap-3 mb-3">
                                  <div>
                                    <p className="text-xs text-gray-400">Category</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.category}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-400">Quantity</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.quantity} items</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-400">City</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.city}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-400">Pickup Date</p>
                                    <p className="font-semibold text-blue-700 text-sm">
                                      {donation.scheduledPickupDate
                                        ? new Date(donation.scheduledPickupDate).toLocaleDateString()
                                        : 'Not set'}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center text-gray-600 text-sm">
                                  <FaMapMarkerAlt className="mr-2 text-blue-500 flex-shrink-0" />
                                  <span>{donation.pickupAddress}</span>
                                </div>
                              </div>
                              <Link
                                to={'/ngo/donation/' + donation._id}
                                className="ml-4 flex items-center px-5 py-2.5 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition text-sm flex-shrink-0"
                              >
                                <FaCheckCircle className="mr-2" />
                                Mark Collected
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* ── COLLECTED tab ── */}
                {donationTab === 'collected' && (
                  <>
                    <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <FaCheckCircle className="text-purple-600" />
                      Collected — Awaiting Delivery
                    </h3>
                    {collectedDonations.length === 0 ? (
                      <div className="text-center py-16">
                        <FaCheckCircle className="text-gray-300 text-6xl mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">No collected donations awaiting delivery</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {collectedDonations.map((donation) => (
                          <div key={donation._id} className="border-2 border-purple-200 bg-purple-50 rounded-xl p-5 hover:shadow-md transition">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="text-xl font-bold text-gray-900">{donation.title}</h4>
                                  <span className="px-3 py-1 bg-purple-100 text-purple-800 border border-purple-300 rounded-full text-xs font-bold">Collected</span>
                                </div>
                                <div className="grid grid-cols-3 gap-3 mb-3">
                                  <div>
                                    <p className="text-xs text-gray-400">Category</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.category}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-400">Quantity</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.quantity} items</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-400">City</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.city}</p>
                                  </div>
                                </div>
                                <div className="flex items-center text-gray-600 text-sm">
                                  <FaMapMarkerAlt className="mr-2 text-purple-500 flex-shrink-0" />
                                  <span>{donation.pickupAddress}</span>
                                </div>
                              </div>
                              <Link
                                to={'/ngo/donation/' + donation._id}
                                className="ml-4 flex items-center px-5 py-2.5 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition text-sm flex-shrink-0"
                              >
                                <FaGift className="mr-2" />
                                Mark Delivered
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* ── DELIVERED tab ── */}
                {donationTab === 'delivered' && (
                  <>
                    <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                      <FaGift className="text-green-600" />
                      Delivered Donations
                    </h3>
                    {deliveredDonations.length === 0 ? (
                      <div className="text-center py-16">
                        <FaGift className="text-gray-300 text-6xl mx-auto mb-4" />
                        <p className="text-gray-500 text-lg">No delivered donations yet</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {deliveredDonations.map((donation) => (
                          <div key={donation._id} className="border-2 border-green-200 bg-green-50 rounded-xl p-5">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                  <h4 className="text-xl font-bold text-gray-900">{donation.title}</h4>
                                  <span className="px-3 py-1 bg-green-100 text-green-800 border border-green-300 rounded-full text-xs font-bold">Delivered</span>
                                </div>
                                <div className="grid grid-cols-3 gap-3 mb-3">
                                  <div>
                                    <p className="text-xs text-gray-400">Category</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.category}</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-400">Quantity</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.quantity} items</p>
                                  </div>
                                  <div>
                                    <p className="text-xs text-gray-400">City</p>
                                    <p className="font-semibold text-gray-800 text-sm">{donation.city}</p>
                                  </div>
                                </div>
                                <div className="flex items-center text-gray-600 text-sm">
                                  <FaMapMarkerAlt className="mr-2 text-green-500 flex-shrink-0" />
                                  <span>{donation.pickupAddress}</span>
                                </div>
                              </div>
                              <div className="ml-4 flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-bold flex-shrink-0">
                                <FaCheckCircle />
                                Completed
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}

              </div>
            )}
          </div>
        )}

        {/* ── TASKS TAB ── */}
        {activeTab === 'tasks' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-900">Volunteer Tasks</h3>
              <button
                onClick={() => setShowCreateTask(!showCreateTask)}
                className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition shadow-md"
              >
                <FaPlus />
                {showCreateTask ? 'Cancel' : 'Create New Task'}
              </button>
            </div>

            {showCreateTask && (
              <div className="bg-white rounded-xl shadow-md p-6 border border-purple-200">
                <h4 className="text-xl font-bold text-gray-900 mb-4">New Volunteer Task</h4>
                <form onSubmit={handleCreateTask} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Task Title *</label>
                    <input
                      type="text"
                      value={taskForm.title}
                      onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                      placeholder="e.g. Help sort donated clothes at Baneshwor"
                      required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Description *</label>
                    <textarea
                      value={taskForm.description}
                      onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                      placeholder="Describe what the volunteer needs to do..."
                      required
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Task Type *</label>
                      <select
                        value={taskForm.taskType}
                        onChange={(e) => setTaskForm({ ...taskForm, taskType: e.target.value })}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">Select type...</option>
                        <option value="Collection">Collection</option>
                        <option value="Distribution">Distribution</option>
                        <option value="Sorting">Sorting</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Task Date *</label>
                      <input
                        type="date"
                        value={taskForm.taskDate}
                        onChange={(e) => setTaskForm({ ...taskForm, taskDate: e.target.value })}
                        min={new Date().toISOString().split('T')[0]}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Location *</label>
                    <input
                      type="text"
                      value={taskForm.location}
                      onChange={(e) => setTaskForm({ ...taskForm, location: e.target.value })}
                      placeholder="e.g. Baneshwor, Kathmandu"
                      required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateTask(false)}
                      className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={creatingTask}
                      className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
                    >
                      {creatingTask ? (
                        <><FaSpinner className="animate-spin" />Creating...</>
                      ) : (
                        <><FaPlus />Create Task</>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {tasksLoading ? (
              <div className="flex justify-center py-12">
                <FaSpinner className="animate-spin text-purple-600 text-5xl" />
              </div>
            ) : tasks.length === 0 ? (
              <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-200">
                <FaTasks className="text-gray-400 text-6xl mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-700 mb-2">No Tasks Created Yet</h3>
                <p className="text-gray-500">Create a task so volunteers can help you.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {tasks.map((task) => (
                  <div key={task._id} className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <h4 className="text-xl font-bold text-gray-900">{task.title}</h4>
                          <span className={'px-3 py-1 rounded-full text-xs font-bold border ' + getTaskStatusColor(task.status)}>
                            {task.status}
                          </span>
                          <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-semibold">
                            {task.taskType}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-3">{task.description}</p>
                        <div className="grid md:grid-cols-3 gap-3 text-sm">
                          <div className="flex items-center gap-1 text-gray-600">
                            <FaMapMarkerAlt className="text-purple-500" />
                            <span>{task.location}</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-600">
                            <FaCalendar className="text-blue-500" />
                            <span>{new Date(task.taskDate).toLocaleDateString()}</span>
                          </div>
                          {task.acceptedBy && (
                            <div className="flex items-center gap-1 text-gray-600">
                              <FaUser className="text-green-500" />
                              <span>Accepted by: {task.acceptedBy.name}</span>
                            </div>
                          )}
                          {task.status === 'Completed' && task.completedAt && (
                            <div className="flex items-center gap-1 text-green-600 font-semibold">
                              <FaCheckCircle />
                              <span>Completed on {new Date(task.completedAt).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>
                      </div>
                      {task.status === 'Open' && (
                        <button
                          onClick={() => handleDeleteTask(task._id)}
                          disabled={deletingTaskId === task._id}
                          className="ml-4 p-2.5 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg transition disabled:opacity-50"
                        >
                          {deletingTaskId === task._id ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── CAMPAIGNS TAB ── */}
        {activeTab === 'campaigns' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-900">Fundraising Campaigns</h3>
              <button
                onClick={() => setShowCreateCampaign(!showCreateCampaign)}
                className="flex items-center gap-2 px-6 py-3 bg-pink-600 text-white font-bold rounded-lg hover:bg-pink-700 transition shadow-md"
              >
                <FaPlus />
                {showCreateCampaign ? 'Cancel' : 'Create Campaign'}
              </button>
            </div>

            {showCreateCampaign && (
              <div className="bg-white rounded-xl shadow-md p-6 border border-pink-200">
                <h4 className="text-xl font-bold text-gray-900 mb-4">New Fundraising Campaign</h4>
                <form onSubmit={handleCreateCampaign} className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Campaign Title *</label>
                    <input
                      type="text"
                      value={campaignForm.title}
                      onChange={(e) => setCampaignForm({ ...campaignForm, title: e.target.value })}
                      placeholder="e.g. Winter Clothes Drive for Humla"
                      required
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Description *</label>
                    <textarea
                      value={campaignForm.description}
                      onChange={(e) => setCampaignForm({ ...campaignForm, description: e.target.value })}
                      placeholder="Describe the purpose of this campaign..."
                      required
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Target Amount (NPR) *</label>
                      <input
                        type="number"
                        value={campaignForm.targetAmount}
                        onChange={(e) => setCampaignForm({ ...campaignForm, targetAmount: e.target.value })}
                        placeholder="e.g. 50000"
                        min="100"
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">End Date *</label>
                      <input
                        type="date"
                        value={campaignForm.endDate}
                        onChange={(e) => setCampaignForm({ ...campaignForm, endDate: e.target.value })}
                        min={new Date().toISOString().split('T')[0]}
                        required
                        className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowCreateCampaign(false)}
                      className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={creatingCampaign}
                      className="flex-1 bg-pink-600 hover:bg-pink-700 disabled:bg-pink-400 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
                    >
                      {creatingCampaign ? (
                        <><FaSpinner className="animate-spin" />Creating...</>
                      ) : (
                        <><FaPlus />Create Campaign</>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {campaignsLoading ? (
              <div className="flex justify-center py-12">
                <FaSpinner className="animate-spin text-pink-600 text-5xl" />
              </div>
            ) : campaigns.length === 0 ? (
              <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-200">
                <FaBullhorn className="text-gray-400 text-6xl mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-700 mb-2">No Campaigns Yet</h3>
                <p className="text-gray-500">Create a fundraising campaign to collect monetary donations.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {campaigns.map((campaign) => (
                  <div key={campaign._id} className="bg-white rounded-xl shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition">
                    <div className="bg-gradient-to-r from-pink-500 to-purple-500 p-5">
                      <h4 className="text-xl font-bold text-white mb-1">{campaign.title}</h4>
                      <span className={'px-2 py-1 rounded-full text-xs font-bold ' +
                        (campaign.status === 'Active' ? 'bg-green-400 text-white' :
                        campaign.status === 'Fulfilled' ? 'bg-blue-400 text-white' :
                        'bg-gray-400 text-white')
                      }>
                        {campaign.status}
                      </span>
                    </div>
                    <div className="p-5">
                      <p className="text-gray-600 text-sm mb-4">{campaign.description}</p>
                      <div className="mb-4">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-semibold text-gray-900">Rs. {campaign.collectedAmount.toLocaleString()}</span>
                          <span className="text-gray-500">of Rs. {campaign.targetAmount.toLocaleString()}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className="bg-gradient-to-r from-pink-500 to-purple-500 h-3 rounded-full"
                            style={{ width: getProgressPercent(campaign.collectedAmount, campaign.targetAmount) + '%' }}
                          />
                        </div>
                        <p className="text-right text-xs text-gray-500 mt-1">
                          {getProgressPercent(campaign.collectedAmount, campaign.targetAmount)}% funded
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-center text-sm">
                        <div className="bg-gray-50 rounded-lg p-2">
                          <FaUsers className="text-purple-500 mx-auto mb-1" />
                          <p className="text-xs text-gray-500">Supporters</p>
                          <p className="font-bold text-gray-900">{campaign.supporterCount}</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-2">
                          <FaCalendar className="text-blue-500 mx-auto mb-1" />
                          <p className="text-xs text-gray-500">End Date</p>
                          <p className="font-bold text-gray-900 text-xs">{new Date(campaign.endDate).toLocaleDateString()}</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-2">
                          <FaMoneyBillWave className="text-green-500 mx-auto mb-1" />
                          <p className="text-xs text-gray-500">Collected</p>
                          <p className="font-bold text-green-600">Rs. {campaign.collectedAmount.toLocaleString()}</p>
                        </div>
                      </div>
                      {/* View Transactions Button */}
<button
  onClick={async () => {
    try {
      const res = await axios.get(
        'http://localhost:5000/api/campaigns/' + campaign._id + '/transactions',
        { headers: { Authorization: 'Bearer ' + token } }
      );
      const txList = res.data.transactions;
      if (txList.length === 0) {
        toast.info('No transactions yet for this campaign');
      } else {
        const summary = txList.map(tx =>
          (tx.donor?.name || 'Anonymous') + ' — Rs. ' + tx.amount
        ).join('\n');
        alert('Transaction History:\n\n' + summary);
      }
    } catch (err) {
      toast.error('Failed to load transactions');
    }
  }}
  className="mt-3 w-full border border-pink-300 text-pink-600 hover:bg-pink-50 font-semibold py-2 rounded-lg transition text-sm flex items-center justify-center gap-2"
>
  View Transactions
</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default NGODashboard;