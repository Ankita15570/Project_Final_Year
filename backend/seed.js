require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("./models/User");
const Doctor = require("./models/Doctor");
const Appointment = require("./models/Appointment");
const Record = require("./models/Record");
const Prescription = require("./models/Prescription");
const LabReport = require("./models/LabReport");
const Billing = require("./models/Billing");
const Pharmacy = require("./models/Pharmacy");
const Notification = require("./models/Notification");

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  // Clear all collections
  await Promise.all([
    User.deleteMany(),
    Doctor.deleteMany(),
    Appointment.deleteMany(),
    Record.deleteMany(),
    Prescription.deleteMany(),
    LabReport.deleteMany(),
    Billing.deleteMany(),
    Pharmacy.deleteMany(),
    Notification.deleteMany(),
  ]);
  console.log("All collections cleared");

  const hash = (p) => bcrypt.hash(p, 10);

  // ── Admin + Patients  →  users collection ───────────────────────────────────
  const [admin, pat1, pat2, pat3, pat4] = await User.insertMany([
    {
      name: "Admin User",
      email: "admin@caresync.com",
      password: await hash("admin123"),
      role: "admin",
      phone: "+91 98765 00001",
      age: 35,
      gender: "Male",
      status: "Active",
    },
    {
      name: "Sneha Patil",
      email: "sneha@example.com",
      password: await hash("patient123"),
      role: "patient",
      phone: "+91 98765 00005",
      age: 28,
      gender: "Female",
      status: "Active",
    },
    {
      name: "Rohit Deshmukh",
      email: "rohit@example.com",
      password: await hash("patient123"),
      role: "patient",
      phone: "+91 98765 00006",
      age: 34,
      gender: "Male",
      status: "Active",
    },
    {
      name: "Kavita Nair",
      email: "kavita@example.com",
      password: await hash("patient123"),
      role: "patient",
      phone: "+91 98765 00007",
      age: 45,
      gender: "Female",
      status: "Active",
    },
    {
      name: "Arjun Singh",
      email: "arjun@example.com",
      password: await hash("patient123"),
      role: "patient",
      phone: "+91 98765 00008",
      age: 22,
      gender: "Male",
      status: "Active",
    },
  ]);

  // ── Doctors  →  doctors collection ──────────────────────────────────────────
  const [doc1, doc2, doc3] = await Doctor.insertMany([
    {
      name: "Dr. Rajesh Sharma",
      email: "sharma@caresync.com",
      password: await hash("doctor123"),
      role: "doctor",
      phone: "+91 98765 00002",
      age: 45,
      gender: "Male",
      specialization: "Cardiology",
      status: "Active",
    },
    {
      name: "Dr. Priya Patel",
      email: "patel@caresync.com",
      password: await hash("doctor123"),
      role: "doctor",
      phone: "+91 98765 00003",
      age: 38,
      gender: "Female",
      specialization: "Neurology",
      status: "Active",
    },
    {
      name: "Dr. Anil Mehta",
      email: "mehta@caresync.com",
      password: await hash("doctor123"),
      role: "doctor",
      phone: "+91 98765 00004",
      age: 52,
      gender: "Male",
      specialization: "Orthopedics",
      status: "Active",
    },
  ]);

  const today = new Date();
  const d = (offset) => {
    const dt = new Date(today);
    dt.setDate(dt.getDate() + offset);
    return dt;
  };

  // ── Appointments ─────────────────────────────────────────────────────────────
  await Appointment.insertMany([
    {
      patient: pat1._id,
      doctor: doc1._id,
      date: d(1),
      timeSlot: "09:00 AM",
      type: "General Checkup",
      status: "Confirmed",
    },
    {
      patient: pat2._id,
      doctor: doc1._id,
      date: d(1),
      timeSlot: "10:00 AM",
      type: "Consultation",
      status: "Confirmed",
    },
    {
      patient: pat3._id,
      doctor: doc2._id,
      date: d(0),
      timeSlot: "11:00 AM",
      type: "Follow Up",
      status: "Pending",
    },
    {
      patient: pat4._id,
      doctor: doc3._id,
      date: d(-1),
      timeSlot: "02:00 PM",
      type: "General Checkup",
      status: "Completed",
    },
    {
      patient: pat1._id,
      doctor: doc2._id,
      date: d(-3),
      timeSlot: "09:00 AM",
      type: "Consultation",
      status: "Completed",
    },
    {
      patient: pat2._id,
      doctor: doc3._id,
      date: d(-5),
      timeSlot: "10:00 AM",
      type: "Follow Up",
      status: "Completed",
    },
    {
      patient: pat3._id,
      doctor: doc1._id,
      date: d(2),
      timeSlot: "01:00 PM",
      type: "General Checkup",
      status: "Pending",
    },
    {
      patient: pat4._id,
      doctor: doc2._id,
      date: d(3),
      timeSlot: "11:00 AM",
      type: "Consultation",
      status: "Confirmed",
    },
  ]);

  // ── Prescriptions ─────────────────────────────────────────────────────────────
  const prescriptions = await Prescription.insertMany([
    {
      patient: pat1._id,
      doctor: doc1._id,
      date: d(-3),
      medications: [
        { name: "Atorvastatin", dosage: "10mg", frequency: "Once daily" },
        { name: "Aspirin", dosage: "75mg", frequency: "Once daily" },
      ],
      notes: "Take after meals",
    },
    {
      patient: pat2._id,
      doctor: doc1._id,
      date: d(-5),
      medications: [
        { name: "Metoprolol", dosage: "25mg", frequency: "Twice daily" },
      ],
      notes: "Monitor BP regularly",
    },
    {
      patient: pat3._id,
      doctor: doc2._id,
      date: d(-7),
      medications: [
        { name: "Gabapentin", dosage: "300mg", frequency: "Three times daily" },
        { name: "Vitamin B12", dosage: "500mcg", frequency: "Once daily" },
      ],
      notes: "Avoid alcohol",
    },
    {
      patient: pat4._id,
      doctor: doc3._id,
      date: d(-1),
      medications: [
        { name: "Ibuprofen", dosage: "400mg", frequency: "Twice daily" },
        { name: "Calcium", dosage: "500mg", frequency: "Once daily" },
      ],
      notes: "Take with food",
    },
  ]);

  // ── Medical Records ───────────────────────────────────────────────────────────
  await Record.insertMany([
    {
      patient: pat1._id,
      doctor: doc1._id,
      date: d(-3),
      diagnosis: "Hypertension Stage 1",
      history:
        "Patient reports persistent headaches and elevated BP readings at home. Family history of cardiovascular disease.",
      prescriptions: [prescriptions[0]._id],
    },
    {
      patient: pat2._id,
      doctor: doc1._id,
      date: d(-5),
      diagnosis: "Cardiac Arrhythmia",
      history:
        "Irregular heartbeat detected during routine checkup. ECG shows mild abnormalities.",
      prescriptions: [prescriptions[1]._id],
    },
    {
      patient: pat3._id,
      doctor: doc2._id,
      date: d(-7),
      diagnosis: "Peripheral Neuropathy",
      history:
        "Numbness and tingling in extremities. Nerve conduction study ordered.",
      prescriptions: [prescriptions[2]._id],
    },
    {
      patient: pat4._id,
      doctor: doc3._id,
      date: d(-1),
      diagnosis: "Knee Osteoarthritis",
      history:
        "Chronic knee pain worsening over 6 months. X-ray shows joint space narrowing.",
      prescriptions: [prescriptions[3]._id],
    },
  ]);

  // ── Lab Reports ───────────────────────────────────────────────────────────────
  await LabReport.insertMany([
    {
      patient: pat1._id,
      doctor: doc1._id,
      testName: "CBC (Complete Blood Count)",
      date: d(-2),
      status: "Ready",
      result: "WBC: 7.2, RBC: 4.8, Hb: 13.5 - Normal",
    },
    {
      patient: pat1._id,
      doctor: doc1._id,
      testName: "Lipid Profile",
      date: d(-2),
      status: "Ready",
      result: "Total Cholesterol: 210 mg/dL - Borderline High",
    },
    {
      patient: pat2._id,
      doctor: doc1._id,
      testName: "ECG",
      date: d(-4),
      status: "Ready",
      result: "Mild sinus arrhythmia detected",
    },
    {
      patient: pat3._id,
      doctor: doc2._id,
      testName: "MRI Brain",
      date: d(-6),
      status: "Pending",
      result: "",
    },
    {
      patient: pat4._id,
      doctor: doc3._id,
      testName: "X-Ray Knee",
      date: d(-1),
      status: "Ready",
      result: "Grade 2 osteoarthritis changes",
    },
    {
      patient: pat2._id,
      doctor: doc1._id,
      testName: "Blood Sugar (Fasting)",
      date: d(0),
      status: "Pending",
      result: "",
    },
  ]);

  // ── Billing ───────────────────────────────────────────────────────────────────
  await Billing.insertMany([
    {
      billNo: "BILL-0001",
      patient: pat1._id,
      amount: 1500,
      date: d(-3),
      status: "Paid",
      description: "Cardiology Consultation",
    },
    {
      billNo: "BILL-0002",
      patient: pat2._id,
      amount: 2200,
      date: d(-5),
      status: "Paid",
      description: "ECG + Consultation",
    },
    {
      billNo: "BILL-0003",
      patient: pat3._id,
      amount: 3500,
      date: d(-7),
      status: "Pending",
      description: "Neurology Consultation + MRI",
    },
    {
      billNo: "BILL-0004",
      patient: pat4._id,
      amount: 1800,
      date: d(-1),
      status: "Paid",
      description: "Orthopedic Consultation + X-Ray",
    },
    {
      billNo: "BILL-0005",
      patient: pat1._id,
      amount: 800,
      date: d(-2),
      status: "Paid",
      description: "Lab Tests - CBC & Lipid Profile",
    },
    {
      billNo: "BILL-0006",
      patient: pat3._id,
      amount: 1200,
      date: d(0),
      status: "Pending",
      description: "Follow-up Consultation",
    },
  ]);

  // ── Pharmacy ──────────────────────────────────────────────────────────────────
  await Pharmacy.insertMany([
    {
      name: "Atorvastatin 10mg",
      stock: 150,
      price: 85,
      category: "Cardiovascular",
    },
    { name: "Aspirin 75mg", stock: 200, price: 25, category: "Cardiovascular" },
    {
      name: "Metoprolol 25mg",
      stock: 8,
      price: 120,
      category: "Cardiovascular",
    },
    { name: "Gabapentin 300mg", stock: 60, price: 180, category: "Neurology" },
    {
      name: "Vitamin B12 500mcg",
      stock: 100,
      price: 95,
      category: "Supplements",
    },
    { name: "Ibuprofen 400mg", stock: 0, price: 45, category: "Pain Relief" },
    { name: "Calcium 500mg", stock: 75, price: 65, category: "Supplements" },
    {
      name: "Paracetamol 500mg",
      stock: 300,
      price: 20,
      category: "Pain Relief",
    },
    { name: "Omeprazole 20mg", stock: 5, price: 110, category: "Gastro" },
    { name: "Metformin 500mg", stock: 120, price: 55, category: "Diabetes" },
  ]);

  // ── Notifications ─────────────────────────────────────────────────────────────
  await Notification.insertMany([
    {
      user: pat1._id,
      message:
        "Your appointment with Dr. Sharma is confirmed for tomorrow at 09:00 AM",
      type: "appointment",
      read: false,
    },
    {
      user: pat1._id,
      message:
        "Your CBC lab report is ready. Please check the Lab Reports section.",
      type: "lab",
      read: false,
    },
    {
      user: pat1._id,
      message: "Payment of Rs.1,500 received for BILL-0001",
      type: "billing",
      read: true,
    },
    {
      user: pat2._id,
      message:
        "Your appointment with Dr. Sharma is confirmed for tomorrow at 10:00 AM",
      type: "appointment",
      read: false,
    },
    {
      user: pat2._id,
      message: "Your ECG report is ready for download",
      type: "lab",
      read: false,
    },
    {
      user: doc1._id,
      message: "New appointment booked by Sneha Patil for tomorrow 09:00 AM",
      type: "appointment",
      read: false,
    },
    {
      user: doc1._id,
      message: "New appointment booked by Rohit Deshmukh for tomorrow 10:00 AM",
      type: "appointment",
      read: false,
    },
    {
      user: admin._id,
      message: "New patient Arjun Singh registered",
      type: "general",
      read: false,
    },
    {
      user: admin._id,
      message: "Payment of Rs.2,200 received from Rohit Deshmukh",
      type: "billing",
      read: false,
    },
  ]);

  console.log("\n✅ Seed data inserted successfully!");
  console.log("\n📋 Login Credentials:");
  console.log("  Admin:   admin@caresync.com   / admin123");
  console.log("  Doctor:  sharma@caresync.com  / doctor123");
  console.log("  Doctor:  patel@caresync.com   / doctor123");
  console.log("  Doctor:  mehta@caresync.com   / doctor123");
  console.log("  Patient: sneha@example.com    / patient123");
  console.log("  Patient: rohit@example.com    / patient123");
  console.log("  Patient: kavita@example.com   / patient123");
  console.log("  Patient: arjun@example.com    / patient123");
  console.log("\n📦 Collections in MongoDB:");
  console.log("  users      → admin + patients");
  console.log("  doctors    → doctors only");
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
