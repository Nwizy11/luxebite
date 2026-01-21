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
      secure: false, // true for 465, false for other ports
    //   auth: {
    //     user: process.env.EMAIL_USER,
    //     pass: process.env.EMAIL_PASS
    //   },
      // For Gmail, you might need:
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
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
    
    // Don't throw error - log it but continue
    // This prevents email failures from breaking the app
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = { sendEmail };