import React, { useContext, useEffect, useState } from 'react';
import { generateVolunteerCertificate } from '../../utils/generateCertificate';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  FaSignOutAlt, FaHandsHelping, FaClock, FaCheckCircle, 
  FaTasks, FaHandHoldingHeart, FaMapMarkerAlt, FaCalendar,
  FaSpinner, FaUser, FaPhone
} from 'react-icons/fa';

const VolunteerDashboard = () => {
  const { user, logout, token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [availableTasks, setAvailableTasks] = useState([]);
  const [myTasks, setMyTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState(null);
  const [completingId, setCompletingId] = useState(null);
  const [activeTab, setActiveTab] = useState('available');

  useEffect(() => {
    if (!user || user.role !== 'volunteer') {
      navigate('/login');
      return;
    }
    if (user.isApproved) {
      fetchTasks();
    }
  }, [user, navigate]);

  const fetchTasks = async () => {
    try {
      const [availableRes, myRes] = await Promise.all([
        axios.get('http://localhost:5000/api/tasks/available', {
          headers: { Authorization: 'Bearer ' + token }
        }),
        axios.get('http://localhost:5000/api/tasks/my-tasks', {
          headers: { Authorization: 'Bearer ' + token }
        }),
      ]);
      setAvailableTasks(availableRes.data.tasks);
      setMyTasks(myRes.data.tasks);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptTask = async (taskId) => {
    setAcceptingId(taskId);
    try {
      await axios.put(
        'http://localhost:5000/api/tasks/' + taskId + '/accept',
        {},
        { headers: { Authorization: 'Bearer ' + token } }
      );
      toast.success('Task accepted! Check My Tasks tab.');
      fetchTasks();
      setActiveTab('mytasks');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to accept task');
    } finally {
      setAcceptingId(null);
    }
  };

  const handleCompleteTask = async (taskId) => {
    if (!window.confirm('Mark this task as completed?')) return;
    setCompletingId(taskId);
    try {
      await axios.put(
        'http://localhost:5000/api/tasks/' + taskId + '/complete',
        {},
        { headers: { Authorization: 'Bearer ' + token } }
      );
      toast.success('Task marked as completed!');
      fetchTasks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to complete task');
    } finally {
      setCompletingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const getTaskTypeColor = (type) => {
    if (type === 'Collection') return 'bg-blue-100 text-blue-700';
    if (type === 'Distribution') return 'bg-green-100 text-green-700';
    if (type === 'Sorting') return 'bg-yellow-100 text-yellow-700';
    return 'bg-gray-100 text-gray-700';
  };

  const completedTasks = myTasks.filter(t => t.status === 'Completed');
  const activeTasks = myTasks.filter(t => t.status === 'Accepted');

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
                <p className="text-xs text-gray-600">Volunteer Dashboard</p>
              </div>
            </Link>
            <div className="flex items-center space-x-4">
              <div className="text-right hidden md:block">
                <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-600">Volunteer</p>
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
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 mb-8 text-white shadow-xl">
          <h2 className="text-3xl font-bold mb-2">Welcome, {user.name}!</h2>
          <p className="text-white/90 text-lg">
            Thank you for volunteering with ClothConnect!
          </p>
        </div>

        {/* Pending Approval Notice */}
        {!user.isApproved && (
          <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-6 mb-8 flex items-start gap-4">
            <FaClock className="text-yellow-500 text-3xl flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-yellow-800 font-bold text-lg mb-1">Account Pending Approval</h3>
              <p className="text-yellow-700">
                Your account is being reviewed by our admin team.
                You will be able to see and accept tasks once approved.
              </p>
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FaTasks className="text-blue-600 text-2xl" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{availableTasks.length}</span>
            </div>
            <h3 className="text-gray-600 font-semibold">Available Tasks</h3>
            <p className="text-sm text-gray-500 mt-1">Open for volunteers</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <FaHandsHelping className="text-yellow-600 text-2xl" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{activeTasks.length}</span>
            </div>
            <h3 className="text-gray-600 font-semibold">Active Tasks</h3>
            <p className="text-sm text-gray-500 mt-1">Tasks you accepted</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaCheckCircle className="text-green-600 text-2xl" />
              </div>
              <span className="text-3xl font-bold text-gray-900">{completedTasks.length}</span>
            </div>
            <h3 className="text-gray-600 font-semibold">Completed</h3>
            <p className="text-sm text-gray-500 mt-1">Tasks finished</p>
          </div>
        </div>

        {/* Tasks section - only if approved */}
        {user.isApproved && (
          <div>
            {/* Tabs */}
            <div className="flex gap-2 mb-6 border-b border-gray-200">
              <button
                onClick={() => setActiveTab('available')}
                className={
                  'px-6 py-3 font-semibold text-sm rounded-t-lg transition border-b-2 ' +
                  (activeTab === 'available'
                    ? 'border-purple-600 text-purple-600 bg-purple-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700')
                }
              >
                Available Tasks ({availableTasks.length})
              </button>
              <button
                onClick={() => setActiveTab('mytasks')}
                className={
                  'px-6 py-3 font-semibold text-sm rounded-t-lg transition border-b-2 ' +
                  (activeTab === 'mytasks'
                    ? 'border-purple-600 text-purple-600 bg-purple-50'
                    : 'border-transparent text-gray-500 hover:text-gray-700')
                }
              >
                My Tasks ({myTasks.length})
              </button>
            </div>

            {/* AVAILABLE TASKS TAB */}
            {activeTab === 'available' && (
              <div>
                {loading ? (
                  <div className="flex justify-center py-12">
                    <FaSpinner className="animate-spin text-purple-600 text-5xl" />
                  </div>
                ) : availableTasks.length === 0 ? (
                  <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-200">
                    <FaTasks className="text-gray-300 text-6xl mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-700 mb-2">No Tasks Available</h3>
                    <p className="text-gray-500">NGOs will post tasks here when they need volunteer help.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {availableTasks.map((task) => (
                      <div key={task._id} className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <h4 className="text-xl font-bold text-gray-900">{task.title}</h4>
                              <span className={'px-3 py-1 rounded-full text-xs font-semibold ' + getTaskTypeColor(task.taskType)}>
                                {task.taskType}
                              </span>
                            </div>
                            <p className="text-gray-600 mb-4">{task.description}</p>
                            <div className="grid md:grid-cols-3 gap-3 text-sm text-gray-600 mb-3">
                              <div className="flex items-center gap-2">
                                <FaMapMarkerAlt className="text-purple-500" />
                                <span>{task.location}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FaCalendar className="text-blue-500" />
                                <span>{new Date(task.taskDate).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FaUser className="text-green-500" />
                                <span>By: {task.createdBy?.organizationName || task.createdBy?.name}</span>
                              </div>
                            </div>
                            {task.createdBy?.phone && (
                              <div className="flex items-center gap-2 text-sm text-gray-500">
                                <FaPhone className="text-gray-400" />
                                <span>Contact: {task.createdBy.phone}</span>
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => handleAcceptTask(task._id)}
                            disabled={acceptingId === task._id}
                            className="ml-4 flex items-center gap-2 px-6 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition shadow-md disabled:opacity-50 flex-shrink-0"
                          >
                            {acceptingId === task._id ? (
                              <><FaSpinner className="animate-spin" />Accepting...</>
                            ) : (
                              <><FaHandsHelping />Accept Task</>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* MY TASKS TAB */}
            {activeTab === 'mytasks' && (
              <div>
                {loading ? (
                  <div className="flex justify-center py-12">
                    <FaSpinner className="animate-spin text-purple-600 text-5xl" />
                  </div>
                ) : myTasks.length === 0 ? (
                  <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-200">
                    <FaHandsHelping className="text-gray-300 text-6xl mx-auto mb-4" />
                    <h3 className="text-xl font-bold text-gray-700 mb-2">No Tasks Yet</h3>
                    <p className="text-gray-500 mb-4">You have not accepted any tasks yet.</p>
                    <button
                      onClick={() => setActiveTab('available')}
                      className="px-6 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition"
                    >
                      Browse Available Tasks
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myTasks.map((task) => (
                      <div
                        key={task._id}
                        className={
                          'bg-white rounded-xl shadow-md p-6 border-2 hover:shadow-lg transition ' +
                          (task.status === 'Completed' ? 'border-green-200' : 'border-gray-200')
                        }
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">

                            {/* Title and badges */}
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                              <h4 className="text-xl font-bold text-gray-900">{task.title}</h4>
                              <span className={'px-3 py-1 rounded-full text-xs font-semibold ' + getTaskTypeColor(task.taskType)}>
                                {task.taskType}
                              </span>
                              {task.status === 'Completed' && (
                                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold flex items-center gap-1">
                                  <FaCheckCircle />Completed
                                </span>
                              )}
                              {task.status === 'Accepted' && (
                                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-bold">
                                  In Progress
                                </span>
                              )}
                            </div>

                            {/* Description */}
                            <p className="text-gray-600 mb-4">{task.description}</p>

                            {/* Details */}
                            <div className="grid md:grid-cols-3 gap-3 text-sm text-gray-600">
                              <div className="flex items-center gap-2">
                                <FaMapMarkerAlt className="text-purple-500" />
                                <span>{task.location}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FaCalendar className="text-blue-500" />
                                <span>{new Date(task.taskDate).toLocaleDateString()}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <FaUser className="text-green-500" />
                                <span>By: {task.createdBy?.organizationName || task.createdBy?.name}</span>
                              </div>
                            </div>

                            {/* Completed info + Certificate button */}
                            {task.status === 'Completed'  && (
                              <div className="mt-3">
                                <p className="text-green-600 text-sm font-semibold">
                                  Completed on {new Date(task.completedAt).toLocaleDateString()}
                                </p>
                                <button
                                  onClick={() => generateVolunteerCertificate(
                                    user.name,
                                    task.title,
                                    task.taskType,
                                    task.completedAt,
                                    task.createdBy?.organizationName || task.createdBy?.name || 'ClothConnect NGO'
                                  )}
                                  className="mt-2 flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition text-sm"
                                >
                                  🏆 Download Certificate
                                </button>
                              </div>
                            )}

                          </div>

                          {/* Mark as complete button */}
                          {task.status === 'Accepted' && (
                            <button
                              onClick={() => handleCompleteTask(task._id)}
                              disabled={completingId === task._id}
                              className="ml-4 flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition shadow-md disabled:opacity-50 flex-shrink-0"
                            >
                              {completingId === task._id ? (
                                <><FaSpinner className="animate-spin" />Completing...</>
                              ) : (
                                <><FaCheckCircle />Mark Complete</>
                              )}
                            </button>
                          )}

                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {/* Profile Info when not approved */}
        {!user.isApproved && (
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 mt-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Your Profile</h3>
            <div className="space-y-3 text-gray-600">
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-sm w-20">Name</span>
                <span className="font-semibold text-gray-900">{user.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-sm w-20">Email</span>
                <span>{user.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-sm w-20">Phone</span>
                <span>{user.phone || 'Not provided'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-sm w-20">Status</span>
                <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-semibold">
                  Pending Approval
                </span>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default VolunteerDashboard;