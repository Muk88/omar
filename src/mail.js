const nodemailer = require("nodemailer");
const config = require("./config");

/** SMTP mail (use the email account from cPanel → Email Accounts → Connect Devices). Logs instead when not configured. */
let transport;
const getTransport = () =>
  (transport ??= nodemailer.createTransport({
    host: config.smtp.host,
    port: config.smtp.port,
    secure: config.smtp.secure,
    auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
  }));

async function sendMail({ to, subject, text, replyTo }) {
  if (!config.smtp.host || !to) {
    console.info(`[mail] not sent (SMTP or recipient not configured): ${subject}`);
    return false;
  }
  await getTransport().sendMail({ from: config.smtp.from, to, subject, text, replyTo });
  return true;
}

module.exports = { sendMail };
