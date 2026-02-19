const nodemailer = require("nodemailer");

async function sendEmail() {
  try {
    // 1️⃣ Create transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // 2️⃣ Mail options
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: "amanraut7576@gmail.com",
      subject: "Test Email from Node.js",
      text: "Hello Aman! This email is sent using Nodemailer 🚀",
    };

    // 3️⃣ Send email
    const info = await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending email:", error);
  }
}

module.exports = sendEmail;
