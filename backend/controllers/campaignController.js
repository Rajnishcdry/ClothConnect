// backend/controllers/campaignController.js
const Campaign = require("../models/Campaign");
const Transaction = require("../models/Transaction");
const axios = require("axios");

// -----------------------------------------------
// @route   POST /api/campaigns
// @desc    NGO creates a new fundraising campaign
// @access  NGO only
// -----------------------------------------------
const createCampaign = async (req, res) => {
  try {
    const { title, description, targetAmount, endDate } = req.body;

    if (!title || !description || !targetAmount || !endDate) {
      return res
        .status(400)
        .json({ message: "Please fill all required fields." });
    }

    if (targetAmount < 100) {
      return res
        .status(400)
        .json({ message: "Target amount must be at least Rs. 100." });
    }

    const campaign = new Campaign({
      createdBy: req.user.id,
      title,
      description,
      targetAmount,
      endDate,
    });

    await campaign.save();

    return res.status(201).json({
      message: "Campaign created successfully!",
      campaign,
    });
  } catch (error) {
    console.error("Create Campaign Error:", error.message);
    return res.status(500).json({ message: "Server error. Please try again." });
  }
};

// -----------------------------------------------
// @route   GET /api/campaigns
// @desc    Get all active campaigns
// @access  Public (any logged in user)
// -----------------------------------------------
const getAllCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ status: "Active" })
      .populate("createdBy", "name organizationName")
      .sort({ createdAt: -1 });

    return res.status(200).json({ campaigns });
  } catch (error) {
    console.error("Get Campaigns Error:", error.message);
    return res.status(500).json({ message: "Server error. Please try again." });
  }
};

// -----------------------------------------------
// @route   POST /api/campaigns/:id/initiate
// @desc    Initiate Khalti payment
// @access  Any logged in user
// -----------------------------------------------
const initiatePayment = async (req, res) => {
  try {
    const { amount } = req.body;
    const campaignId = req.params.id;

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found." });
    }

    // Initiate payment with Khalti
    const response = await axios.post(
      "https://dev.khalti.com/api/v2/epayment/initiate/",
      {
        return_url: `${process.env.FRONTEND_URL || "http://localhost:3000"}/campaigns/payment-success`,
        website_url: process.env.FRONTEND_URL || "http://localhost:3000",
        amount: amount, // in paisa
        purchase_order_id: campaignId,
        purchase_order_name: campaign.title,
        customer_info: {
          name: req.user.name,
          email: req.user.email,
        },
      },
      {
        headers: {
          Authorization: "Key " + process.env.KHALTI_SECRET_KEY,
        },
      },
    );

    return res.status(200).json({
      payment_url: response.data.payment_url,
      pidx: response.data.pidx,
    });
  } catch (error) {
    console.error(
      "Initiate Payment Error:",
      error.response?.data || error.message,
    );
    return res.status(500).json({ message: "Failed to initiate payment." });
  }
};

