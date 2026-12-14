import { API_URL } from '../../config';
import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  FaArrowLeft, FaBox, FaUser, FaPhone, FaMapMarkerAlt,
  FaCalendar, FaSpinner, FaTruck, FaImages, FaExpand,
  FaCheckCircle, FaGift, FaHandHoldingHeart
} from 'react-icons/fa';

const DonationDetails = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const { id } = useParams();
  
  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduling, setScheduling] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'ngo') {
      navigate('/login');
      return;
    }
    fetchDonation();
  }, [user, navigate, id, token]);

  const fetchDonation = async () => {
    try {
      const response = await axios.get(API_URL + '/api/donations/' + id, {
        headers: { Authorization: 'Bearer ' + token }
      });
      setDonation(response.data.donation);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to load donation details');
      navigate('/ngo/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSchedulePickup = async () => {
    if (!scheduleDate) {
      toast.error('Please select a pickup date');
      return;
    }
    setScheduling(true);
    try {
      await axios.put(
        API_URL + '/api/donations/' + id + '/schedule',
        { scheduledPickupDate: scheduleDate },
        { headers: { Authorization: 'Bearer ' + token } }
      );
      toast.success('Pickup scheduled successfully!');
      fetchDonation();
      setScheduleDate('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to schedule pickup');
    } finally {
      setScheduling(false);
    }
  };

  const handleUpdateStatus = async (newStatus) => {
    setUpdatingStatus(true);
    try {
      await axios.put(
        API_URL + '/api/donations/' + id + '/status',
        { status: newStatus },
        { headers: { Authorization: 'Bearer ' + token } }
      );
      toast.success('Donation marked as ' + newStatus + '!');
      fetchDonation();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusColor = (status) => {
    if (status === 'Pending') return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    if (status === 'Scheduled') return 'bg-blue-100 text-blue-800 border-blue-300';
    if (status === 'Collected') return 'bg-purple-100 text-purple-800 border-purple-300';
    if (status === 'Delivered') return 'bg-green-100 text-green-800 border-green-300';
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  if (!user) return null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <FaSpinner className="animate-spin text-purple-600 text-6xl" />
      </div>
    );
  }

  if (!donation) return null;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Fullscreen Image Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl max-h-full">
            <img
              src={selectedImage}
              alt="Full size"
              className="max-w-full max-h-screen object-contain rounded-lg"
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-2 right-2 bg-white/20 hover:bg-white/40 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold transition"
            >
              ✕
            </button>
            <p className="text-white/60 text-sm text-center mt-3">Click anywhere to close</p>
          </div>
        </div>
      )}

      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link
              to="/ngo/dashboard"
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

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">Donation Details</h1>
            <span className={'px-4 py-2 rounded-lg font-bold text-sm border-2 ' + getStatusColor(donation.status)}>
              {donation.status}
            </span>
          </div>
        </div>

        {/* Donation Info Card */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{donation.title}</h2>
          <p className="text-gray-600 mb-6">{donation.description}</p>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-sm text-gray-500 mb-1">Category</p>
              <p className="font-semibold text-gray-900">{donation.category}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Condition</p>
              <p className="font-semibold text-gray-900">{donation.condition}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Quantity</p>
              <p className="font-semibold text-gray-900">{donation.quantity} items</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">City</p>
              <p className="font-semibold text-gray-900">{donation.city}</p>
            </div>
          </div>

          <div className="flex items-start text-gray-700 mb-4">
            <FaMapMarkerAlt className="mr-3 mt-1 text-purple-600 flex-shrink-0" />
            <div>
              <p className="text-sm text-gray-500">Pickup Address</p>
              <p className="font-semibold text-gray-900">{donation.pickupAddress}</p>
              {donation.landmark && (
                <p className="text-gray-600 text-sm mt-1">
                  <span className="font-semibold">Landmark:</span> {donation.landmark}
                </p>
              )}
            </div>
          </div>

          <p className="text-sm text-gray-400">
            Posted on {new Date(donation.createdAt).toLocaleDateString()}
          </p>
        </div>

        {/* Image Gallery Card */}
        {donation.images && donation.images.length > 0 && (
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 mb-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FaImages className="text-purple-600" />
              Photos ({donation.images.length})
            </h3>
            <div className={
              'grid gap-3 ' +
              (donation.images.length === 1 ? 'grid-cols-1' :
              donation.images.length === 2 ? 'grid-cols-2' :
              'grid-cols-3')
            }>
              {donation.images.map((img, index) => (
                <div
                  key={index}
                  className="relative group cursor-pointer overflow-hidden rounded-xl"
                  onClick={() => setSelectedImage(img.url)}
                >
                  <img
                    src={img.url}
                    alt={'Donation photo ' + (index + 1)}
                    className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <FaExpand className="text-white text-2xl" />
                  </div>
                  <div className="absolute top-2 left-2 bg-black/50 text-white text-xs px-2 py-1 rounded-full">
                    {index + 1}/{donation.images.length}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-gray-400 text-xs mt-3">Click any photo to view full size</p>
          </div>
        )}

        {/* Donor Info Card */}
        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 mb-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <FaUser className="text-purple-600" />
            Donor Information
          </h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-500">Name</p>
              <p className="font-semibold text-gray-900">{donation.donor.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="text-gray-700">{donation.donor.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <FaPhone className="text-gray-400" />
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-semibold text-gray-900">
                  {donation.donor.phone || 'Not provided'}
                </p>
              </div>
            </div>
            {donation.donor.address && (
              <div>
                <p className="text-sm text-gray-500">Address</p>
                <p className="text-gray-700">{donation.donor.address}</p>
              </div>
            )}
          </div>
        </div>

        {/* ── PENDING: Schedule Pickup ── */}
        {donation.status === 'Pending' && (
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 mb-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FaTruck className="text-purple-600" />
              Schedule Pickup
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Select Pickup Date
                </label>
                <div className="relative">
                  <FaCalendar className="absolute left-3 top-3.5 text-gray-400" />
                  <input
                    type="date"
                    value={scheduleDate}
                    onChange={(e) => setScheduleDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>
              <button
                onClick={handleSchedulePickup}
                disabled={scheduling || !scheduleDate}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-bold py-3 rounded-lg transition shadow-md flex items-center justify-center gap-2"
              >
                {scheduling ? (
                  <><FaSpinner className="animate-spin" />Scheduling...</>
                ) : (
                  <><FaTruck />Schedule Pickup</>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ── SCHEDULED: Show assigned NGO + Mark Collected ── */}
        {donation.status === 'Scheduled' && (
          <div className="bg-blue-50 rounded-xl shadow-md p-6 border-2 border-blue-200 mb-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FaTruck className="text-blue-600" />
              Pickup Scheduled
            </h3>

            {donation.scheduledPickupDate && (
              <p className="text-gray-700 mb-4">
                Scheduled for:{' '}
                <span className="font-bold text-blue-700">
                  {new Date(donation.scheduledPickupDate).toLocaleDateString()}
                </span>
              </p>
            )}

            {/* Show assigned NGO */}
            {donation.assignedNGO && (
              <div className="bg-white rounded-lg p-4 mb-4 border border-blue-100">
                <p className="text-sm text-gray-500 mb-1">Assigned NGO</p>
                <p className="font-bold text-gray-900 text-lg">
                  {donation.assignedNGO.organizationName || donation.assignedNGO.name}
                </p>
                {donation.assignedNGO.phone && (
                  <p className="text-gray-500 text-sm mt-1">
                    Phone: {donation.assignedNGO.phone}
                  </p>
                )}
              </div>
            )}

            {/* Only assigned NGO sees the button */}
            {donation.assignedNGO && 
            (user.id === donation.assignedNGO._id || 
             user._id === donation.assignedNGO._id) ? (
              <button
                onClick={() => handleUpdateStatus('Collected')}
                disabled={updatingStatus}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-bold py-3 rounded-lg transition shadow-md flex items-center justify-center gap-2"
              >
                {updatingStatus ? (
                  <><FaSpinner className="animate-spin" />Updating...</>
                ) : (
                  <><FaCheckCircle />Mark as Collected</>
                )}
              </button>
            ) : (
              <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 text-center">
                <p className="text-red-700 font-semibold text-lg">
                  This donation is assigned to another NGO
                </p>
                <p className="text-gray-500 text-sm mt-1">
                  Only the assigned NGO can update this donation status
                </p>
              </div>
            )}
          </div>
        )}

        {/* ── COLLECTED: Mark as Delivered ── */}
{donation.status === 'Collected' && (
  <div className="bg-purple-50 rounded-xl shadow-md p-6 border-2 border-purple-200 mb-6">
    <h3 className="text-xl font-bold text-gray-900 mb-2 flex items-center gap-2">
      <FaCheckCircle className="text-purple-600" />
      Clothes Collected
    </h3>
    <p className="text-gray-600 mb-4">
      The clothes have been collected. Once delivered to the needy families, mark as Delivered.
    </p>

    {/* Only assigned NGO sees the button */}
    {donation.assignedNGO &&
    (user.id === donation.assignedNGO._id ||
     user._id === donation.assignedNGO._id) ? (
      <button
        onClick={() => handleUpdateStatus('Delivered')}
        disabled={updatingStatus}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-bold py-3 rounded-lg transition shadow-md flex items-center justify-center gap-2"
      >
        {updatingStatus ? (
          <><FaSpinner className="animate-spin" />Updating...</>
        ) : (
          <><FaGift />Mark as Delivered</>
        )}
      </button>
    ) : (
      <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4 text-center">
        <p className="text-red-700 font-semibold text-lg">
          This donation is assigned to another NGO
        </p>
        <p className="text-gray-500 text-sm mt-1">
          Only the assigned NGO can update this donation status
        </p>
      </div>
    )}
  </div>
)}

        {/* ── DELIVERED: Final state ── */}
        {donation.status === 'Delivered' && (
          <div className="bg-green-50 rounded-xl shadow-md p-6 border-2 border-green-200 text-center mb-6">
            <FaGift className="text-green-500 text-5xl mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Successfully Delivered!
            </h3>
            <p className="text-gray-600">
              This donation has been delivered to the people in need. Thank you for your service!
            </p>
          </div>
        )}

      </div>
    </div>
  );
};

export default DonationDetails;