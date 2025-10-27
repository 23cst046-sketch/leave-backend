const express = require("express");
const router = express.Router();
const Leave = require("../models/Leave");
const User = require("../models/User");
const auth = require("../middleware/auth");
const { pushNotification } = require("../utils/notify");

// Apply leave
router.post("/apply", auth, async (req, res) => {
  const { type, reason, fromDate, toDate } = req.body;
  const applicant = req.user;

  let flow = [];
  if (applicant.role === "student") flow = [{ role: "advisor" }, { role: "hod" }, { role: "principal" }];
  else if (applicant.role === "staff") flow = [{ role: "hod" }, { role: "principal" }];

  for (let step of flow) {
    const approver = await User.findOne({ role: step.role, dept: applicant.dept });
    if (approver) step.approver = approver._id;
  }

  const leave = new Leave({ applicant: applicant._id, type, reason, fromDate, toDate, statusFlow: flow });
  await leave.save();

  if (flow[0]?.approver) pushNotification(flow[0].approver, `New leave from ${applicant.name}`);
  res.json({ msg: "Leave applied successfully", leave });
});

// Approve/Reject
router.post("/:id/decide", auth, async (req, res) => {
  const { decision, remark } = req.body;
  const leave = await Leave.findById(req.params.id).populate("applicant");

  const step = leave.statusFlow.find(
    (s) => String(s.approver) === String(req.user._id) && s.status === "pending"
  );
  if (!step) return res.status(403).json({ msg: "No pending approval for you" });

  step.status = decision;
  step.remark = remark;
  step.decidedAt = new Date();

  if (decision === "rejected") {
    leave.finalStatus = "rejected";
    await leave.save();
    pushNotification(leave.applicant._id, `Your leave was rejected`);
  } else {
    const nextStep = leave.statusFlow.find((s) => s.status === "pending");
    if (!nextStep) {
      leave.finalStatus = "approved";
      pushNotification(leave.applicant._id, `Your leave has been approved`);
    } else if (nextStep.approver) {
      pushNotification(nextStep.approver, `New leave awaiting your approval`);
    }
    await leave.save();
  }

  res.json({ msg: "Decision updated", leave });
});

module.exports = router;
