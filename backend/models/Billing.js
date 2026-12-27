const mongoose = require("mongoose");

const billingSchema = new mongoose.Schema(
  {
    billNo: { type: String, unique: true },
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: ["Paid", "Pending"], default: "Pending" },
    description: { type: String },
  },
  { timestamps: true },
);

billingSchema.pre("save", async function (next) {
  if (!this.billNo) {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0");
    this.billNo = `BILL-${timestamp}${random}`;
  }
  next();
});

module.exports = mongoose.model("Billing", billingSchema);
