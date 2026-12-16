const mongoose = require('mongoose');

const pharmacySchema = new mongoose.Schema({
  name: { type: String, required: true },
  stock: { type: Number, default: 0 },
  price: { type: Number, required: true },
  category: { type: String },
  status: { type: String, enum: ['In Stock', 'Low Stock', 'Out of Stock'], default: 'In Stock' }
}, { timestamps: true });

pharmacySchema.pre('save', function (next) {
  if (this.stock === 0) this.status = 'Out of Stock';
  else if (this.stock <= 10) this.status = 'Low Stock';
  else this.status = 'In Stock';
  next();
});

module.exports = mongoose.model('Pharmacy', pharmacySchema);
