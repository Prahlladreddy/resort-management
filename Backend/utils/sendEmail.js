const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Check if credentials exist
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error('EMAIL_USER or EMAIL_PASS missing in .env');
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // Use SSL
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: `"S.S Grand Resort" <${process.env.EMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html || `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          .email-container {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 600px;
            margin: 0 auto;
            border: 1px solid #e0e0e0;
            border-radius: 8px;
            overflow: hidden;
            color: #333;
          }
          .header {
            background-color: #ff7043;
            padding: 30px;
            text-align: center;
          }
          .header h1 {
            color: #ffffff;
            margin: 0;
            font-size: 24px;
            letter-spacing: 1px;
          }
          .content {
            padding: 40px 30px;
            line-height: 1.6;
            background-color: #ffffff;
          }
          .footer {
            background-color: #f9f9f9;
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #777;
            border-top: 1px solid #eeeeee;
          }
          .otp-code {
            display: inline-block;
            padding: 15px 30px;
            font-size: 32px;
            font-weight: bold;
            color: #ff7043;
            background-color: #fef0eb;
            border-radius: 4px;
            margin: 20px 0;
            letter-spacing: 5px;
          }
        </style>
      </head>
      <body>
        <div class="email-container">
          <div class="header">
            <h1>S.S GRAND RESORT</h1>
          </div>
          <div class="content">
            <h2 style="color: #444; margin-top: 0;">${options.subject}</h2>
            <p>${options.message}</p>
          </div>
          <div class="footer">
            <p>&copy; 2026 S.S Grand Resort. All rights reserved.</p>
            <p>Ramapuram Beach Road, Kothapeta, Chirala</p>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;
