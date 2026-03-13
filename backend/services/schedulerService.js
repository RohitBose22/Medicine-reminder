require("dotenv").config();
const { Agenda } = require("agenda");
const Reminder = require("../models/Reminder");
const nodemailer = require("nodemailer");

const agenda = new Agenda({
  db: {
    address: process.env.MONGO_URI,
    collection: "agendaJobs",
  },
});

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

agenda.define("send reminder", async (job) => {
  const { reminderId } = job.attrs.data;

  const reminder = await Reminder.findById(reminderId).populate("user");

  if (!reminder || !reminder.isActive) return;

  console.log(" Reminder Triggered:", reminder.title);

  await transporter.sendMail({
    from: `"MediReminder" <${process.env.EMAIL_USER}>`,
    to: reminder.user.email,
    subject: `Reminder: ${reminder.title}`,
    text: `Time to take: ${reminder.title} ${reminder.dosage || ""}`,
  });
});

const startAgenda = async () => {
  await agenda.start();
  console.log("Agenda Started");
};

module.exports = { agenda, startAgenda };