const mongoose = require("mongoose");

const labReportSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
    testName: { type: String, required: true },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ["Ready", "Pending"], default: "Pending" },
    result: { type: String },
    fileUrl: { type: String },
  },
  { timestamps: true },
);

module.exports = mongoose.model("LabReport", labReportSchema);