// -----------------------------------------------
// @route   GET /api/campaigns/payment-verify
// @desc    Verify Khalti payment after redirect
// @access  Any logged in user
// -----------------------------------------------
const verifyPayment = async (req, res) => {
  try {
    const { pidx, purchase_order_id, amount, transaction_id } = req.query;

    // Verify with Khalti
    const response = await axios.post(
      "https://dev.khalti.com/api/v2/epayment/lookup/",
      { pidx },
      {
        headers: {
          Authorization: "Key " + process.env.KHALTI_SECRET_KEY,
        },
      },
    );

    if (response.data.status === "Completed") {
      const amountInNPR = amount / 100;

      // Find campaign and update
      const campaign = await Campaign.findById(purchase_order_id);
      if (campaign) {
        // Check if already recorded
        const existing = await Transaction.findOne({ khaltiToken: pidx });
        if (!existing) {
          const transaction = new Transaction({
            donor: req.user.id,
            campaign: purchase_order_id,
            amount: amountInNPR,
            khaltiToken: pidx,
            khaltiTransactionId: transaction_id || "",
            status: "Completed",
          });
          await transaction.save();

          campaign.collectedAmount += amountInNPR;
          campaign.supporterCount += 1;
          if (campaign.collectedAmount >= campaign.targetAmount) {
            campaign.status = "Fulfilled";
          }
          await campaign.save();
        }
      }

      return res
        .status(200)
        .json({ message: "Payment verified successfully!" });
    } else {
      return res.status(400).json({ message: "Payment not completed." });
    }
  } catch (error) {
    console.error(
      "Verify Payment Error:",
      error.response?.data || error.message,
    );
    return res.status(500).json({ message: "Payment verification failed." });
  }
};
// -----------------------------------------------
// @route   GET /api/campaigns/ngo
// @desc    Get campaigns created by logged in NGO
// @access  NGO only
// -----------------------------------------------
const getNGOCampaigns = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ createdBy: req.user.id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({ campaigns });
  } catch (error) {
    console.error("Get NGO Campaigns Error:", error.message);
    return res.status(500).json({ message: "Server error. Please try again." });
  }
};

// -----------------------------------------------
// @route   POST /api/campaigns/:id/donate
// @desc    Verify Khalti payment and record donation
// @access  Any logged in user (donor, volunteer)
// -----------------------------------------------
const donateToCampaign = async (req, res) => {
  try {
    const { token, amount } = req.body;
    const campaignId = req.params.id;

    if (!token || !amount) {
      return res
        .status(400)
        .json({ message: "Payment token and amount are required." });
    }

    // Find campaign
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ message: "Campaign not found." });
    }

    if (campaign.status !== "Active") {
      return res
        .status(400)
        .json({ message: "This campaign is no longer active." });
    }

    // Verify payment with Khalti API
    // Amount in Khalti is in paisa (1 NPR = 100 paisa)
    const verifyResponse = await axios.post(
      "https://dev.khalti.com/api/v2/payment/verify/",
      {
        token: token,
        amount: amount, // amount in paisa
      },
      {
        headers: {
          Authorization: "Key " + process.env.KHALTI_SECRET_KEY,
        },
      },
    );

    // If verification successful
    if (verifyResponse.data) {
      // Amount in NPR (convert from paisa)
      const amountInNPR = amount / 100;

      // Record transaction
      const transaction = new Transaction({
        donor: req.user.id,
        campaign: campaignId,
        amount: amountInNPR,
        khaltiToken: token,
        khaltiTransactionId: verifyResponse.data.idx || "",
        status: "Completed",
      });

      await transaction.save();

      // Update campaign collected amount and supporter count
      campaign.collectedAmount += amountInNPR;
      campaign.supporterCount += 1;

      // Check if campaign is fulfilled
      if (campaign.collectedAmount >= campaign.targetAmount) {
        campaign.status = "Fulfilled";
      }

      await campaign.save();

      return res.status(200).json({
        message: "Payment successful! Thank you for your donation.",
        transaction,
        campaign,
      });
    }
  } catch (error) {
    console.error("Donate Error:", error.message);

    // If Khalti verification failed
    if (error.response && error.response.status === 400) {
      return res
        .status(400)
        .json({ message: "Payment verification failed. Please try again." });
    }

    return res.status(500).json({ message: "Server error. Please try again." });
  }
};

// -----------------------------------------------
// @route   GET /api/campaigns/:id/transactions
// @desc    Get all transactions for a campaign
// @access  NGO only
// -----------------------------------------------
const getCampaignTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ campaign: req.params.id })
      .populate("donor", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ transactions });
  } catch (error) {
    console.error("Get Transactions Error:", error.message);
    return res.status(500).json({ message: "Server error. Please try again." });
  }
};

module.exports = {
  createCampaign,
  getAllCampaigns,
  getNGOCampaigns,
  donateToCampaign,
  getCampaignTransactions,
  initiatePayment,
  verifyPayment,
};
