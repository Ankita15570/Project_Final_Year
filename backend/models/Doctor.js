const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const doctorSchema = new mongoose.Schema({
  name:           { type: String, required: true },
  email:          { type: String, required: true, unique: true },
  password:       { type: String, required: true },
  phone:          { type: String },
  role:           { type: String, default: 'doctor', immutable: true },
  age:            { type: Number },
  gender:         { type: String, enum: ['Male', 'Female', 'Other'] },
  specialization: { type: String },
  status:         { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  avatar:         { type: String },
}, { timestamps: true });

doctorSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

doctorSchema.methods.matchPassword = function (password) {
  return bcrypt.compare(password, this.password);
};

module.exports = mongoose.model('Doctor', doctorSchema);
