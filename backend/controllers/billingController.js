const Billing = require('../models/Billing');

exports.getAll = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') query.patient = req.user._id;
    const bills = await Billing.find(query)
      .populate('patient', 'name email phone')
      .sort({ date: -1 });
    res.json(bills);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const { patient, amount, date, status, description } = req.body;
    const bill = await Billing.create({ patient, amount, date, status, description });
    await bill.populate('patient', 'name email phone');
    res.status(201).json(bill);
  } catch (err) {
    const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { patient, amount, date, status, description } = req.body;
    const bill = await Billing.findByIdAndUpdate(
      req.params.id,
      { patient, amount, date, status, description },
      { new: true, runValidators: true }
    ).populate('patient', 'name email phone');
    if (!bill) return res.status(404).json({ message: 'Bill not found' });
    res.json(bill);
  } catch (err) {
    const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const bill = await Billing.findByIdAndDelete(req.params.id);
    if (!bill) return res.status(404).json({ message: 'Bill not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
