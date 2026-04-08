const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.BREVO_SMTP_HOST,
  port: parseInt(process.env.BREVO_SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.BREVO_SMTP_USER,
    pass: process.env.BREVO_SMTP_PASS,
  },
});

transporter.verify((error) => {
  if (error) {
    console.log("❌ Brevo SMTP connection failed:", error.message);
  } else {
    console.log("✅ Brevo SMTP connected successfully");
  }
});

// ================= WELCOME EMAIL =================
async function sendWelcomeEmail(email, username) {
  try {
    await transporter.sendMail({
      from: `"${process.env.BREVO_FROM_NAME}" <${process.env.BREVO_FROM_EMAIL}>`,
      to: email,
      subject: "Welcome to InterviewAI! 🎉",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #ffffff;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #f43f7a; margin: 0; font-size: 28px;">InterviewAI</h1>
            <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">AI-powered interview preparation</p>
          </div>
          <h2 style="color: #1e293b;">Welcome, ${username}! 👋</h2>
          <p style="color: #475569; line-height: 1.6; font-size: 15px;">
            Your InterviewAI account has been created successfully.
          </p>
          <div style="background: #f8fafc; border-radius: 12px; padding: 20px; margin: 24px 0;">
            <h3 style="color: #1e293b; margin-top: 0;">What you can do:</h3>
            <ul style="color: #475569; line-height: 2;">
              <li>📄 Upload your resume for AI analysis</li>
              <li>🎯 Get personalized interview questions</li>
              <li>📊 See your job match score</li>
              <li>📅 Follow a 14-day preparation plan</li>
            </ul>
          </div>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
          <p style="color: #94a3b8; font-size: 12px; text-align: center;">
            © ${new Date().getFullYear()} InterviewAI. All rights reserved.
          </p>
        </div>
      `,
    });
    console.log("✅ Welcome email sent to:", email);
  } catch (err) {
    console.error("❌ Welcome email failed:", err.message);
  }
}

// ================= OTP EMAIL =================
async function sendOtpEmail(email, otp) {
  try {
    await transporter.sendMail({
      from: `"${process.env.BREVO_FROM_NAME}" <${process.env.BREVO_FROM_EMAIL}>`,
      to: email,
      subject: "Your Password Reset Code - InterviewAI",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #ffffff;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #f43f7a; margin: 0; font-size: 28px;">InterviewAI</h1>
            <p style="color: #94a3b8; font-size: 14px; margin-top: 4px;">Password Reset Code</p>
          </div>

          <h2 style="color: #1e293b;">Your Verification Code 🔐</h2>

          <p style="color: #475569; line-height: 1.6; font-size: 15px;">
            Use the following 5-digit code to reset your password:
          </p>

          <div style="text-align: center; margin: 30px 0;">
            <div style="display: inline-block; padding: 20px 40px; background: #f8fafc; border: 2px solid #e2e8f0; border-radius: 16px;">
              <span style="font-size: 36px; font-weight: 800; letter-spacing: 12px; color: #1e293b;">
                ${otp}
              </span>
            </div>
          </div>

          <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px; padding: 16px; margin: 24px 0;">
            <p style="color: #dc2626; margin: 0; font-size: 14px;">
              ⚠️ This code expires in <strong>10 minutes</strong>.<br/>
              If you didn't request this, please ignore this email.
            </p>
          </div>

          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 30px 0;" />
          <p style="color: #94a3b8; font-size: 12px; text-align: center;">
            © ${new Date().getFullYear()} InterviewAI. All rights reserved.
          </p>
        </div>
      `,
    });
    console.log("✅ OTP email sent to:", email);
  } catch (err) {
    console.error("❌ OTP email failed:", err.message);
  }
}

module.exports = {
  sendWelcomeEmail,
  sendOtpEmail,
};