// backend/utils/emailService.js
const nodemailer = require('nodemailer');

// Create transporter using Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── Helper function to send email ───
const sendEmail = async (to, subject, htmlContent) => {
  try {
    await transporter.sendMail({
      from: '"ClothConnect Nepal" <' + process.env.EMAIL_USER + '>',
      to: to,
      subject: subject,
      html: htmlContent,
    });
    console.log('Email sent to:', to);
    return true;
  } catch (error) {
    console.error('Email send error:', error.message);
    return false;
  }
};

// ─────────────────────────────────────────────
// EMAIL TEMPLATES
// ─────────────────────────────────────────────

// Base HTML wrapper for all emails
const emailWrapper = (content) => {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9fafb;">
      <div style="background-color: white; border-radius: 12px; padding: 30px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
        
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #f3f4f6;">
          <h1 style="color: #7c3aed; margin: 0; font-size: 24px;">ClothConnect</h1>
          <p style="color: #6b7280; margin: 5px 0 0 0; font-size: 14px;">Connecting Hearts Through Clothes</p>
        </div>

        <!-- Content -->
        ${content}

        <!-- Footer -->
        <div style="margin-top: 30px; padding-top: 20px; border-top: 2px solid #f3f4f6; text-align: center;">
          <p style="color: #9ca3af; font-size: 12px; margin: 0;">
            This email was sent by ClothConnect Nepal.<br/>
            Please do not reply to this email.
          </p>
        </div>

      </div>
    </div>
  `;
};

// ── 1. NGO Registration Pending ──
const sendNGORegistrationEmail = async (ngoEmail, ngoName, organizationName) => {
  const content = `
    <h2 style="color: #1f2937; margin-bottom: 10px;">Registration Received!</h2>
    <p style="color: #4b5563;">Dear <strong>${ngoName}</strong>,</p>
    <p style="color: #4b5563;">
      Thank you for registering <strong>${organizationName}</strong> on ClothConnect. 
      Your application has been received and is currently under review.
    </p>
    <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <p style="color: #92400e; margin: 0; font-weight: bold;">⏳ Pending Approval</p>
      <p style="color: #92400e; margin: 8px 0 0 0;">
        Our admin team will review your documents and approve your account within 2-3 business days.
        You will receive another email once your account is approved.
      </p>
    </div>
    <p style="color: #4b5563;">
      If you have any questions, please contact us at 
      <a href="mailto:${process.env.EMAIL_USER}" style="color: #7c3aed;">${process.env.EMAIL_USER}</a>
    </p>
  `;
  return await sendEmail(ngoEmail, 'ClothConnect - NGO Registration Received', emailWrapper(content));
};

// ── 2. NGO Approved ──
const sendNGOApprovedEmail = async (ngoEmail, ngoName, organizationName) => {
  const content = `
    <h2 style="color: #059669; margin-bottom: 10px;">🎉 Your NGO Account is Approved!</h2>
    <p style="color: #4b5563;">Dear <strong>${ngoName}</strong>,</p>
    <p style="color: #4b5563;">
      Great news! <strong>${organizationName}</strong> has been verified and approved on ClothConnect.
    </p>
    <div style="background-color: #d1fae5; border-left: 4px solid #059669; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <p style="color: #065f46; margin: 0; font-weight: bold;">✅ Account Active</p>
      <p style="color: #065f46; margin: 8px 0 0 0;">
        You can now log in and start viewing donations, scheduling pickups, and managing volunteers.
      </p>
    </div>
    <div style="text-align: center; margin: 25px 0;">
      <a href="${process.env.FRONTEND_URL || "http://localhost:3000"}/login" 
         style="background-color: #7c3aed; color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
        Login to Dashboard
      </a>
    </div>
  `;
  return await sendEmail(ngoEmail, 'ClothConnect - NGO Account Approved!', emailWrapper(content));
};

// ── 3. NGO Rejected ──
const sendNGORejectedEmail = async (ngoEmail, ngoName, organizationName) => {
  const content = `
    <h2 style="color: #dc2626; margin-bottom: 10px;">Application Status Update</h2>
    <p style="color: #4b5563;">Dear <strong>${ngoName}</strong>,</p>
    <p style="color: #4b5563;">
      We regret to inform you that the registration for <strong>${organizationName}</strong> 
      on ClothConnect has not been approved at this time.
    </p>
    <div style="background-color: #fee2e2; border-left: 4px solid #dc2626; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <p style="color: #991b1b; margin: 0; font-weight: bold;">❌ Application Not Approved</p>
      <p style="color: #991b1b; margin: 8px 0 0 0;">
        This may be due to incomplete or invalid documentation. 
        You are welcome to register again with proper documents.
      </p>
    </div>
    <p style="color: #4b5563;">
      If you have any questions, please contact us at 
      <a href="mailto:${process.env.EMAIL_USER}" style="color: #7c3aed;">${process.env.EMAIL_USER}</a>
    </p>
  `;
  return await sendEmail(ngoEmail, 'ClothConnect - NGO Application Status', emailWrapper(content));
};

// ── 4. Volunteer Registration Pending ──
const sendVolunteerRegistrationEmail = async (volunteerEmail, volunteerName) => {
  const content = `
    <h2 style="color: #1f2937; margin-bottom: 10px;">Thank You for Volunteering!</h2>
    <p style="color: #4b5563;">Dear <strong>${volunteerName}</strong>,</p>
    <p style="color: #4b5563;">
      Thank you for signing up as a volunteer on ClothConnect. 
      Your application is currently under review by our admin team.
    </p>
    <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <p style="color: #92400e; margin: 0; font-weight: bold;">⏳ Pending Approval</p>
      <p style="color: #92400e; margin: 8px 0 0 0;">
        We will verify your identity documents and approve your account soon.
        You will receive an email once approved.
      </p>
    </div>
  `;
  return await sendEmail(volunteerEmail, 'ClothConnect - Volunteer Registration Received', emailWrapper(content));
};

// ── 5. Volunteer Approved ──
const sendVolunteerApprovedEmail = async (volunteerEmail, volunteerName) => {
  const content = `
    <h2 style="color: #059669; margin-bottom: 10px;">🎉 Welcome to the Team!</h2>
    <p style="color: #4b5563;">Dear <strong>${volunteerName}</strong>,</p>
    <p style="color: #4b5563;">
      Your volunteer account on ClothConnect has been approved! 
      You can now log in and start helping communities in need.
    </p>
    <div style="background-color: #d1fae5; border-left: 4px solid #059669; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <p style="color: #065f46; margin: 0; font-weight: bold;">✅ Account Active</p>
      <p style="color: #065f46; margin: 8px 0 0 0;">
        You can now view and accept tasks posted by NGOs. 
        Thank you for making a difference!
      </p>
    </div>
    <div style="text-align: center; margin: 25px 0;">
      <a href="${process.env.FRONTEND_URL || "http://localhost:3000"}/login" 
         style="background-color: #7c3aed; color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
        Login to Dashboard
      </a>
    </div>
  `;
  return await sendEmail(volunteerEmail, 'ClothConnect - Volunteer Account Approved!', emailWrapper(content));
};

// ── 6. Donor - Donation Posted Confirmation ──
const sendDonationPostedEmail = async (donorEmail, donorName, donationTitle) => {
  const content = `
    <h2 style="color: #1f2937; margin-bottom: 10px;">Donation Posted Successfully!</h2>
    <p style="color: #4b5563;">Dear <strong>${donorName}</strong>,</p>
    <p style="color: #4b5563;">
      Your donation <strong>"${donationTitle}"</strong> has been posted successfully on ClothConnect.
    </p>
    <div style="background-color: #ede9fe; border-left: 4px solid #7c3aed; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <p style="color: #5b21b6; margin: 0; font-weight: bold;">📦 What happens next?</p>
      <ul style="color: #5b21b6; margin: 8px 0 0 0; padding-left: 20px;">
        <li>A verified NGO in your area will review your donation</li>
        <li>They will schedule a pickup date</li>
        <li>You will receive an email when pickup is scheduled</li>
        <li>Your donation status will update from Pending → Scheduled → Collected → Delivered</li>
      </ul>
    </div>
    <p style="color: #4b5563;">Thank you for your generosity! You are making a real difference.</p>
  `;
  return await sendEmail(donorEmail, 'ClothConnect - Donation Posted Successfully', emailWrapper(content));
};

// ── 7. Donor - Pickup Scheduled ──
const sendPickupScheduledEmail = async (donorEmail, donorName, donationTitle, pickupDate, ngoName) => {
  const content = `
    <h2 style="color: #1f2937; margin-bottom: 10px;">Pickup Scheduled!</h2>
    <p style="color: #4b5563;">Dear <strong>${donorName}</strong>,</p>
    <p style="color: #4b5563;">
      Great news! A pickup has been scheduled for your donation <strong>"${donationTitle}"</strong>.
    </p>
    <div style="background-color: #dbeafe; border-left: 4px solid #2563eb; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <p style="color: #1e40af; margin: 0; font-weight: bold;">🚛 Pickup Details</p>
      <p style="color: #1e40af; margin: 8px 0 0 0;">
        <strong>Pickup Date:</strong> ${new Date(pickupDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}<br/>
        <strong>NGO:</strong> ${ngoName}
      </p>
    </div>
    <p style="color: #4b5563;">
      Please make sure the clothes are ready and accessible on the pickup date. 
      You will receive another email once your donation is collected.
    </p>
  `;
  return await sendEmail(donorEmail, 'ClothConnect - Pickup Scheduled for Your Donation', emailWrapper(content));
};

// ── 8. Donor - Donation Delivered ──
const sendDonationDeliveredEmail = async (donorEmail, donorName, donationTitle) => {
  const content = `
    <h2 style="color: #059669; margin-bottom: 10px;">🎉 Your Donation Was Delivered!</h2>
    <p style="color: #4b5563;">Dear <strong>${donorName}</strong>,</p>
    <p style="color: #4b5563;">
      We are happy to inform you that your donation <strong>"${donationTitle}"</strong> 
      has been successfully delivered to people in need!
    </p>
    <div style="background-color: #d1fae5; border-left: 4px solid #059669; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <p style="color: #065f46; margin: 0; font-weight: bold;">❤️ Your Impact</p>
      <p style="color: #065f46; margin: 8px 0 0 0;">
        Because of your generosity, families in need now have clothes to wear. 
        You are a true ClothConnect hero!
      </p>
    </div>
    <p style="color: #4b5563;">
      Thank you for being part of the ClothConnect community. 
      We hope you will continue to donate and make a difference!
    </p>
    <div style="text-align: center; margin: 25px 0;">
      <a href="${process.env.FRONTEND_URL || "http://localhost:3000"}/donor/post-donation" 
         style="background-color: #7c3aed; color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
        Donate Again
      </a>
    </div>
  `;
  return await sendEmail(donorEmail, 'ClothConnect - Your Donation Was Delivered!', emailWrapper(content));
};

// ── 9. Volunteer - Task Accepted ──
const sendTaskAcceptedEmail = async (volunteerEmail, volunteerName, taskTitle, taskDate, taskLocation, ngoName) => {
  const content = `
    <h2 style="color: #1f2937; margin-bottom: 10px;">Task Accepted!</h2>
    <p style="color: #4b5563;">Dear <strong>${volunteerName}</strong>,</p>
    <p style="color: #4b5563;">
      You have successfully accepted the task <strong>"${taskTitle}"</strong> on ClothConnect.
    </p>
    <div style="background-color: #ede9fe; border-left: 4px solid #7c3aed; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <p style="color: #5b21b6; margin: 0; font-weight: bold;">📋 Task Details</p>
      <p style="color: #5b21b6; margin: 8px 0 0 0;">
        <strong>Task:</strong> ${taskTitle}<br/>
        <strong>Date:</strong> ${new Date(taskDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}<br/>
        <strong>Location:</strong> ${taskLocation}<br/>
        <strong>NGO:</strong> ${ngoName}
      </p>
    </div>
    <p style="color: #4b5563;">
      Please be present at the location on the scheduled date. 
      After completing the task, mark it as completed in your dashboard.
    </p>
    <p style="color: #4b5563;">Thank you for volunteering with ClothConnect!</p>
  `;
  return await sendEmail(volunteerEmail, 'ClothConnect - Task Accepted Confirmation', emailWrapper(content));
};

// ── 10. Forgot Password Reset Link ──
const sendPasswordResetEmail = async (userEmail, userName, resetLink) => {
  const content = `
    <h2 style="color: #1f2937; margin-bottom: 10px;">Password Reset Request</h2>
    <p style="color: #4b5563;">Dear <strong>${userName}</strong>,</p>
    <p style="color: #4b5563;">
      We received a request to reset your ClothConnect account password.
      Click the button below to reset your password.
    </p>
    <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <p style="color: #92400e; margin: 0; font-weight: bold;">⚠️ Important</p>
      <p style="color: #92400e; margin: 8px 0 0 0;">
        This link will expire in <strong>15 minutes</strong>. 
        If you did not request a password reset, please ignore this email.
      </p>
    </div>
    <div style="text-align: center; margin: 25px 0;">
      <a href="${resetLink}" 
         style="background-color: #7c3aed; color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
        Reset My Password
      </a>
    </div>
    <p style="color: #4b5563; font-size: 13px;">
      If the button does not work, copy and paste this link into your browser:<br/>
      <a href="${resetLink}" style="color: #7c3aed;">${resetLink}</a>
    </p>
  `;
  return await sendEmail(userEmail, 'ClothConnect - Password Reset Request', emailWrapper(content));
};

module.exports = {
  sendNGORegistrationEmail,
  sendNGOApprovedEmail,
  sendNGORejectedEmail,
  sendVolunteerRegistrationEmail,
  sendVolunteerApprovedEmail,
  sendDonationPostedEmail,
  sendPickupScheduledEmail,
  sendDonationDeliveredEmail,
  sendTaskAcceptedEmail,
  sendPasswordResetEmail, 
};