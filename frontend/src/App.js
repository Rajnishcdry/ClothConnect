import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AuthProvider from './context/AuthContext';

// Pages
import HomePage from './pages/Public/HomePage';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import DonorDashboard from './pages/Donor/DonorDashboard';
import PostDonation from './pages/Donor/PostDonation';
import MyDonations from './pages/Donor/MyDonations';
import AdminDashboard from './pages/Admin/AdminDashboard';
import NGODashboard from './pages/NGO/NGODashboard';
import DonationDetails from './pages/NGO/DonationDetails';
import VolunteerDashboard from './pages/Volunteer/VolunteerDashboard';
import CampaignsPage from './pages/Campaigns/CampaignsPage';
import PaymentSuccess from './pages/Campaigns/PaymentSuccess';
import ForgotPassword from './pages/Auth/ForgotPassword';
import ResetPassword from './pages/Auth/ResetPassword';



function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/donor/dashboard" element={<DonorDashboard />} />
            <Route path="/donor/post-donation" element={<PostDonation />} />
            <Route path="/donor/my-donations" element={<MyDonations />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/ngo/dashboard" element={<NGODashboard />} />
            <Route path="/ngo/donation/:id" element={<DonationDetails />} />
            <Route path="/volunteer/dashboard" element={<VolunteerDashboard />} />
            <Route path="/campaigns" element={<CampaignsPage />} />
            <Route path="/campaigns/payment-success" element={<PaymentSuccess />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />

          </Routes>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={true}
            closeOnClick
            pauseOnHover
            theme="colored"
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;