const Brevo = require("@getbrevo/brevo");

const apiInstance = new Brevo.TransactionalEmailsApi();
apiInstance.authentications["apiKey"].apiKey = process.env.BREVO_API_KEY;

// ================= WELCOME EMAIL =================
async function sendWelcomeEmail(email, username) {
  try {
    const sendSmtpEmail = new Brevo.SendSmtpEmail();
    sendSmtpEmail.to = [{ email }];
    sendSmtpEmail.sender = {
      name: process.env.BREVO_FROM_NAME,
      email: process.env.BREVO_FROM_EMAIL,
    };
    sendSmtpEmail.subject = "Welcome to InterviewAI! 🎉";
    sendSmtpEmail.htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #f43f7a;">InterviewAI</h1>
        <h2>Welcome, ${username}! 👋</h2>
        <p>Your InterviewAI account has been created successfully.</p>
        <ul>
          <li>📄 Upload your resume for AI analysis</li>
          <li>🎯 Get personalized interview questions</li>
          <li>📊 See your job match score</li>
          <li>📅 Follow a 14-day preparation plan</li>
        </ul>
      </div>
    `;

    await apiInstance.sendTransacEmail(sendSmtpEmail);
    console.log("✅ Welcome email sent to:", email);
  } catch (err) {
    console.error("❌ Welcome email failed:", err.message);
  }
}

// ================= OTP EMAIL =================
async function sendOtpEmail(email, otp) {
  try {
    const sendSmtpEmail = new Brevo.SendSmtpEmail();
    sendSmtpEmail.to = [{ email }];
    sendSmtpEmail.sender = {
      name: process.env.BREVO_FROM_NAME,
      email: process.env.BREVO_FROM_EMAIL,
    };
    sendSmtpEmail.subject = "Your Password Reset Code - InterviewAI";
    sendSmtpEmail.htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #f43f7a;">InterviewAI</h1>
        <h2>Your Verification Code 🔐</h2>
        <p>Use the following 5-digit code to reset your password:</p>
        <div style="text-align: center; padding: 20px; background: #f8fafc; border-radius: 16px; margin: 20px 0;">
          <span style="font-size: 36px; font-weight: 800; letter-spacing: 12px; color: #1e293b;">
            ${otp}
          </span>
        </div>
        <p style="color: #dc2626;">⚠️ This code expires in <strong>10 minutes</strong>.</p>
      </div>
    `;

    await apiInstance.sendTransacEmail(sendSmtpEmail);
    console.log("✅ OTP email sent to:", email);
  } catch (err) {
    console.error("❌ OTP email failed:", err.message);
  }
}

module.exports = { sendWelcomeEmail, sendOtpEmail };