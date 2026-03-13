const mongoose = require("mongoose");

const reminderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    type: {
      type: String,
      enum: ["medicine", "water", "exercise"],
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    image: {
      type: String, 
    },

    dosage: {
      type: String, 
    },

    timesPerDay: {
      type: Number,
      default: 1,
    },

    agendaJobIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
      },
    ],

    reminderTimes: [
      {
        type: String, 
      },
    ],

    startDate: {
      type: Date,
    },

    endDate: {
      type: Date,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Reminder", reminderSchema);
