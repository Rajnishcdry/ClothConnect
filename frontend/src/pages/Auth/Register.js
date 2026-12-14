import { API_URL } from '../../config';
import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AuthContext } from '../../context/AuthContext';
import { 
  FaHandHoldingHeart, FaUser, FaEnvelope, FaLock, FaUserTag, 
  FaPhone, FaMapMarkerAlt, FaBuilding, FaGlobe, FaSpinner,
  FaCheckCircle, FaTimesCircle, FaUpload, FaFile, FaTrash
} from 'react-icons/fa';

const Register = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    phone: '',
    address: '',
    organizationName: '',
    serviceArea: '',
    skills: '',
  });

  // Document upload state
  const [selectedDocs, setSelectedDocs] = useState([]);   // File objects
  const [docPreviews, setDocPreviews] = useState([]);      // Preview info

  const [loading, setLoading] = useState(false);

  const { 
    name, email, password, confirmPassword, role, 
    phone, address, organizationName, serviceArea, skills 
  } = formData;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Real-time password match check
  const passwordsMatch = () => {
    if (!confirmPassword) return null;
    return password === confirmPassword;
  };

  // Handle document file selection
  const handleDocumentChange = (e) => {
    const files = Array.from(e.target.files);

    if (selectedDocs.length + files.length > 3) {
      toast.error('Maximum 3 documents allowed');
      return;
    }

    for (const file of files) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`File "${file.name}" is too large. Max 10MB.`);
        return;
      }
    }

    setSelectedDocs(prev => [...prev, ...files]);

    // Create preview info for each file
    const newPreviews = files.map(file => ({
      name: file.name,
      size: (file.size / 1024).toFixed(1) + ' KB',
      // For images create a preview URL, for PDFs show icon
      previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      isImage: file.type.startsWith('image/'),
    }));
    setDocPreviews(prev => [...prev, ...newPreviews]);
  };

  // Remove a selected document
  const removeDocument = (index) => {
    setSelectedDocs(prev => prev.filter((_, i) => i !== index));
    setDocPreviews(prev => {
      // Free memory for image previews
      if (prev[index].previewUrl) {
        URL.revokeObjectURL(prev[index].previewUrl);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validations
    if (!name || !email || !password || !role || !phone || !address) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    if (role === 'ngo' && !organizationName) {
      toast.error('Organization name is required for NGOs');
      return;
    }

    if (role === 'ngo' && !serviceArea) {
      toast.error('Service area is required for NGOs');
      return;
    }

    // Require at least 1 document for NGO and Volunteer
    if ((role === 'ngo' || role === 'volunteer') && selectedDocs.length === 0) {
      toast.error('Please upload at least one verification document');
      return;
    }

    setLoading(true);

    try {
      // Use FormData because we are sending files + text together
      const data = new FormData();

      // Append all text fields
      data.append('name', name);
      data.append('email', email);
      data.append('password', password);
      data.append('role', role);
      data.append('phone', phone);
      data.append('address', address);
      data.append('organizationName', organizationName);
      data.append('serviceArea', serviceArea);
      data.append('skills', skills);

      // Append each document file
      selectedDocs.forEach(file => {
        data.append('documents', file);
      });

      // Use fetch instead of axios for FormData
      const response = await fetch(API_URL + '/api/auth/register', {
        method: 'POST',
        // Do NOT set Content-Type — browser sets it automatically for FormData
        body: data,
      });

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.message || 'Registration failed');
        return;
      }

      toast.success(result.message);

      if (role === 'donor') {
        login(result.token, result.user);
        navigate('/donor/dashboard');
      } else {
        toast.info('Your account is pending admin approval.');
        navigate('/login');
      }

    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Registration failed. Please try again.');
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

      <div className="flex-1 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Create Your Account</h2>
            <p className="text-gray-600">Join ClothConnect and start making a difference today</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-200">
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Role Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  I want to register as *
                </label>
                <div className="relative">
                  <FaUserTag className="absolute left-4 top-4 text-gray-400" />
                  <select
                    name="role"
                    value={role}
                    onChange={handleChange}
                    required
                    className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select your role</option>
                    <option value="donor">Donor - I want to donate clothes</option>
                    <option value="ngo">NGO - I represent an organization</option>
                    <option value="volunteer">Volunteer - I want to help</option>
                  </select>
                </div>
              </div>

              {/* Name field — changes label based on role */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    {role === 'ngo' ? 'NGO Representative Name *' : 'Full Name *'}
                  </label>
                  <div className="relative">
                    <FaUser className="absolute left-4 top-4 text-gray-400" />
                    <input
                      type="text"
                      name="name"
                      value={name}
                      onChange={handleChange}
                      placeholder={role === 'ngo' ? 'Representative full name' : 'Enter your full name'}
                      required
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address *</label>
                  <div className="relative">
                    <FaEnvelope className="absolute left-4 top-4 text-gray-400" />
                    <input
                      type="email"
                      name="email"
                      value={email}
                      onChange={handleChange}
                      placeholder="your.email@example.com"
                      required
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
                  <div className="relative">
                    <FaPhone className="absolute left-4 top-4 text-gray-400" />
                    <input
                      type="tel"
                      name="phone"
                      value={phone}
                      onChange={handleChange}
                      placeholder="9812345678"
                      required
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Address *</label>
                  <div className="relative">
                    <FaMapMarkerAlt className="absolute left-4 top-4 text-gray-400" />
                    <input
                      type="text"
                      name="address"
                      value={address}
                      onChange={handleChange}
                      placeholder="Your full address"
                      required
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>
              </div>

              {/* NGO Specific Fields */}
              {role === 'ngo' && (
                <div className="bg-purple-50 p-5 rounded-xl border border-purple-200 space-y-4">
                  <p className="text-purple-800 font-bold text-sm uppercase tracking-wide">
                    NGO Details
                  </p>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Organization Name *
                      </label>
                      <div className="relative">
                        <FaBuilding className="absolute left-4 top-4 text-gray-400" />
                        <input
                          type="text"
                          name="organizationName"
                          value={organizationName}
                          onChange={handleChange}
                          placeholder="Official NGO name"
                          required
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Service Area *
                      </label>
                      <div className="relative">
                        <FaGlobe className="absolute left-4 top-4 text-gray-400" />
                        <input
                          type="text"
                          name="serviceArea"
                          value={serviceArea}
                          onChange={handleChange}
                          placeholder="e.g., Kathmandu, Pokhara"
                          required
                          className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Document Upload for NGO */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Verification Documents *
                      <span className="text-gray-500 font-normal ml-1">
                        (PAN card, Registration certificate — max 3 files, 10MB each)
                      </span>
                    </label>

                    {selectedDocs.length < 3 && (
                      <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-purple-300 rounded-lg cursor-pointer hover:border-purple-500 hover:bg-purple-100 transition">
                        <FaUpload className="text-purple-400 text-2xl mb-2" />
                        <p className="text-sm text-purple-600 font-medium">Click to upload documents</p>
                        <p className="text-xs text-gray-400 mt-1">JPG, PNG, PDF up to 10MB</p>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          multiple
                          onChange={handleDocumentChange}
                          className="hidden"
                        />
                      </label>
                    )}

                    {/* Document Previews */}
                    {docPreviews.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {docPreviews.map((doc, index) => (
                          <div key={index} className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg p-3">
                            {/* Show image thumbnail or PDF icon */}
                            {doc.isImage && doc.previewUrl ? (
                              <img
                                src={doc.previewUrl}
                                alt={doc.name}
                                className="w-12 h-12 object-cover rounded-lg border border-gray-200"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                                <FaFile className="text-red-500 text-xl" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-gray-800 truncate">{doc.name}</p>
                              <p className="text-xs text-gray-500">{doc.size}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeDocument(index)}
                              className="text-red-500 hover:text-red-700 transition p-1"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedDocs.length > 0 && (
                      <p className="text-xs text-gray-500 mt-2">
                        {selectedDocs.length} of 3 documents selected
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Volunteer Specific Fields */}
              {role === 'volunteer' && (
                <div className="bg-blue-50 p-5 rounded-xl border border-blue-200 space-y-4">
                  <p className="text-blue-800 font-bold text-sm uppercase tracking-wide">
                    Volunteer Details
                  </p>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Skills
                      <span className="text-gray-400 font-normal ml-1">(optional)</span>
                    </label>
                    <div className="relative">
                      <FaUserTag className="absolute left-4 top-4 text-gray-400" />
                      <input
                        type="text"
                        name="skills"
                        value={skills}
                        onChange={handleChange}
                        placeholder="e.g., Collection, Distribution, Event Management"
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  {/* Document Upload for Volunteer */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Identity Document *
                      <span className="text-gray-500 font-normal ml-1">
                        (Citizenship card, National ID — max 3 files, 10MB each)
                      </span>
                    </label>

                    {selectedDocs.length < 3 && (
                      <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-blue-300 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-100 transition">
                        <FaUpload className="text-blue-400 text-2xl mb-2" />
                        <p className="text-sm text-blue-600 font-medium">Click to upload identity document</p>
                        <p className="text-xs text-gray-400 mt-1">JPG, PNG, PDF up to 10MB</p>
                        <input
                          type="file"
                          accept="image/*,.pdf"
                          multiple
                          onChange={handleDocumentChange}
                          className="hidden"
                        />
                      </label>
                    )}

                    {/* Document Previews */}
                    {docPreviews.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {docPreviews.map((doc, index) => (
                          <div key={index} className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg p-3">
                            {doc.isImage && doc.previewUrl ? (
                              <img
                                src={doc.previewUrl}
                                alt={doc.name}
                                className="w-12 h-12 object-cover rounded-lg border border-gray-200"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                                <FaFile className="text-red-500 text-xl" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-gray-800 truncate">{doc.name}</p>
                              <p className="text-xs text-gray-500">{doc.size}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeDocument(index)}
                              className="text-red-500 hover:text-red-700 transition p-1"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {selectedDocs.length > 0 && (
                      <p className="text-xs text-gray-500 mt-2">
                        {selectedDocs.length} of 3 documents selected
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Password Fields */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Password *</label>
                  <div className="relative">
                    <FaLock className="absolute left-4 top-4 text-gray-400" />
                    <input
                      type="password"
                      name="password"
                      value={password}
                      onChange={handleChange}
                      placeholder="At least 6 characters"
                      required
                      className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  {password && password.length < 6 && (
                    <p className="text-red-500 text-xs mt-1">
                      Password must be at least 6 characters
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <FaLock className="absolute left-4 top-4 text-gray-400" />
                    <input
                      type="password"
                      name="confirmPassword"
                      value={confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter your password"
                      required
                      className={`w-full pl-12 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-2 transition ${
                        passwordsMatch() === null
                          ? 'border-gray-300 focus:ring-purple-500'
                          : passwordsMatch()
                          ? 'border-green-400 focus:ring-green-500'
                          : 'border-red-400 focus:ring-red-500'
                      }`}
                    />
                    {passwordsMatch() !== null && (
                      <div className="absolute right-3 top-4">
                        {passwordsMatch() ? (
                          <FaCheckCircle className="text-green-500 text-lg" />
                        ) : (
                          <FaTimesCircle className="text-red-500 text-lg" />
                        )}
                      </div>
                    )}
                  </div>
                  {passwordsMatch() === false && (
                    <p className="text-red-500 text-xs mt-1 flex items-center">
                      <FaTimesCircle className="mr-1" /> Passwords do not match
                    </p>
                  )}
                  {passwordsMatch() === true && (
                    <p className="text-green-500 text-xs mt-1 flex items-center">
                      <FaCheckCircle className="mr-1" /> Passwords match
                    </p>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || passwordsMatch() === false}
                className="w-full bg-purple-600 text-white font-bold py-4 rounded-lg hover:bg-purple-700 transition shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {loading ? (
                  <>
                    <FaSpinner className="animate-spin mr-2" />
                    {(role === 'ngo' || role === 'volunteer') && selectedDocs.length > 0
                      ? 'Uploading documents & creating account...'
                      : 'Creating Account...'}
                  </>
                ) : (
                  'Create Account'
                )}
              </button>

              <p className="text-center text-gray-600 mt-4">
                Already have an account?{' '}
                <Link to="/login" className="text-purple-600 font-semibold hover:text-purple-700 transition">
                  Login here
                </Link>
              </p>

            </form>
          </div>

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

export default Register;