const User = require("../models/User");
const { hashPassword, comparePassword } = require("../utils/hashPassword");

exports.createEmployee = async (req, res) => {
  try {
    const { fullName, username, password } = req.body;

    if (!fullName || !username || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const exists = await User.findOne({ username });
    if (exists) {
      return res.status(400).json({ message: "Username already exists" });
    }

    const hashed = await hashPassword(password);

    const employee = await User.create({
      fullName,
      username,
      passwordHash: hashed,
      role: "employee",
      createdByAdminId: req.user._id,
    });

    res.status(201).json({
      message: "Employee created successfully",
      employee: {
        _id: employee._id,
        fullName: employee.fullName,
        username: employee.username,
        isActive: employee.isActive,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to create employee" });
  }
};

//  Get all employees
exports.getAllEmployees = async (req, res) => {
  try {
    const employees = await User.find({ role: "employee" }).select(
      "-passwordHash"
    );
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch employees" });
  }
};

//  Activate / Deactivate employee
exports.updateEmployeeStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const employee = await User.findById(id);
    if (!employee || employee.role !== "employee") {
      return res.status(404).json({ message: "Employee not found" });
    }

    employee.isActive = !employee.isActive;
    employee.tokenVersion = (employee.tokenVersion || 0) + 1;
    await employee.save();

    res.json({
      message: "Employee status updated",
      isActive: employee.isActive,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to update employee status" });
  }
};

//  Reset employee password
exports.resetEmployeePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    if (typeof newPassword !== "string" || !newPassword.trim()) {
      return res.status(400).json({ message: "A new password is required" });
    }

    const employee = await User.findById(id);
    if (!employee || employee.role !== "employee") {
      return res.status(404).json({ message: "Employee not found" });
    }

    const newHashed = await hashPassword(newPassword);
    employee.passwordHash = newHashed;
    employee.tokenVersion = (employee.tokenVersion || 0) + 1;
    await employee.save();

    res.json({ message: "Employee password reset successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to reset password" });
  }
};

//  Delete employee (optional but recommended)
exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    const employee = await User.findById(id);
    if (!employee || employee.role !== "employee") {
      return res.status(404).json({ message: "Employee not found" });
    }

    await employee.deleteOne();
    res.json({ message: "Employee deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete employee" });
  }
};

// User-management routes are admin-only. Existing employee routes remain unchanged.
exports.getManagedUsers = async (_req, res) => {
  try { const users = await User.find({ role: { $in: ["admin", "employee"] } }).select("fullName username role isActive").sort({ role: 1, fullName: 1 }); return res.json(users); }
  catch { return res.status(500).json({ message: "Failed to load users" }); }
};

exports.updateManagedUser = async (req, res) => {
  try {
    const { fullName, username, newPassword, currentPassword } = req.body;
    if (typeof fullName !== "string" || !fullName.trim() || typeof username !== "string" || !username.trim()) return res.status(400).json({ message: "Name and username are required." });
    if (newPassword !== undefined && (typeof newPassword !== "string" || !newPassword.trim() || newPassword !== newPassword.trim() || Buffer.byteLength(newPassword, "utf8") > 72)) return res.status(400).json({ message: "Enter a password of up to 72 UTF-8 bytes without leading or trailing spaces." });
    const target = await User.findById(req.params.id);
    if (!target || !["admin", "employee"].includes(target.role)) return res.status(404).json({ message: "User not found." });
    if (target.role === "admin") {
      if (typeof currentPassword !== "string" || !currentPassword) return res.status(400).json({ message: "Enter your current admin password to update an admin account." });
      const actor = await User.findById(req.user._id);
      if (!actor || !(await comparePassword(currentPassword, actor.passwordHash))) return res.status(403).json({ message: "Current admin password is incorrect." });
    }
    target.fullName = fullName.trim(); target.username = username.trim();
    if (newPassword !== undefined) { target.passwordHash = await hashPassword(newPassword); target.tokenVersion = (target.tokenVersion || 0) + 1; }
    await target.save();
    return res.json({ user: { _id: target._id, fullName: target.fullName, username: target.username, role: target.role, isActive: target.isActive }, passwordChanged: newPassword !== undefined });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "That username is already in use." });
    if (error.name === "CastError") return res.status(404).json({ message: "User not found." });
    return res.status(500).json({ message: "Unable to update user." });
  }
};
