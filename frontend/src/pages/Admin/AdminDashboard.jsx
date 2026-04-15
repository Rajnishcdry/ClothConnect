import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  FaSignOutAlt, FaUsers, FaHandHoldingHeart, FaUserFriends, 
  FaCheckCircle, FaTimesCircle, FaSpinner, FaClock, FaShieldAlt,
  FaBuilding, FaPhone, FaEnvelope, FaMapMarkerAlt, FaBox,
  FaTruck, FaGift, FaChartBar
} from 'react-icons/fa';

const AdminDashboard = () => {
  const { user, logout, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalDonors: 0, totalNGOs: 0, totalVolunteers: 0,
    pendingNGOs: 0, pendingVolunteers: 0, totalUsers: 0,
    totalDonations: 0, pendingDonations: 0, scheduledDonations: 0,
    collectedDonations: 0, deliveredDonations: 0,
  });

  const [pendingNGOs, setPendingNGOs] = useState([]);
  const [pendingVolunteers, setPendingVolunteers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [activeTab, setActiveTab] = useState('analytics');

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    try {
      const [statsRes, ngosRes, volunteersRes, usersRes] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/stats', { headers: { Authorization: 'Bearer ' + token } }),
        axios.get('http://localhost:5000/api/admin/pending-ngos', { headers: { Authorization: 'Bearer ' + token } }),
        axios.get('http://localhost:5000/api/admin/pending-volunteers', { headers: { Authorization: 'Bearer ' + token } }),
        axios.get('http://localhost:5000/api/admin/all-users', { headers: { Authorization: 'Bearer ' + token } }),
      ]);
      setStats(statsRes.data.stats);
      setPendingNGOs(ngosRes.data.pendingNGOs);
      setPendingVolunteers(volunteersRes.data.pendingVolunteers);
      setAllUsers(usersRes.data.users || []);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId) => {
    setActionLoading(userId);
    try {
      const res = await axios.put('http://localhost:5000/api/admin/approve/' + userId, {}, { headers: { Authorization: 'Bearer ' + token } });
      toast.success(res.data.message);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (userId) => {
    if (!window.confirm('Are you sure you want to reject this user?')) return;
    setActionLoading(userId);
    try {
      const res = await axios.put('http://localhost:5000/api/admin/reject/' + userId, {}, { headers: { Authorization: 'Bearer ' + token } });
      toast.success(res.data.message);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject');
    } finally {
      setActionLoading(null);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const renderDocs = (documents) => {
    if (!documents || documents.length === 0) {
      return React.createElement('p', { className: 'text-xs text-gray-400 italic mt-2' }, 'No documents uploaded');
    }
    return React.createElement(
      'div', { className: 'mt-3 pt-3 border-t border-gray-100' },
      React.createElement('p', { className: 'text-sm font-semibold text-gray-700 mb-2' }, 'Documents (' + documents.length + ')'),
      React.createElement('div', { className: 'flex gap-2 flex-wrap' },
        documents.map((doc, index) =>
          React.createElement('a', {
            key: index, href: doc.url, target: '_blank', rel: 'noopener noreferrer',
            className: 'flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 hover:bg-blue-100 transition text-sm',
          },
            React.createElement('span', null, doc.name || 'Document ' + (index + 1)),
            React.createElement('span', { className: 'text-xs text-blue-400' }, 'View')
          )
        )
      )
    );
  };

  const donors = allUsers.filter(u => u.role === 'donor');
  const ngos = allUsers.filter(u => u.role === 'ngo');
  const volunteers = allUsers.filter(u => u.role === 'volunteer');

  const getRoleBadge = (role) => {
    if (role === 'donor') return 'bg-purple-100 text-purple-700';
    if (role === 'ngo') return 'bg-blue-100 text-blue-700';
    if (role === 'volunteer') return 'bg-green-100 text-green-700';
    return 'bg-gray-100 text-gray-700';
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
            <div className="flex items-center">
              <FaShieldAlt className="text-red-600 text-3xl mr-2" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">ClothConnect Admin</h1>
                <p className="text-xs text-gray-600">Administration Panel</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-600">Administrator</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-semibold"
              >
                <FaSignOutAlt className="mr-2" />Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-red-600 to-pink-600 rounded-2xl p-8 mb-8 text-white shadow-xl">
          <h2 className="text-3xl font-bold mb-2">Admin Control Panel</h2>
          <p className="text-white/90 text-lg">Manage users, verify documents, approve registrations and monitor platform analytics</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-5 border-2 border-gray-200">
            <FaUsers className="text-gray-600 text-2xl mb-2" />
            <p className="text-xs text-gray-500">Total Users</p>
            <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-5 border-2 border-gray-200">
            <FaHandHoldingHeart className="text-purple-600 text-2xl mb-2" />
            <p className="text-xs text-gray-500">Donors</p>
            <p className="text-3xl font-bold text-gray-900">{stats.totalDonors}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-5 border-2 border-gray-200">
            <FaBuilding className="text-blue-600 text-2xl mb-2" />
            <p className="text-xs text-gray-500">NGOs</p>
            <p className="text-3xl font-bold text-gray-900">{stats.totalNGOs}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-5 border-2 border-gray-200">
            <FaUserFriends className="text-green-600 text-2xl mb-2" />
            <p className="text-xs text-gray-500">Volunteers</p>
            <p className="text-3xl font-bold text-gray-900">{stats.totalVolunteers}</p>
          </div>
          <div className="bg-yellow-50 rounded-xl shadow-md p-5 border-2 border-yellow-300">
            <FaClock className="text-yellow-600 text-2xl mb-2" />
            <p className="text-xs text-gray-500">Pending NGOs</p>
            <p className="text-3xl font-bold text-yellow-700">{stats.pendingNGOs}</p>
          </div>
          <div className="bg-orange-50 rounded-xl shadow-md p-5 border-2 border-orange-300">
            <FaClock className="text-orange-600 text-2xl mb-2" />
            <p className="text-xs text-gray-500">Pending Volunteers</p>
            <p className="text-3xl font-bold text-orange-700">{stats.pendingVolunteers}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
          {[
            { key: 'analytics', label: 'Analytics', icon: '📊' },
            { key: 'approvals', label: 'Pending Approvals (' + (pendingNGOs.length + pendingVolunteers.length) + ')', icon: '⏳' },
            { key: 'all-users', label: 'All Users (' + allUsers.length + ')', icon: '👥' },
            { key: 'donors', label: 'Donors (' + donors.length + ')', icon: '💜' },
            { key: 'ngos', label: 'NGOs (' + ngos.length + ')', icon: '🏢' },
            { key: 'volunteers', label: 'Volunteers (' + volunteers.length + ')', icon: '🤝' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={
                'px-5 py-3 font-semibold text-sm rounded-t-lg transition border-b-2 whitespace-nowrap ' +
                (activeTab === tab.key
                  ? 'border-red-600 text-red-600 bg-red-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700')
              }
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* ── ANALYTICS TAB ── */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FaChartBar className="text-red-600" />
                Platform Analytics
              </h3>

              {/* Donation Stats */}
              <h4 className="text-lg font-bold text-gray-700 mb-4">Donation Statistics</h4>
              <div className="grid md:grid-cols-5 gap-4 mb-8">
                <div className="bg-gray-50 rounded-xl p-5 text-center border border-gray-200">
                  <FaBox className="text-gray-600 text-3xl mx-auto mb-2" />
                  <p className="text-3xl font-bold text-gray-900">{stats.totalDonations}</p>
                  <p className="text-sm text-gray-500 mt-1">Total Donations</p>
                </div>
                <div className="bg-yellow-50 rounded-xl p-5 text-center border border-yellow-200">
                  <FaClock className="text-yellow-600 text-3xl mx-auto mb-2" />
                  <p className="text-3xl font-bold text-yellow-700">{stats.pendingDonations}</p>
                  <p className="text-sm text-gray-500 mt-1">Pending</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-5 text-center border border-blue-200">
                  <FaTruck className="text-blue-600 text-3xl mx-auto mb-2" />
                  <p className="text-3xl font-bold text-blue-700">{stats.scheduledDonations}</p>
                  <p className="text-sm text-gray-500 mt-1">Scheduled</p>
                </div>
                <div className="bg-purple-50 rounded-xl p-5 text-center border border-purple-200">
                  <FaCheckCircle className="text-purple-600 text-3xl mx-auto mb-2" />
                  <p className="text-3xl font-bold text-purple-700">{stats.collectedDonations}</p>
                  <p className="text-sm text-gray-500 mt-1">Collected</p>
                </div>
                <div className="bg-green-50 rounded-xl p-5 text-center border border-green-200">
                  <FaGift className="text-green-600 text-3xl mx-auto mb-2" />
                  <p className="text-3xl font-bold text-green-700">{stats.deliveredDonations}</p>
                  <p className="text-sm text-gray-500 mt-1">Delivered</p>
                </div>
              </div>

              {/* Donation Progress Bar */}
              <h4 className="text-lg font-bold text-gray-700 mb-3">Donation Flow Progress</h4>
              <div className="space-y-3">
                {[
                  { label: 'Pending', value: stats.pendingDonations, total: stats.totalDonations, color: 'bg-yellow-400' },
                  { label: 'Scheduled', value: stats.scheduledDonations, total: stats.totalDonations, color: 'bg-blue-500' },
                  { label: 'Collected', value: stats.collectedDonations, total: stats.totalDonations, color: 'bg-purple-500' },
                  { label: 'Delivered', value: stats.deliveredDonations, total: stats.totalDonations, color: 'bg-green-500' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-gray-600 w-24">{item.label}</span>
                    <div className="flex-1 bg-gray-200 rounded-full h-4">
                      <div
                        className={item.color + ' h-4 rounded-full transition-all'}
                        style={{ width: item.total > 0 ? (item.value / item.total * 100) + '%' : '0%' }}
                      />
                    </div>
                    <span className="text-sm font-bold text-gray-700 w-8">{item.value}</span>
                  </div>
                ))}
              </div>

              {/* User Stats */}
              <h4 className="text-lg font-bold text-gray-700 mt-8 mb-4">User Statistics</h4>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-purple-50 rounded-xl p-5 text-center border border-purple-200">
                  <FaHandHoldingHeart className="text-purple-600 text-3xl mx-auto mb-2" />
                  <p className="text-3xl font-bold text-purple-700">{stats.totalDonors}</p>
                  <p className="text-sm text-gray-500 mt-1">Total Donors</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-5 text-center border border-blue-200">
                  <FaBuilding className="text-blue-600 text-3xl mx-auto mb-2" />
                  <p className="text-3xl font-bold text-blue-700">{stats.totalNGOs}</p>
                  <p className="text-sm text-gray-500 mt-1">Approved NGOs</p>
                </div>
                <div className="bg-green-50 rounded-xl p-5 text-center border border-green-200">
                  <FaUserFriends className="text-green-600 text-3xl mx-auto mb-2" />
                  <p className="text-3xl font-bold text-green-700">{stats.totalVolunteers}</p>
                  <p className="text-sm text-gray-500 mt-1">Approved Volunteers</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── APPROVALS TAB ── */}
        {activeTab === 'approvals' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Pending NGO Approvals</h3>
              {pendingNGOs.length === 0 ? (
                <div className="text-center py-8">
                  <FaCheckCircle className="text-green-500 text-5xl mx-auto mb-3" />
                  <p className="text-gray-600">No pending NGO approvals</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingNGOs.map((ngo) => (
                    <div key={ngo._id} className="border border-gray-200 rounded-xl p-6 hover:border-purple-400 transition">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-gray-900 mb-3">{ngo.name}</h4>
                          <div className="grid md:grid-cols-2 gap-2 text-gray-700 text-sm">
                            <p className="flex items-center gap-2"><FaEnvelope className="text-gray-400" />{ngo.email}</p>
                            <p className="flex items-center gap-2"><FaBuilding className="text-gray-400" />{ngo.organizationName || 'N/A'}</p>
                            <p className="flex items-center gap-2"><FaMapMarkerAlt className="text-gray-400" />{ngo.serviceArea || 'N/A'}</p>
                            <p className="flex items-center gap-2"><FaPhone className="text-gray-400" />{ngo.phone || 'N/A'}</p>
                          </div>
                          <p className="text-gray-400 text-xs mt-2">Registered: {new Date(ngo.createdAt).toLocaleDateString()}</p>
                          {renderDocs(ngo.documents)}
                        </div>
                        <div className="flex flex-col gap-3 ml-6">
                          <button onClick={() => handleApprove(ngo._id)} disabled={actionLoading === ngo._id}
                            className="flex items-center justify-center gap-1 px-5 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50 font-semibold text-sm">
                            {actionLoading === ngo._id ? <FaSpinner className="animate-spin" /> : <><FaCheckCircle />Approve</>}
                          </button>
                          <button onClick={() => handleReject(ngo._id)} disabled={actionLoading === ngo._id}
                            className="flex items-center justify-center gap-1 px-5 py-2.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition disabled:opacity-50 font-semibold text-sm">
                            {actionLoading === ngo._id ? <FaSpinner className="animate-spin" /> : <><FaTimesCircle />Reject</>}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Pending Volunteer Approvals</h3>
              {pendingVolunteers.length === 0 ? (
                <div className="text-center py-8">
                  <FaCheckCircle className="text-green-500 text-5xl mx-auto mb-3" />
                  <p className="text-gray-600">No pending volunteer approvals</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingVolunteers.map((vol) => (
                    <div key={vol._id} className="border border-gray-200 rounded-xl p-6 hover:border-blue-400 transition">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="text-xl font-bold text-gray-900 mb-3">{vol.name}</h4>
                          <div className="grid md:grid-cols-2 gap-2 text-gray-700 text-sm">
                            <p className="flex items-center gap-2"><FaEnvelope className="text-gray-400" />{vol.email}</p>
                            <p className="flex items-center gap-2"><FaPhone className="text-gray-400" />{vol.phone || 'N/A'}</p>
                            <p className="flex items-center gap-2"><FaMapMarkerAlt className="text-gray-400" />{vol.address || 'N/A'}</p>
                          </div>
                          <p className="text-gray-400 text-xs mt-2">Registered: {new Date(vol.createdAt).toLocaleDateString()}</p>
                          {renderDocs(vol.documents)}
                        </div>
                        <div className="flex flex-col gap-3 ml-6">
                          <button onClick={() => handleApprove(vol._id)} disabled={actionLoading === vol._id}
                            className="flex items-center justify-center gap-1 px-5 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50 font-semibold text-sm">
                            {actionLoading === vol._id ? <FaSpinner className="animate-spin" /> : <><FaCheckCircle />Approve</>}
                          </button>
                          <button onClick={() => handleReject(vol._id)} disabled={actionLoading === vol._id}
                            className="flex items-center justify-center gap-1 px-5 py-2.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition disabled:opacity-50 font-semibold text-sm">
                            {actionLoading === vol._id ? <FaSpinner className="animate-spin" /> : <><FaTimesCircle />Reject</>}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── ALL USERS TAB ── */}
        {activeTab === 'all-users' && (
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">All Registered Users</h3>
            {allUsers.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No users registered yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-200 text-left">
                      <th className="pb-3 pr-4 text-gray-600 font-semibold">Name</th>
                      <th className="pb-3 pr-4 text-gray-600 font-semibold">Email</th>
                      <th className="pb-3 pr-4 text-gray-600 font-semibold">Role</th>
                      <th className="pb-3 pr-4 text-gray-600 font-semibold">Phone</th>
                      <th className="pb-3 pr-4 text-gray-600 font-semibold">Joined</th>
                      <th className="pb-3 text-gray-600 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {allUsers.map((u) => (
                      <tr key={u._id} className="hover:bg-gray-50">
                        <td className="py-3 pr-4 font-semibold text-gray-900">{u.name}</td>
                        <td className="py-3 pr-4 text-gray-600">{u.email}</td>
                        <td className="py-3 pr-4">
                          <span className={'px-2 py-1 rounded-full text-xs font-semibold capitalize ' + getRoleBadge(u.role)}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-gray-600">{u.phone || 'N/A'}</td>
                        <td className="py-3 pr-4 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td className="py-3">
                          <span className={'px-2 py-1 rounded-full text-xs font-semibold ' +
                            (u.isApproved || u.role === 'donor' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700')}>
                            {u.isApproved || u.role === 'donor' ? 'Active' : 'Pending'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── DONORS TAB ── */}
        {activeTab === 'donors' && (
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">All Registered Donors</h3>
            {donors.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No donors registered yet</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b-2 border-gray-200 text-left">
                      <th className="pb-3 pr-4 text-gray-600 font-semibold">Name</th>
                      <th className="pb-3 pr-4 text-gray-600 font-semibold">Email</th>
                      <th className="pb-3 pr-4 text-gray-600 font-semibold">Phone</th>
                      <th className="pb-3 pr-4 text-gray-600 font-semibold">Address</th>
                      <th className="pb-3 pr-4 text-gray-600 font-semibold">Joined</th>
                      <th className="pb-3 text-gray-600 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {donors.map((donor) => (
                      <tr key={donor._id} className="hover:bg-gray-50">
                        <td className="py-3 pr-4 font-semibold text-gray-900">{donor.name}</td>
                        <td className="py-3 pr-4 text-gray-600">{donor.email}</td>
                        <td className="py-3 pr-4 text-gray-600">{donor.phone || 'N/A'}</td>
                        <td className="py-3 pr-4 text-gray-600">{donor.address || 'N/A'}</td>
                        <td className="py-3 pr-4 text-gray-500">{new Date(donor.createdAt).toLocaleDateString()}</td>
                        <td className="py-3">
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">Active</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── NGOs TAB ── */}
        {activeTab === 'ngos' && (
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">All Registered NGOs</h3>
            {ngos.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No NGOs registered yet</p>
            ) : (
              <div className="space-y-4">
                {ngos.map((ngo) => (
                  <div key={ngo._id} className="border border-gray-200 rounded-xl p-5 hover:border-green-300 transition">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-bold text-gray-900">{ngo.name}</h4>
                      <span className={'px-2 py-1 rounded-full text-xs font-semibold ' + (ngo.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700')}>
                        {ngo.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                    <div className="grid md:grid-cols-3 gap-2 text-sm text-gray-600">
                      <p className="flex items-center gap-1"><FaBuilding className="text-gray-400" />{ngo.organizationName || 'N/A'}</p>
                      <p className="flex items-center gap-1"><FaEnvelope className="text-gray-400" />{ngo.email}</p>
                      <p className="flex items-center gap-1"><FaPhone className="text-gray-400" />{ngo.phone || 'N/A'}</p>
                      <p className="flex items-center gap-1"><FaMapMarkerAlt className="text-gray-400" />{ngo.serviceArea || 'N/A'}</p>
                      <p className="text-gray-400 text-xs">Joined: {new Date(ngo.createdAt).toLocaleDateString()}</p>
                    </div>
                    {renderDocs(ngo.documents)}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── VOLUNTEERS TAB ── */}
        {activeTab === 'volunteers' && (
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">All Registered Volunteers</h3>
            {volunteers.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No volunteers registered yet</p>
            ) : (
              <div className="space-y-4">
                {volunteers.map((vol) => (
                  <div key={vol._id} className="border border-gray-200 rounded-xl p-5 hover:border-purple-300 transition">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-bold text-gray-900">{vol.name}</h4>
                      <span className={'px-2 py-1 rounded-full text-xs font-semibold ' + (vol.isApproved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700')}>
                        {vol.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </div>
                    <div className="grid md:grid-cols-3 gap-2 text-sm text-gray-600">
                      <p className="flex items-center gap-1"><FaEnvelope className="text-gray-400" />{vol.email}</p>
                      <p className="flex items-center gap-1"><FaPhone className="text-gray-400" />{vol.phone || 'N/A'}</p>
                      <p className="flex items-center gap-1"><FaMapMarkerAlt className="text-gray-400" />{vol.address || 'N/A'}</p>
                      <p className="text-gray-400 text-xs">Joined: {new Date(vol.createdAt).toLocaleDateString()}</p>
                    </div>
                    {renderDocs(vol.documents)}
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

export default AdminDashboard;