import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FaHandHoldingHeart, 
  FaUsers, 
  FaBox, 
  FaRecycle, 
  FaHeart,
  FaTruck,
  FaGift,
  FaCheckCircle,
  FaArrowRight,
  FaPhone,
  FaEnvelope
} from 'react-icons/fa';

const HomePage = () => {
  return (
    <div className="min-h-screen bg-white">
      
      {/* Navigation Bar */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <FaHandHoldingHeart className="text-purple-600 text-4xl mr-3" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">ClothConnect</h1>
                <p className="text-sm text-gray-600">Connecting Hearts Through Clothes</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="px-6 py-2 text-purple-600 font-semibold hover:text-purple-700 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-6 py-2 bg-purple-600 text-white font-semibold rounded-lg hover:bg-purple-700 transition shadow-lg"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-purple-600 via-blue-600 to-indigo-700 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Share Warmth,<br />Spread Happiness
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
              Join Nepal's first digital platform connecting clothing donors with communities in need. 
              Together, we can reduce poverty and textile waste.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 flex-wrap">
  <Link
    to="/register"
    className="inline-flex items-center px-8 py-4 bg-white text-purple-600 font-bold text-lg rounded-lg hover:bg-gray-100 transition shadow-xl"
  >
    Donate Now
    <FaArrowRight className="ml-2" />
  </Link>
  <Link
    to="/login"
    className="inline-flex items-center px-8 py-4 bg-purple-800 text-white font-bold text-lg rounded-lg hover:bg-purple-900 transition shadow-xl"
  >
    I'm an NGO
    <FaArrowRight className="ml-2" />
  </Link>
  <Link
    to="/register"
    className="inline-flex items-center px-8 py-4 bg-green-500 text-white font-bold text-lg rounded-lg hover:bg-green-600 transition shadow-xl"
  >
    Become a Volunteer
    <FaArrowRight className="ml-2" />
  </Link>
</div>
          </div>
        </div>
      </section>

      {/* Impact Statistics */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
                <FaUsers className="text-purple-600 text-3xl" />
              </div>
              <h3 className="text-4xl font-bold text-gray-900 mb-2">20.27%</h3>
              <p className="text-gray-600">of Nepalis live below poverty line</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <FaBox className="text-blue-600 text-3xl" />
              </div>
              <h3 className="text-4xl font-bold text-gray-900 mb-2">1000+</h3>
              <p className="text-gray-600">Clothes donated and counting</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <FaHeart className="text-green-600 text-3xl" />
              </div>
              <h3 className="text-4xl font-bold text-gray-900 mb-2">500+</h3>
              <p className="text-gray-600">Families helped</p>
            </div>
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
                <FaRecycle className="text-orange-600 text-3xl" />
              </div>
              <h3 className="text-4xl font-bold text-gray-900 mb-2">200kg</h3>
              <p className="text-gray-600">Textile waste recycled</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">How ClothConnect Works</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              A simple, transparent process to connect donors with those in need
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {/* Step 1 */}
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-purple-600 text-white rounded-full mb-6 text-2xl font-bold">
                1
              </div>
              <div className="mb-4">
                <FaBox className="text-purple-600 text-5xl mx-auto mb-4" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Post Your Donation</h3>
              <p className="text-gray-600">
                Register and upload details of clothes you want to donate with photos, condition, and pickup location.
              </p>
            </div>

            {/* Step 2 */}
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 text-white rounded-full mb-6 text-2xl font-bold">
                2
              </div>
              <div className="mb-4">
                <FaTruck className="text-blue-600 text-5xl mx-auto mb-4" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">NGO Schedules Pickup</h3>
              <p className="text-gray-600">
                Verified NGOs view your donation and schedule a convenient pickup time from your doorstep.
              </p>
            </div>

            {/* Step 3 */}
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-green-600 text-white rounded-full mb-6 text-2xl font-bold">
                3
              </div>
              <div className="mb-4">
                <FaGift className="text-green-600 text-5xl mx-auto mb-4" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Clothes Reach Those in Need</h3>
              <p className="text-gray-600">
                Your donation is distributed to communities in need, and you receive a digital certificate of appreciation.
              </p>
            </div>
          </div>
        </div>
      </section>

        {/* Who Can Join Section */}
<section className="py-20 bg-gray-50">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div className="text-center mb-16">
      <h2 className="text-4xl font-bold text-gray-900 mb-4">Who Can Join ClothConnect?</h2>
      <p className="text-xl text-gray-600 max-w-2xl mx-auto">
        Everyone has a role to play in making Nepal a better place
      </p>
    </div>

    <div className="grid md:grid-cols-3 gap-8">

      {/* Donor Card */}
      <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition p-8 border-t-4 border-purple-600 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-purple-100 rounded-full mb-6">
          <FaHeart className="text-purple-600 text-4xl" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Donor</h3>
        <p className="text-gray-600 mb-6">
          Have unused clothes? Post them on ClothConnect and let verified NGOs collect them 
          from your doorstep. Track your donation and receive a digital certificate.
        </p>
        <ul className="text-left space-y-2 mb-8">
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-purple-500 mr-2 flex-shrink-0" />
            Post clothes with photos
          </li>
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-purple-500 mr-2 flex-shrink-0" />
            Get doorstep pickup
          </li>
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-purple-500 mr-2 flex-shrink-0" />
            Track donation status
          </li>
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-purple-500 mr-2 flex-shrink-0" />
            Receive digital certificate
          </li>
        </ul>
        <Link
          to="/register"
          className="inline-flex items-center px-6 py-3 bg-purple-600 text-white font-bold rounded-lg hover:bg-purple-700 transition w-full justify-center"
        >
          Register as Donor
          <FaArrowRight className="ml-2" />
        </Link>
      </div>

      {/* NGO Card */}
      <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition p-8 border-t-4 border-blue-600 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-100 rounded-full mb-6">
          <FaTruck className="text-blue-600 text-4xl" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">NGO / Organization</h3>
        <p className="text-gray-600 mb-6">
          Register your organization, get verified by admin, and start collecting donations 
          from your area to distribute to communities in need.
        </p>
        <ul className="text-left space-y-2 mb-8">
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-blue-500 mr-2 flex-shrink-0" />
            View available donations
          </li>
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-blue-500 mr-2 flex-shrink-0" />
            Schedule bulk pickups
          </li>
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-blue-500 mr-2 flex-shrink-0" />
            Manage volunteers
          </li>
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-blue-500 mr-2 flex-shrink-0" />
            Create fundraising campaigns
          </li>
        </ul>
        <Link
          to="/register"
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition w-full justify-center"
        >
          Register as NGO
          <FaArrowRight className="ml-2" />
        </Link>
      </div>

      {/* Volunteer Card */}
      <div className="bg-white rounded-2xl shadow-md hover:shadow-xl transition p-8 border-t-4 border-green-600 text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
          <FaUsers className="text-green-600 text-4xl" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-3">Volunteer</h3>
        <p className="text-gray-600 mb-6">
          Want to help your community? Join as a volunteer to assist NGOs in collecting 
          and distributing clothes. Track your hours and earn digital certificates.
        </p>
        <ul className="text-left space-y-2 mb-8">
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-green-500 mr-2 flex-shrink-0" />
            Join collection drives
          </li>
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-green-500 mr-2 flex-shrink-0" />
            Help distribute clothes
          </li>
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-green-500 mr-2 flex-shrink-0" />
            Track volunteer hours
          </li>
          <li className="flex items-center text-gray-600 text-sm">
            <FaCheckCircle className="text-green-500 mr-2 flex-shrink-0" />
            Earn digital certificate
          </li>
        </ul>
        <Link
          to="/register"
          className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition w-full justify-center"
        >
          Become a Volunteer
          <FaArrowRight className="ml-2" />
        </Link>
      </div>

    </div>
  </div>
</section>

{/* Why Donate Through ClothConnect */}
      {/* Why Donate Through ClothConnect */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Why Choose ClothConnect?</h2>
            <p className="text-xl text-gray-600">Transparent, efficient, and impactful</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition">
              <FaCheckCircle className="text-purple-600 text-4xl mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">Verified NGOs Only</h3>
              <p className="text-gray-600">
                All NGOs are verified by admin before they can collect donations, ensuring your clothes reach the right hands.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition">
              <FaCheckCircle className="text-blue-600 text-4xl mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">Track Your Donation</h3>
              <p className="text-gray-600">
                Real-time status updates from Pending → Scheduled → Collected → Delivered. Full transparency guaranteed.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition">
              <FaCheckCircle className="text-green-600 text-4xl mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">Doorstep Pickup</h3>
              <p className="text-gray-600">
                No need to visit NGO offices. Schedule a pickup and donate from the comfort of your home.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition">
              <FaCheckCircle className="text-orange-600 text-4xl mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">Environmental Impact</h3>
              <p className="text-gray-600">
                Reduce textile waste by ensuring unusable clothes are sent to recycling partners instead of landfills.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition">
              <FaCheckCircle className="text-pink-600 text-4xl mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">Digital Certificates</h3>
              <p className="text-gray-600">
                Receive appreciation certificates for every successful donation and get recognized on our Wall of Heroes.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md hover:shadow-xl transition">
              <FaCheckCircle className="text-indigo-600 text-4xl mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-3">Free Service</h3>
              <p className="text-gray-600">
                100% free for donors. No hidden charges, no fees. Just pure giving from your heart.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-gradient-to-r from-purple-600 to-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Make a Difference?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Join hundreds of donors making Nepal a better place, one donation at a time.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center px-10 py-4 bg-white text-purple-600 font-bold text-lg rounded-lg hover:bg-gray-100 transition shadow-xl"
          >
            Start Donating Today
            <FaArrowRight className="ml-3" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <FaHandHoldingHeart className="text-purple-400 text-3xl mr-2" />
                <h3 className="text-xl font-bold">ClothConnect</h3>
              </div>
              <p className="text-gray-400">
                Connecting hearts through clothes. Making Nepal a better place, one donation at a time.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link to="/register" className="text-gray-400 hover:text-white transition">Donate Now</Link></li>
                <li><Link to="/login" className="text-gray-400 hover:text-white transition">Login</Link></li>
                <li><Link to="/register" className="text-gray-400 hover:text-white transition">Register as NGO</Link></li>
                <li><Link to="/register" className="text-gray-400 hover:text-white transition">Become a Volunteer</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-4">Contact Us</h3>
              <ul className="space-y-2">
                <li className="flex items-center text-gray-400">
                  <FaPhone className="mr-2" />
                  +977 9812345678
                </li>
                <li className="flex items-center text-gray-400">
                  <FaEnvelope className="mr-2" />
                  info@clothconnect.org
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2026 ClothConnect. All rights reserved. | Built with ❤️ for Nepal</p>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default HomePage;