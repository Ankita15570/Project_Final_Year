const LabReport = require('../models/LabReport');
const XLSX = require('xlsx');

exports.getAll = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') query.patient = req.user._id;
    if (req.user.role === 'doctor') query.doctor = req.user._id;
    const reports = await LabReport.find(query)
      .populate('patient', 'name age gender')
      .populate('doctor', 'name specialization')
      .sort({ date: -1 });
    res.json(reports);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const reportData = req.user.role === 'doctor'
      ? { ...req.body, doctor: req.user._id }
      : req.body;
    const report = await LabReport.create(reportData);
    await report.populate('patient', 'name age gender');
    await report.populate('doctor', 'name specialization');
    res.status(201).json(report);
  } catch (err) {
    const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const current = await LabReport.findById(req.params.id);
    if (!current) return res.status(404).json({ message: 'Lab report not found' });
    if (req.user.role === 'doctor' && (!current.doctor || !current.doctor.equals(req.user._id))) {
      return res.status(403).json({ message: 'You cannot update this lab report' });
    }
    const updates = req.user.role === 'doctor'
      ? { ...req.body, doctor: req.user._id }
      : req.body;
    const report = await LabReport.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true })
      .populate('patient', 'name age gender').populate('doctor', 'name specialization');
    if (!report) return res.status(404).json({ message: 'Lab report not found' });
    res.json(report);
  } catch (err) {
    const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const report = await LabReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Lab report not found' });
    if (req.user.role === 'doctor' && (!report.doctor || !report.doctor.equals(req.user._id))) {
      return res.status(403).json({ message: 'You cannot delete this lab report' });
    }
    await report.deleteOne();
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.download = async (req, res) => {
  try {
    const report = await LabReport.findById(req.params.id)
      .populate('patient', 'name')
      .populate('doctor', 'name');
    if (!report) return res.status(404).json({ message: 'Lab report not found' });
    if (req.user.role === 'patient' && (!report.patient || !report.patient._id.equals(req.user._id))) {
      return res.status(403).json({ message: 'You cannot download this lab report' });
    }
    if (req.user.role === 'doctor' && (!report.doctor || !report.doctor._id.equals(req.user._id))) {
      return res.status(403).json({ message: 'You cannot download this lab report' });
    }
    if (report.status !== 'Ready') {
      return res.status(400).json({ message: 'Lab report is not ready for download' });
    }

    const rows = [
      ['CareSync - Lab Report'],
      [],
      ['Patient', report.patient?.name || '-'],
      ['Test Name', report.testName || '-'],
      ['Date', report.date ? new Date(report.date).toLocaleDateString('en-GB') : '-'],
      ['Doctor', report.doctor?.name || '-'],
      ['Status', report.status || '-'],
      [],
      ['Result'],
      [report.result || '-'],
    ];
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    worksheet['!cols'] = [{ wch: 18 }, { wch: 55 }];
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Lab Report');
    const content = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
    const safeTestName = (report.testName || 'lab-report').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'lab-report';

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${safeTestName}-${report._id}.xlsx"`);
    res.send(content);
  } catch (err) {
    const status = err.name === 'CastError' ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};
