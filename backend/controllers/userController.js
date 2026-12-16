const User = require('../models/User');

exports.getAll = async (req, res) => {
  try {
    const { role } = req.query;
    const query = role ? { role } : {};
    const users = await User.find(query).select('-password');
    res.json(users);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.getOne = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'Not found' });
    res.json(user);
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.create = async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ ...user._doc, password: undefined });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

exports.update = async (req, res) => {
  try {
    const target = await User.findById(req.params.id);
    if (!target) return res.status(404).json({ message: 'User not found' });

    const isSelf = target._id.equals(req.user._id);
    const isDoctorEditingPatient = req.user.role === 'doctor' && target.role === 'patient';
    if (req.user.role !== 'admin' && !isSelf && !isDoctorEditingPatient) {
      return res.status(403).json({ message: 'You cannot update this user' });
    }

    if (Object.prototype.hasOwnProperty.call(req.body, 'avatar')) {
      const { avatar } = req.body;
      const isDataImage = typeof avatar === 'string' &&
        /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(avatar);
      const isImageUrl = typeof avatar === 'string' &&
        avatar.length <= 2048 &&
        /^https?:\/\/\S+$/i.test(avatar);
      if (avatar !== '' && (!isDataImage || avatar.length > 1000000) && !isImageUrl) {
        return res.status(400).json({ message: 'Profile photo must be a small JPG, PNG, or WebP image.' });
      }
    }

    const fields = req.user.role === 'admin'
      ? ['name', 'email', 'phone', 'age', 'gender', 'specialization', 'status', 'avatar']
      : isDoctorEditingPatient
        ? ['name', 'email', 'phone', 'age', 'gender', 'status']
        : ['name', 'email', 'phone', 'age', 'gender', 'specialization', 'avatar'];
    const updates = Object.fromEntries(fields
      .filter(field => Object.prototype.hasOwnProperty.call(req.body, field))
      .map(field => [field, req.body[field]]));
    const user = await User.findByIdAndUpdate(target._id, updates, { new: true, runValidators: true }).select('-password');
    res.json(user);
  } catch (err) {
    const status = err.name === 'ValidationError' || err.name === 'CastError' || err.code === 11000 ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
};
