const Contact = require("../models/Contact");
const sendEmail = require("../utils/sendEmail");

// @desc    Create a new contact entry
// @route   POST /api/contact
// @access  Public
exports.createContact = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ msg: "Please fill in all fields" });
    }

    const newContact = new Contact({
      name,
      email,
      subject,
      message,
    });

    await newContact.save();

    const emailSubject = "We've Received Your Message - S.S Grand Resort";
    const emailMessage = `Hello ${name}, we have received your message regarding "${subject}". Our team will respond within 24 hours.`;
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
          .content { padding: 40px 30px; color: #c9d1d9; }
          .icon-wrapper { margin-bottom: 25px; text-align: center; }
          .icon-circle { width: 60px; height: 60px; background-color: #1f2937; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; border: 1px solid #30363d; }
          .status-title { font-size: 18px; font-weight: 500; color: #ffffff; margin-bottom: 30px; border-bottom: 1px solid #30363d; padding-bottom: 15px; text-align: center; }
          .info-box { background-color: #0d1117; padding: 20px; border-radius: 8px; margin: 25px 0; border: 1px solid #30363d; }
          .info-box p { margin: 8px 0; font-size: 14px; line-height: 1.5; }
          .footer { padding: 25px; text-align: center; background-color: #0d1117; border-top: 1px solid #30363d; font-size: 12px; color: #6e7681; }
          .footer a { color: #58a6ff; text-decoration: none; }
          .btn { display: inline-block; padding: 12px 25px; background-color: #0052cc; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 500; margin-top: 20px; }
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
                  <span style="font-size: 30px;">✉️</span>
                </div>
              </div>
              <div class="status-title">Message Received Successfully</div>
              <p>Hello <strong>${name}</strong>,</p>
              <p>Thank you for reaching out to S.S Grand Resort. This is a confirmation that we have successfully received your message.</p>
              
              <div class="info-box">
                <p><strong>Subject:</strong> ${subject}</p>
                <p><strong>Message:</strong> ${message}</p>
              </div>

              <p>Our team is currently reviewing your inquiry and we will get back to you within <strong>24 hours</strong>.</p>
              
              <div style="text-align: center;">
                <a href="http://${req.headers.host}/rooms.html" class="btn">Explore Our Rooms</a>
              </div>

              <p style="font-size: 12px; color: #6e7681; margin-top: 40px; text-align: center;">
                Need urgent help? Call us at +91 8688926636.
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
        email: email,
        subject: emailSubject,
        message: emailMessage,
        html: html
      });
    } catch (err) {
      console.error("Auto-reply email failed:", err.message);
      // We don't fail the request if auto-reply fails, as the contact is still saved
    }

    res.status(201).json({ msg: "Message sent successfully! We will get back to you soon." });
  } catch (err) {
    console.error("Contact error:", err.message);
    res.status(500).json({ msg: "Server error while saving contact message" });
  }
};
