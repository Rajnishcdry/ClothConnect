import { API_URL } from '../../config';
import React, { useContext, useEffect, useState } from 'react';
import { generateDonorCertificate } from '../../utils/generateCertificate';
import { AuthContext } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { 
  FaArrowLeft, FaSpinner, FaMapMarkerAlt, FaHandHoldingHeart, 
  FaBox, FaImages, FaExpand, FaEdit, FaTrash, FaTimes, FaCheck,
  FaTruck, FaCheckCircle, FaGift, FaClock
} from 'react-icons/fa';

const MyDonations = () => {
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  // Edit modal state
  const [editingDonation, setEditingDonation] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editLoading, setEditLoading] = useState(false);

  // Delete loading state
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (!user || user.role !== 'donor') {
      navigate('/login');
      return;
    }
    fetchDonations();
    // eslint-disable-next-line
  }, [user, navigate, token]);

  const fetchDonations = async () => {
    try {
      const response = await axios.get(API_URL + '/api/donations/my-donations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setDonations(response.data.donations);
    } catch (error) {
      console.error('Fetch donations error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (donation) => {
    setEditingDonation(donation);
    setEditForm({
      title: donation.title,
      description: donation.description,
      category: donation.category,
      condition: donation.condition,
      quantity: donation.quantity,
      pickupAddress: donation.pickupAddress,
      landmark: donation.landmark,
      city: donation.city,
    });
  };

  const handleEditSave = async () => {
    setEditLoading(true);
    try {
      await axios.put(
        `${API_URL}/api/donations/${editingDonation._id}`,
        editForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Donation updated successfully!');
      setEditingDonation(null);
      fetchDonations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update donation');
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async (donationId) => {
    if (!window.confirm('Are you sure you want to delete this donation?')) return;
    setDeletingId(donationId);
    try {
      await axios.delete(
        `${API_URL}/api/donations/${donationId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Donation deleted successfully!');
      fetchDonations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete donation');
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'Scheduled': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Collected': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'Delivered': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  // Split donations into groups
  const pendingDonations   = donations.filter(d => d.status === 'Pending');
  const scheduledDonations = donations.filter(d => d.status === 'Scheduled');
  const collectedDonations = donations.filter(d => d.status === 'Collected');
  const deliveredDonations = donations.filter(d => d.status === 'Delivered');

  // Get filtered donations based on active tab
  const getFilteredDonations = () => {
    switch(activeTab) {
      case 'pending': return pendingDonations;
      case 'scheduled': return scheduledDonations;
      case 'collected': return collectedDonations;
      case 'delivered': return deliveredDonations;
      default: return donations;
    }
  };

  // Tab button style helper
  const tabStyle = (tabName) =>
    'px-5 py-2.5 font-semibold text-sm rounded-lg transition border-2 whitespace-nowrap flex items-center gap-2 ' +
    (activeTab === tabName
      ? 'bg-purple-600 text-white border-purple-600'
      : 'bg-white text-gray-600 border-gray-200 hover:border-purple-400 hover:text-purple-600');

  const filteredDonations = getFilteredDonations();

  if (!user) return null;

  // ── Reusable donation card component ──
  const DonationCard = ({ donation }) => (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 hover:shadow-lg transition">

      {/* Top row */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{donation.title}</h3>
          <p className="text-gray-600">{donation.description}</p>
        </div>
        <div className="flex items-center gap-3 ml-4 flex-shrink-0">
          <span className={`px-4 py-2 rounded-lg font-bold text-sm border-2 ${getStatusColor(donation.status)}`}>
            {donation.status}
          </span>
          {donation.status === 'Pending' && (
            <>
              <button
                onClick={() => handleEditClick(donation)}
                className="flex items-center gap-1 px-3 py-2 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-lg font-semibold text-sm transition"
              >
                <FaEdit />Edit
              </button>
              <button
                onClick={() => handleDelete(donation._id)}
                disabled={deletingId === donation._id}
                className="flex items-center gap-1 px-3 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg font-semibold text-sm transition disabled:opacity-50"
              >
                {deletingId === donation._id ? <FaSpinner className="animate-spin" /> : <FaTrash />}
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {/* Image Thumbnails */}
      {donation.images && donation.images.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center text-gray-500 text-sm mb-2">
            <FaImages className="mr-1" />
            <span>{donation.images.length} {donation.images.length === 1 ? 'photo' : 'photos'}</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {donation.images.slice(0, 4).map((img, index) => (
              <div key={index} className="relative group cursor-pointer" onClick={() => setSelectedImage(img.url)}>
                <img src={img.url} alt={`Photo ${index + 1}`} className="w-20 h-20 object-cover rounded-lg border-2 border-gray-200 hover:border-purple-400 transition" />
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition rounded-lg flex items-center justify-center">
                  <FaExpand className="text-white text-sm" />
                </div>
              </div>
            ))}
            {donation.images.length > 4 && (
              <div
                className="w-20 h-20 bg-gray-100 border-2 border-gray-200 rounded-lg flex items-center justify-center cursor-pointer hover:bg-purple-50 hover:border-purple-400 transition"
                onClick={() => setSelectedImage(donation.images[4].url)}
              >
                <span className="text-gray-600 font-bold text-sm">+{donation.images.length - 4}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Details Grid */}
      <div className="grid md:grid-cols-4 gap-4 mb-4">
        <div>
          <span className="text-sm text-gray-500">Category</span>
          <p className="font-semibold text-gray-900">{donation.category}</p>
        </div>
        <div>
          <span className="text-sm text-gray-500">Condition</span>
          <p className="font-semibold text-gray-900">{donation.condition}</p>
        </div>
        <div>
          <span className="text-sm text-gray-500">Quantity</span>
          <p className="font-semibold text-gray-900">{donation.quantity} items</p>
        </div>
        <div>
          <span className="text-sm text-gray-500">City</span>
          <p className="font-semibold text-gray-900">{donation.city}</p>
        </div>
      </div>

      {/* Address */}
      <div className="flex items-start text-gray-700 mb-3">
        <FaMapMarkerAlt className="mr-2 mt-1 text-purple-600" />
        <div>
          <p className="font-semibold">{donation.pickupAddress}</p>
          {donation.landmark && (
            <p className="text-sm text-gray-600">Landmark: {donation.landmark}</p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="text-sm text-gray-600 border-t pt-3 flex justify-between items-center">
        <div>
          Posted on {new Date(donation.createdAt).toLocaleDateString()}
          {donation.scheduledPickupDate && (
            <span className="ml-4">
              • Pickup scheduled for: {new Date(donation.scheduledPickupDate).toLocaleDateString()}
            </span>
          )}
          {donation.status !== 'Pending' && (
            <span className="ml-4 text-gray-400 italic">
              • Edit/Delete not available after scheduling
            </span>
          )}
        </div>
        {donation.status === 'Delivered' && (
          <button
            onClick={() => generateDonorCertificate(user.name, donation.title, donation.updatedAt)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition text-sm flex-shrink-0"
          >
            🏆 Download Certificate
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">

      {/* Fullscreen Image Modal */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setSelectedImage(null)}>
          <div className="relative max-w-4xl max-h-full">
            <img src={selectedImage} alt="Full size" className="max-w-full max-h-screen object-contain rounded-lg" />
            <button onClick={() => setSelectedImage(null)} className="absolute top-2 right-2 bg-white/20 hover:bg-white/40 text-white rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold transition">✕</button>
            <p className="text-white/60 text-sm text-center mt-3">Click anywhere to close</p>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingDonation && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-screen overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-900">Edit Donation</h2>
              <button onClick={() => setEditingDonation(null)} className="text-gray-400 hover:text-gray-600 transition">
                <FaTimes className="text-2xl" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Title</label>
                <input type="text" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
                  <select value={editForm.category} onChange={(e) => setEditForm({ ...editForm, category: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                    <option value="Men's Clothing">Men's Clothing</option>
                    <option value="Women's Clothing">Women's Clothing</option>
                    <option value="Children's Clothing">Children's Clothing</option>
                    <option value="Winter Wear">Winter Wear</option>
                    <option value="Shoes & Footwear">Shoes & Footwear</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Condition</label>
                  <select value={editForm.condition} onChange={(e) => setEditForm({ ...editForm, condition: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500">
                    <option value="New">New / Unused</option>
                    <option value="Good">Good Condition</option>
                    <option value="Fair">Fair Condition</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Quantity</label>
                  <input type="number" min="1" value={editForm.quantity} onChange={(e) => setEditForm({ ...editForm, quantity: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">City</label>
                  <input type="text" value={editForm.city} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Pickup Address</label>
                <input type="text" value={editForm.pickupAddress} onChange={(e) => setEditForm({ ...editForm, pickupAddress: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Landmark</label>
                <input type="text" value={editForm.landmark} onChange={(e) => setEditForm({ ...editForm, landmark: e.target.value })} className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500" />
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t">
              <button onClick={() => setEditingDonation(null)} className="flex-1 border border-gray-300 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition">Cancel</button>
              <button onClick={handleEditSave} disabled={editLoading} className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2">
                {editLoading ? <><FaSpinner className="animate-spin" /> Saving...</> : <><FaCheck /> Save Changes</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/donor/dashboard" className="flex items-center text-gray-700 hover:text-purple-600 transition">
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">My Donations</h1>
          <p className="text-gray-600 text-lg">Track all your donations and their status</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <FaSpinner className="animate-spin text-purple-600 text-6xl" />
          </div>
        ) : donations.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-gray-200">
            <FaBox className="text-gray-400 text-6xl mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No Donations Yet</h3>
            <p className="text-gray-600 mb-6">You have not posted any donations yet. Start making a difference today!</p>
            <Link to="/donor/post-donation" className="inline-block px-8 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition">
              Post Your First Donation
            </Link>
          </div>
        ) : (
          <div>
            {/* Tab Buttons */}
            <div className="flex flex-wrap gap-3 mb-6">
              <button onClick={() => setActiveTab('all')} className={tabStyle('all')}>
                <FaBox />All ({donations.length})
              </button>
              <button onClick={() => setActiveTab('pending')} className={tabStyle('pending')}>
                <FaClock />Pending ({pendingDonations.length})
              </button>
              <button onClick={() => setActiveTab('scheduled')} className={tabStyle('scheduled')}>
                <FaTruck />Scheduled ({scheduledDonations.length})
              </button>
              <button onClick={() => setActiveTab('collected')} className={tabStyle('collected')}>
                <FaCheckCircle />Collected ({collectedDonations.length})
              </button>
              <button onClick={() => setActiveTab('delivered')} className={tabStyle('delivered')}>
                <FaGift />Delivered ({deliveredDonations.length})
              </button>
            </div>

            {/* Donations List */}
            {filteredDonations.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-md p-12 text-center border border-gray-200">
                <FaBox className="text-gray-300 text-6xl mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-700 mb-2">No donations in this category</h3>
                <p className="text-gray-500">You have no donations with this status yet.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredDonations.map((donation) => (
                  <DonationCard key={donation._id} donation={donation} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyDonations;