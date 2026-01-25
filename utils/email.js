const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Send email using Resend
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.html - Email HTML content
 */
const sendEmail = async (options) => {
  try {
    console.log('📧 Sending email via Resend...');
    console.log('   To:', options.to);
    console.log('   Subject:', options.subject);
    console.log('   From:', process.env.EMAIL_FROM);

    const data = await resend.emails.send({
      from: process.env.EMAIL_FROM,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    console.log('✉️  Email sent successfully!');
    console.log('   Email ID:', data.id);
    console.log('   To:', options.to);

    return {
      success: true,
      messageId: data.id
    };
  } catch (error) {
    console.error('❌ EMAIL SENDING FAILED!');
    console.error('   Error:', error.message);
    console.error('   Details:', error);

    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = { sendEmail };