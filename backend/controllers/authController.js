const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Doctor = require("../models/Doctor");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, role, age, gender, specialization } =
      req.body;
    if (!name || !email || !password)
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    if (role === "admin")
      return res.status(403).json({ message: "Cannot register as admin" });

    // Check email across both collections
    const exists =
      (await User.findOne({ email })) || (await Doctor.findOne({ email }));
    if (exists)
      return res.status(400).json({ message: "Email already registered" });

    // Doctors go into the doctors collection; patients/others go into users
    const Model = role === "doctor" ? Doctor : User;
    const user = await Model.create({
      name,
      email,
      password,
      phone,
      role,
      age,
      gender,
      specialization,
    });
    const userObj = user.toObject();
    delete userObj.password;
    res.status(201).json({ token: generateToken(user._id), user: userObj });
  } catch (err) {
    const status = err.name === "ValidationError" ? 400 : 500;
    res.status(status).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    // Find in users first, then doctors
    const user =
      (await User.findOne({ email })) || (await Doctor.findOne({ email }));
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: "Invalid credentials" });
    res.json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        age: user.age,
        gender: user.gender,
        specialization: user.specialization,
        status: user.status,
        avatar: user.avatar,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  res.json(req.user);
};
