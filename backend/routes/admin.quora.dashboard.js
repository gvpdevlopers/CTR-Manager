const { businessDate, claimDateRange } = require("../utils/businessDate");
const express = require("express");
const TaskExecution = require("../models/TaskExecution");
const QuoraCTRCheck = require("../models/QuoraCTRCheck");
const QuoraAccount = require("../models/QuoraAccount");
const { protect, isAdmin } = require("../middlewares/authMiddleware");
const router = express.Router();
router.get("/", protect, isAdmin, async (req, res) => {
  try {
    const date = businessDate(); const { start, end } = claimDateRange(date);
    const [checks, claims] = await Promise.all([
      QuoraCTRCheck.find({ date }).populate("employeeId", "fullName username").populate("quoraAccountId", "userId").lean(),
      TaskExecution.find({ platform: "quora", taskId: { $in: ["daily_ctr", "daily_ctr_quora_profile_1", "daily_ctr_quora_profile_2"] }, taskDate: { $gte: start, $lt: end } }).populate("employeeId", "fullName username").sort({ markedDoneAt: 1 }).lean(),
    ]);
    const ids = [...new Set(claims.map(c => String(c.accountId)))];
    const accounts = await QuoraAccount.find({ _id: { $in: ids } }).select("userId name2 email2 profileUrl2").lean();
    const accountsById = new Map(accounts.map(a => [String(a._id), a]));
    const checksById = new Map(checks.filter(c => c.quoraAccountId).map(c => [String(c.quoraAccountId._id), c]));
    const seen = new Set(), rows = [];
    const expandedClaims = claims.flatMap(claim => {
      const number = /profile_([12])$/.exec(claim.taskId)?.[1];
      const account = accountsById.get(String(claim.accountId));
      return number ? [{ claim, number }] : [{ claim, number: "1" }, ...((account?.name2 || account?.email2 || account?.profileUrl2) ? [{ claim, number: "2" }] : [])];
    });
    for (const { claim, number } of expandedClaims) {
      const accountId = String(claim.accountId);
      const key = `${accountId}:${number}`; if (seen.has(key)) continue; seen.add(key);
      const check = checksById.get(accountId); const result = check?.profileResults?.[`profile${number}`] || (claim.taskId === "daily_ctr" && number === "1" && check?.claimMode !== "profile" ? check : null);
      const actual = result?.actual, status = result?.status || "pending";
      rows.push({ _id: key, userId: accountsById.get(accountId)?.userId || check?.quoraAccountId?.userId || "-", profile: `Profile ${number}`, status, following: actual && !["pending", "unavailable"].includes(status) ? actual.followingDelta : null, answers: actual && !["pending", "unavailable"].includes(status) ? `${actual.newAnswersCount ?? actual.answersDelta ?? 0} / 1` : null, questions: actual && !["pending", "unavailable"].includes(status) ? actual.questionsDelta : null, activityMeta: result?.activityMeta || null, error: result?.metadata?.error || (status === "pending" ? (claim.taskId === "daily_ctr" ? "Legacy claim; awaiting profile verification." : "Awaiting verification") : null), ctrDoneBy: claim.employeeId?.fullName || claim.employeeId?.username || "-", markedAt: claim.markedDoneAt, verifiedAt: result?.metadata?.verifiedAt || null });
    }
    // Preserve visibility for older results even when their original claim is missing.
    for (const check of checks) if (check.quoraAccountId && check.claimMode !== "profile" && !seen.has(`${check.quoraAccountId._id}:1`)) rows.push({ _id: `legacy-${check._id}`, userId: check.quoraAccountId.userId, profile: "Legacy result", status: check.status, following: check.actual?.followingDelta, answers: check.actual?.newAnswersCount, questions: check.actual?.questionsDelta, ctrDoneBy: check.employeeId?.fullName || "-", markedAt: null, verifiedAt: check.metadata?.verifiedAt, error: "Older row-level result." });
    const summary = { total: rows.length, done: 0, suspicious: 0, not_done: 0, pending: 0, unavailable: 0 };
    for (const row of rows) if (summary[row.status] !== undefined) summary[row.status]++;
    res.json({ rows, summary });
  } catch (error) { console.error("Quora dashboard error:", error.message); res.status(500).json({ message: "Failed to load Quora CTR dashboard" }); }
});
module.exports = router;
