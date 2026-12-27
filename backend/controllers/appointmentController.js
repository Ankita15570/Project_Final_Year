const Appointment = require("../models/Appointment");

exports.getAll = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === "patient") query.patient = req.user._id;
    if (req.user.role === "doctor") query.doctor = req.user._id;
    const appointments = await Appointment.find(query)
      .populate("patient", "name email phone age gender")
      .populate("doctor", "name specialization")
      .sort({ date: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const appointmentData = { ...req.body };
    if (req.user.role === "patient") {
      appointmentData.patient = req.user._id;
      appointmentData.status = "Pending";
    }
    if (req.user.role === "doctor") appointmentData.doctor = req.user._id;
    const appointment = await Appointment.create(appointmentData);
    await appointment.populate("patient", "name email");
    await appointment.populate("doctor", "name specialization");
    res.status(201).json(appointment);
  } catch (err) {
    const status =
      err.name === "ValidationError" || err.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const current = await Appointment.findById(req.params.id);
    if (!current)
      return res.status(404).json({ message: "Appointment not found" });
    const isOwner =
      req.user.role === "admin" ||
      (req.user.role === "doctor" && current.doctor.equals(req.user._id)) ||
      (req.user.role === "patient" && current.patient.equals(req.user._id));
    if (!isOwner)
      return res
        .status(403)
        .json({ message: "You cannot update this appointment" });

    const updates = {
      date: req.body.date,
      timeSlot: req.body.timeSlot,
      type: req.body.type,
      notes: req.body.notes,
    };
    if (req.user.role === "admin") {
      updates.patient = req.body.patient;
      updates.doctor = req.body.doctor;
      updates.status = req.body.status;
    } else if (req.user.role === "doctor") {
      updates.patient = req.body.patient;
      updates.status = req.body.status;
      updates.doctor = req.user._id;
    } else {
      updates.doctor = req.body.doctor;
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true },
    )
      .populate("patient", "name email phone")
      .populate("doctor", "name specialization");
    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });
    res.json(appointment);
  } catch (err) {
    const status =
      err.name === "ValidationError" || err.name === "CastError" ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment)
      return res.status(404).json({ message: "Appointment not found" });
    const isOwner =
      req.user.role === "admin" ||
      (req.user.role === "doctor" && appointment.doctor.equals(req.user._id)) ||
      (req.user.role === "patient" && appointment.patient.equals(req.user._id));
    if (!isOwner)
      return res
        .status(403)
        .json({ message: "You cannot delete this appointment" });
    await appointment.deleteOne();
    res.json({ message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
