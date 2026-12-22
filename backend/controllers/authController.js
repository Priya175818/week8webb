const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const secure = process.env.NODE_ENV === "production";

const cookieOptions = () => ({
  httpOnly: true,
  secure: secure,
  sameSite: secure? "none" : "lax",
  maxAge: 24 * 60 * 60 * 1000,
  path: "/"
});

function sendSession(res, user) {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d"
  });
  res.cookie("token", token, cookieOptions());
}

exports.signup = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: "Name, email and password are required." });
    if (password.length < 8) return res.status(400).json({ success: false, message: "Password must contain at least 8 characters." });
    const normalizedEmail = email.toLowerCase().trim();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ success: false, message: "An account with this email already exists." });
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hashed });
    sendSession(res, user);
    res.status(201).json({ success: true, message: "Account created successfully.", user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { next(error); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required." });
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ success: false, message: "Incorrect email or password." });
    sendSession(res, user);
    res.json({ success: true, message: "Logged in successfully.", user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { next(error); }
};

exports.me = (req, res) => res.json({ success: true, user: { id: req.user._id, name: req.user.name, email: req.user.email } });
exports.logout = (req, res) => {
  res.clearCookie("token", { httpOnly: true, secure: secure, sameSite:  secure? "none" : "lax", path: "/" });
  res.json({ success: true, message: "Logged out successfully." });
};
