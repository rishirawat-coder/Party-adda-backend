const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
    return nodemailer.createTransporter({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASSWORD
        }
    });
};

// Send email verification
const sendVerificationEmail = async (email, verificationToken, name) => {
    const transporter = createTransporter();

    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${verificationToken}`;

    const mailOptions = {
        from: `${process.env.SMTP_FROM_NAME} <${process.env.SMTP_FROM}>`,
        to: email,
        subject: 'Verify Your Email - Party Adda',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Welcome to Party Adda!</h2>
        <p>Hi ${name},</p>
        <p>Thank you for registering with Party Adda. Please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" 
             style="background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Verify Email
          </a>
        </div>
        <p>Or copy and paste this link in your browser:</p>
        <p style="color: #666; word-break: break-all;">${verificationUrl}</p>
        <p>This link will expire in 24 hours.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #999; font-size: 12px;">If you didn't create an account, please ignore this email.</p>
      </div>
    `
    };

    await transporter.sendMail(mailOptions);
};

// Send vendor approval email
const sendVendorApprovalEmail = async (email, businessName) => {
    const transporter = createTransporter();

    const mailOptions = {
        from: `${process.env.SMTP_FROM_NAME} <${process.env.SMTP_FROM}>`,
        to: email,
        subject: 'Your Vendor Account has been Approved! - Party Adda',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4CAF50;">Congratulations! 🎉</h2>
        <p>Dear ${businessName},</p>
        <p>We are pleased to inform you that your vendor account has been approved!</p>
        <p>You can now:</p>
        <ul>
          <li>Add your services</li>
          <li>Create pricing plans</li>
          <li>Manage your profile</li>
          <li>Receive leads from customers</li>
        </ul>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.FRONTEND_URL}/vendor/login" 
             style="background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Login to Dashboard
          </a>
        </div>
        <p>Welcome to the Party Adda family!</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #999; font-size: 12px;">For support, contact us at ${process.env.SMTP_FROM}</p>
      </div>
    `
    };

    await transporter.sendMail(mailOptions);
};

// Send vendor rejection email
const sendVendorRejectionEmail = async (email, businessName, reason) => {
    const transporter = createTransporter();

    const mailOptions = {
        from: `${process.env.SMTP_FROM_NAME} <${process.env.SMTP_FROM}>`,
        to: email,
        subject: 'Vendor Application Update - Party Adda',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Application Status Update</h2>
        <p>Dear ${businessName},</p>
        <p>Thank you for your interest in joining Party Adda as a vendor.</p>
        <p>After careful review, we regret to inform you that we are unable to approve your application at this time.</p>
        ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ''}
        <p>You are welcome to reapply after addressing the concerns mentioned above.</p>
        <p>If you have any questions, please feel free to contact our support team.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #999; font-size: 12px;">For support, contact us at ${process.env.SMTP_FROM}</p>
      </div>
    `
    };

    await transporter.sendMail(mailOptions);
};

// Send welcome email
const sendWelcomeEmail = async (email, name) => {
    const transporter = createTransporter();

    const mailOptions = {
        from: `${process.env.SMTP_FROM_NAME} <${process.env.SMTP_FROM}>`,
        to: email,
        subject: 'Welcome to Party Adda!',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4CAF50;">Welcome to Party Adda! 🎊</h2>
        <p>Hi ${name},</p>
        <p>Your account has been successfully created. We're excited to have you on board!</p>
        <p>You can now login and start exploring our platform.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.FRONTEND_URL}/login" 
             style="background-color: #4CAF50; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Get Started
          </a>
        </div>
        <p>Thank you for choosing Party Adda!</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
        <p style="color: #999; font-size: 12px;">For support, contact us at ${process.env.SMTP_FROM}</p>
      </div>
    `
    };

    await transporter.sendMail(mailOptions);
};

module.exports = {
    sendVerificationEmail,
    sendVendorApprovalEmail,
    sendVendorRejectionEmail,
    sendWelcomeEmail
};
