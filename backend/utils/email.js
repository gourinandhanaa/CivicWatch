const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Development without SMTP: print the email (and its link) in the server console
  if (process.env.NODE_ENV !== 'production' && !(process.env.SMTP_HOST && process.env.SMTP_USER)) {
    console.log(`\n📧 [DEV EMAIL - SMTP not configured] To: ${options.email}\nSubject: ${options.subject}\n${options.message}\n`);
    return;
  }
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: Number(process.env.SMTP_PORT) === 465, // 465 = implicit TLS, 587 = STARTTLS
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD
      }
    });

    const message = {
      from: `${process.env.SMTP_FROM_NAME} <${process.env.SMTP_FROM_EMAIL}>`,
      to: options.email,
      subject: options.subject,
      text: options.message
    };

    await transporter.sendMail(message);
  } catch (error) {
    throw new Error('Email could not be sent.');
  }
};

module.exports = sendEmail;
