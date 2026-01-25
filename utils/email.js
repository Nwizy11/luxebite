const nodemailer = require('nodemailer');

/**
 * Send email using Nodemailer
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.html - Email HTML content
 * @param {string} options.text - Email plain text content (optional)
 */
const sendEmail = async (options) => {
  try {
    // Create reusable transporter
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false, // true for 465, false for other ports like 587
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      },
      tls: {
        rejectUnauthorized: false // Accept self-signed certificates
      }
    });

    // Email options
    const mailOptions = {
      from: `Luxebite <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text || ''
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    
    console.log('✉️  Email sent successfully:', info.messageId);
    console.log('   To:', options.to);
    console.log('   Subject:', options.subject);

    return {
      success: true,
      messageId: info.messageId
    };
  } catch (error) {
    console.error('❌ Email Error:', error.message);
    console.error('Full error:', error);
    
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = { sendEmail };