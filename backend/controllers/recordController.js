const Record = require('../models/Record');

exports.getAll = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') query.patient = req.user._id;
    if (req.user.role === 'doctor') query.doctor = req.user._id;
    const records = await Record.find(query)
      .populate('patient', 'name age gender')
      .populate('doctor', 'name specialization')
      .sort({ date: -1 });
    res.json(records);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const recordData = req.user.role === 'doctor'
      ? { ...req.body, doctor: req.user._id }
      : req.body;
    const record = await Record.create(recordData);
    await record.populate('patient', 'name age gender');
    await record.populate('doctor', 'name specialization');
    res.status(201).json(record);
  } catch (err) {
    const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const current = await Record.findById(req.params.id);
    if (!current) return res.status(404).json({ message: 'Medical record not found' });
    if (req.user.role === 'doctor' && !current.doctor.equals(req.user._id)) {
      return res.status(403).json({ message: 'You cannot update this medical record' });
    }
    const updates = req.user.role === 'doctor'
      ? { ...req.body, doctor: req.user._id }
      : req.body;
    const record = await Record.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('patient', 'name age gender').populate('doctor', 'name specialization');
    if (!record) return res.status(404).json({ message: 'Medical record not found' });
    res.json(record);
  } catch (err) {
    const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const record = await Record.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Medical record not found' });
    if (req.user.role === 'doctor' && !record.doctor.equals(req.user._id)) {
      return res.status(403).json({ message: 'You cannot delete this medical record' });
    }
    await record.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
