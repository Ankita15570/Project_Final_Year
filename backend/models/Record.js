const mongoose = require("mongoose");

const recordSchema = new mongoose.Schema(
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
    date: { type: Date, default: Date.now },
    diagnosis: { type: String, required: true },
    history: { type: String },
    reports: [{ name: String, url: String }],
    prescriptions: [
      { type: mongoose.Schema.Types.ObjectId, ref: "Prescription" },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("Record", recordSchema);
