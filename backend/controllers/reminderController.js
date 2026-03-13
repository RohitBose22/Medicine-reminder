const Reminder = require("../models/Reminder");
const { agenda } = require("../services/schedulerService");

exports.createReminder = async (req, res) => {
  try {
    const reminder = await Reminder.create({
      ...req.body,
      user: req.user._id,
    });

    const start = new Date(reminder.startDate);
    const end = new Date(reminder.endDate);

    let jobIds = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {

      for (let time of reminder.reminderTimes) {

        const [hour, minute] = time.split(":");

        let scheduleDate = new Date(d);
        scheduleDate.setHours(hour);
        scheduleDate.setMinutes(minute);
        scheduleDate.setSeconds(0);

        if (scheduleDate > new Date()) {
          const job = await agenda.schedule(
            scheduleDate,
            "send reminder",
            { reminderId: reminder._id }
          );

          jobIds.push(job.attrs._id);
        }
      }
    }

    reminder.agendaJobIds = jobIds;
    await reminder.save();

    res.status(201).json(reminder);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({ user: req.user._id });

    res.status(200).json(reminders);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


exports.deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);

    if (!reminder)
      return res.status(404).json({ message: "Reminder not found" });

    if (reminder.user.toString() !== req.user._id.toString())
      return res.status(401).json({ message: "Not authorized" });

    await agenda.cancel({ _id: { $in: reminder.agendaJobIds } });

    await reminder.deleteOne();

    res.json({ message: "Reminder deleted & jobs cancelled" });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



exports.snoozeReminder = async (req, res) => {
  try {
    const { minutes } = req.body;

    const reminder = await Reminder.findById(req.params.id);

    if (!reminder)
      return res.status(404).json({ message: "Reminder not found" });

    const snoozeTime = new Date(Date.now() + minutes * 60 * 1000);

    await agenda.schedule(
      snoozeTime,
      "send reminder",
      { reminderId: reminder._id }
    );

    res.json({ message: `Snoozed for ${minutes} minutes` });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};