const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true },
    type: {
      type: String,
      enum: ["General Checkup", "Consultation", "Follow Up"],
      default: "Consultation",
    },
    status: {
      type: String,
      enum: ["Confirmed", "Pending", "Completed", "Cancelled"],
      default: "Pending",
    },
    notes: { type: String },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Appointment", appointmentSchema);
