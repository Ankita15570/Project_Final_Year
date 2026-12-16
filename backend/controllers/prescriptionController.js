const Prescription = require('../models/Prescription');

exports.getAll = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') query.patient = req.user._id;
    if (req.user.role === 'doctor') query.doctor = req.user._id;
    const prescriptions = await Prescription.find(query)
      .populate('patient', 'name age gender')
      .populate('doctor', 'name specialization')
      .sort({ date: -1 });
    res.json(prescriptions);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const prescriptionData = req.user.role === 'doctor'
      ? { ...req.body, doctor: req.user._id }
      : req.body;
    const prescription = await Prescription.create(prescriptionData);
    await prescription.populate('patient', 'name age gender');
    await prescription.populate('doctor', 'name specialization');
    res.status(201).json(prescription);
  } catch (err) {
    const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const current = await Prescription.findById(req.params.id);
    if (!current) return res.status(404).json({ message: 'Prescription not found' });
    if (req.user.role === 'doctor' && !current.doctor.equals(req.user._id)) {
      return res.status(403).json({ message: 'You cannot update this prescription' });
    }
    const updates = req.user.role === 'doctor'
      ? { ...req.body, doctor: req.user._id }
      : req.body;
    const prescription = await Prescription.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('patient', 'name age gender').populate('doctor', 'name specialization');
    if (!prescription) return res.status(404).json({ message: 'Prescription not found' });
    res.json(prescription);
  } catch (err) {
    const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) return res.status(404).json({ message: 'Prescription not found' });
    if (req.user.role === 'doctor' && !prescription.doctor.equals(req.user._id)) {
      return res.status(403).json({ message: 'You cannot delete this prescription' });
    }
    await prescription.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
