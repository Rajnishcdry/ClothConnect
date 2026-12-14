import { API_URL } from '../../config';
import React, { useEffect, useContext } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import { FaCheckCircle, FaSpinner } from 'react-icons/fa';

const PaymentSuccess = () => {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    verifyPayment();
  }, []);

  const verifyPayment = async () => {
    try {
      const pidx = searchParams.get('pidx');
      const purchase_order_id = searchParams.get('purchase_order_id');
      const amount = searchParams.get('amount');
      const transaction_id = searchParams.get('transaction_id');

      await axios.get(
        API_URL + '/api/campaigns/payment-verify?' +
        'pidx=' + pidx +
        '&purchase_order_id=' + purchase_order_id +
        '&amount=' + amount +
        '&transaction_id=' + transaction_id,
        { headers: { Authorization: 'Bearer ' + token } }
      );

      toast.success('Payment successful! Thank you for your donation!');
    } catch (error) {
      toast.error('Payment verification failed.');
    } finally {
      // Redirect to campaigns after 3 seconds
      setTimeout(() => navigate('/campaigns'), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-12 text-center max-w-md">
        <FaCheckCircle className="text-green-500 text-7xl mx-auto mb-6" />
        <h2 className="text-3xl font-bold text-gray-900 mb-4">
          Payment Successful!
        </h2>
        <p className="text-gray-600 mb-4">
          Thank you for your generous donation to ClothConnect Nepal!
        </p>
        <p className="text-gray-400 text-sm">
          Redirecting you back to campaigns...
        </p>
        <FaSpinner className="animate-spin text-purple-600 text-3xl mx-auto mt-4" />
      </div>
    </div>
  );
};

export default PaymentSuccess;