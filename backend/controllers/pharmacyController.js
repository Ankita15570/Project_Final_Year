const Pharmacy = require('../models/Pharmacy');

exports.getAll = async (req, res) => {
  try {
    const medicines = await Pharmacy.find().sort({ name: 1 });
    res.json(medicines);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const medicine = await Pharmacy.create(req.body);
    res.status(201).json(medicine);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const medicine = await Pharmacy.findById(req.params.id);
    if (!medicine) return res.status(404).json({ message: 'Not found' });
    Object.assign(medicine, req.body);
    await medicine.save();
    res.json(medicine);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.remove = async (req, res) => {
  try {
    const medicine = await Pharmacy.findByIdAndDelete(req.params.id);
    if (!medicine) return res.status(404).json({ message: 'Medicine not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
