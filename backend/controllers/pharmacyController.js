const Pharmacy = require("../models/Pharmacy");

exports.getAll = async (req, res) => {
  try {
    const medicines = await Pharmacy.find().sort({ name: 1 });
    res.json(medicines);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const medicine = await Pharmacy.create(req.body);
    res.status(201).json(medicine);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const medicine = await Pharmacy.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!medicine) return res.status(404).json({ message: "Not found" });
    // Re-apply pre-save stock status logic (findByIdAndUpdate bypasses the pre-save hook)
    if (req.body.stock !== undefined) {
      const stock = Number(req.body.stock);
      medicine.status =
        stock === 0 ? "Out of Stock" : stock <= 10 ? "Low Stock" : "In Stock";
      const updated = await medicine.save();
      return res.json(updated);
    }
    res.json(medicine);
  } catch (err) {
    const status =
      err.name === "ValidationError" || err.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const medicine = await Pharmacy.findByIdAndDelete(req.params.id);
    if (!medicine)
      return res.status(404).json({ message: "Medicine not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
