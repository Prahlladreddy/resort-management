const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');
const bcrypt = require('bcryptjs');

// @desc    Send OTP to email
// @route   POST /api/auth/forgot-password
exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ msg: 'Email not registered' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Set OTP and Expiry (10 minutes)
    user.resetPasswordOTP = otp;
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000;

    await user.save();

    console.log(`[TESTING] OTP for ${email}: ${otp}`);

    // Send email with high-fidelity Razorpay-style dark template
    const subject = 'Razorpay | OTP to Verify Email'; // Mimicking the screenshot title
    const message = `Your verification code is ${otp}. It is valid for 10 minutes.`;
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { margin: 0; padding: 0; background-color: #0d1117; }
          .email-wrapper { background-color: #0d1117; padding: 20px; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
          .email-container { max-width: 550px; margin: 0 auto; background-color: #161b22; border-radius: 12px; overflow: hidden; border: 1px solid #30363d; }
          .branding-bar { background-color: #0052cc; height: 80px; display: flex; align-items: center; justify-content: center; text-align: center; padding: 0 20px; }
          .branding-bar h1 { color: #ffffff; margin: 0; font-size: 20px; font-weight: 600; letter-spacing: 0.5px; line-height: 80px; }
          .content { padding: 40px 30px; text-align: center; color: #c9d1d9; }
          .icon-wrapper { margin-bottom: 25px; }
          .icon-circle { width: 60px; height: 60px; background-color: #1f2937; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; border: 1px solid #30363d; }
          .verify-title { font-size: 18px; font-weight: 500; color: #ffffff; margin-bottom: 30px; border-bottom: 1px solid #30363d; padding-bottom: 15px; }
          .instruction-text { font-size: 14px; margin-bottom: 25px; color: #8b949e; }
          .otp-display { font-size: 36px; font-weight: 700; color: #ffffff; margin: 30px 0; letter-spacing: 4px; }
          .expiry-text { font-size: 13px; color: #8b949e; margin-bottom: 35px; }
          .footer { padding: 25px; text-align: center; background-color: #0d1117; border-top: 1px solid #30363d; font-size: 12px; color: #6e7681; }
          .footer a { color: #58a6ff; text-decoration: none; }
        </style>
      </head>
      <body>
        <div class="email-wrapper">
          <div class="email-container">
            <div class="branding-bar">
              <h1>S.S GRAND RESORT</h1>
            </div>
            <div class="content">
              <div class="icon-wrapper">
                <div class="icon-circle">
                  <span style="font-size: 30px;">🚀</span>
                </div>
              </div>
              <div class="verify-title">Verify Your Email Address</div>
              <p class="instruction-text">Verify your email to proceed with your password reset at S.S Grand Resort. Use the following verification code:</p>
              <div class="otp-display">${otp}</div>
              <p class="expiry-text">The verification code is valid for <strong>10 minutes</strong>.</p>
              <p style="font-size: 12px; color: #6e7681; margin-top: 40px;">
                For any further queries or clarifications, feel free to reach out to us by visiting <a href="#">here</a>.
              </p>
            </div>
            <div class="footer">
              <p>&copy; 2026 S.S Grand Resort. Ramapuram Beach Road, Kothapeta, Chirala.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject,
        message,
        html,
      });

      res.status(200).json({ msg: 'OTP sent to email' });
    } catch (err) {
      user.resetPasswordOTP = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();

      console.error(err);
      return res.status(500).json({ msg: 'Email could not be sent' });
    }
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Verify OTP
// @route   POST /api/auth/verify-otp
exports.verifyOTP = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({
      email,
      resetPasswordOTP: otp,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ msg: 'Invalid or expired OTP' });
    }

    res.status(200).json({ msg: 'OTP verified successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// @desc    Reset password
// @route   POST /api/auth/reset-password
exports.resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  try {
    const user = await User.findOne({
      email,
      resetPasswordOTP: otp,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ msg: 'Invalid or expired OTP' });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    // Clear OTP fields
    user.resetPasswordOTP = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.status(200).json({ msg: 'Password reset successful' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
