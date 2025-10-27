const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema({
  message: String,
  read: { type: Boolean, default: false },
  date: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: {
    type: String,
    enum: ["student", "staff", "advisor", "hod", "principal"],
    default: "student"
  },
  dept: String,
  notifications: [notificationSchema]
});

module.exports = mongoose.model("User", userSchema);
