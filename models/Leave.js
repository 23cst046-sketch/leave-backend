const mongoose = require("mongoose");

const flowStepSchema = new mongoose.Schema({
  role: String,
  approver: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  remark: String,
  decidedAt: Date
});

const leaveSchema = new mongoose.Schema({
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  type: { type: String, enum: ["leave", "onduty", "phd", "occasional"], required: true },
  reason: String,
  fromDate: Date,
  toDate: Date,
  appliedAt: { type: Date, default: Date.now },
  statusFlow: [flowStepSchema],
  finalStatus: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" }
});

module.exports = mongoose.model("Leave", leaveSchema);
