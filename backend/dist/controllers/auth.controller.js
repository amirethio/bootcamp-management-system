"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.updateProfile = exports.profile = exports.changePassword = exports.resetConfirm = exports.resetRequest = exports.refreshToken = exports.login = void 0;
const User_model_1 = __importDefault(require("../models/User.model"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const jwtHelper_1 = require("../utils/jwtHelper");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const mailer_1 = __importDefault(require("../utils/mailer"));
const login = async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res
            .status(400)
            .json({ message: "Username and password are required" });
    }
    try {
        const user = await User_model_1.default.findOne({ username }).select("+password");
        if (!user) {
            return res.status(401).json({ message: "Invalid username or password" });
        }
        if (user.status === "Suspended") {
            return res.status(403).json({
                message: "Your account is suspended. Please contact administration.",
            });
        }
        const isPasswordValid = await bcrypt_1.default.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Invalid username or password" });
        }
        const accessToken = (0, jwtHelper_1.generateAccessToken)(user);
        const refreshToken = (0, jwtHelper_1.generateRefreshToken)(user);
        user.refreshToken = refreshToken;
        await user.save();
        res.status(200).json({
            message: "Login successful",
            user: {
                _id: user._id,
                username: user.username,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                divisions: user.divisions,
                status: user.status,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
            },
            accessToken,
            refreshToken,
        });
    }
    catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.login = login;
const refreshToken = async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken)
        return res.status(400).json({ message: "Refresh token is required" });
    try {
        const decoded = (0, jwtHelper_1.verifyRefreshToken)(refreshToken);
        const user = await User_model_1.default.findById(decoded.id);
        if (!user || user.refreshToken !== refreshToken)
            return res.status(401).json({ message: "Invalid refresh token" });
        const newAccessToken = (0, jwtHelper_1.generateAccessToken)(user);
        const newRefreshToken = (0, jwtHelper_1.generateRefreshToken)(user);
        user.refreshToken = newRefreshToken;
        await user.save();
        res
            .status(200)
            .json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    }
    catch (error) {
        res.status(401).json({ message: "Invalid refresh token" });
    }
};
exports.refreshToken = refreshToken;
const resetRequest = async (req, res) => {
    const { email } = req.body;
    if (!email)
        return res.status(400).json({ message: "Email is required" });
    try {
        const user = await User_model_1.default.findOne({ email });
        if (!user)
            return res.status(404).json({ message: "User not found" });
        const resetToken = jsonwebtoken_1.default.sign({ id: user._id }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "1hr" });
        const resetLink = `${process.env.FRONTEND_URL}?token=${resetToken}`;
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: "Password Reset Request",
            html: `
                <h3>Hello ${user.firstName},</h3>
                <p>You requested a password reset. Click the link below to reset your password:</p>
                <a href="${resetLink}" style="padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
                <p>If you did not request this, please ignore this email.</p>
            `,
        };
        await mailer_1.default.sendMail(mailOptions);
        res.status(200).json({ message: "Password reset link sent to your email" });
    }
    catch (error) {
        console.log("Error", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.resetRequest = resetRequest;
const resetConfirm = async (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword)
        return res
            .status(400)
            .json({ message: "Token and new password are required" });
    try {
        const decoded = (0, jwtHelper_1.verifyAccessToken)(token);
        const user = await User_model_1.default.findById(decoded.id).select("+password");
        if (!user)
            return res.status(404).json({ message: "User not found" });
        const hashedPassword = await bcrypt_1.default.hash(newPassword, 10);
        user.password = hashedPassword;
        user.refreshToken = null;
        await user.save();
        return res.status(200).json({ message: "Password reset successful" });
    }
    catch (error) {
        res.status(400).json({
            error: "Invalid or expired token",
            message: "Link has expired or is invalid",
        });
    }
};
exports.resetConfirm = resetConfirm;
const changePassword = async (req, res) => {
    const { id } = req.user;
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword)
        return res
            .status(400)
            .json({ message: "Current and new passwords are required" });
    try {
        const user = await User_model_1.default.findById(id).select("+password");
        if (!user)
            return res.status(404).json({ message: "User not found" });
        const isMatch = await bcrypt_1.default.compare(currentPassword, user.password);
        if (!isMatch)
            return res.status(401).json({ message: "Current password is incorrect" });
        const hashedPassword = await bcrypt_1.default.hash(newPassword, 10);
        user.password = hashedPassword;
        user.refreshToken = null;
        await user.save();
        res.status(200).json({ message: "Password changed successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.changePassword = changePassword;
const profile = async (req, res) => {
    const { id } = req.user;
    try {
        const user = await User_model_1.default.findById(id).select("-password -refreshToken");
        if (!user)
            return res.status(404).json({ message: "User not found" });
        res.status(200).json({ user });
    }
    catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.profile = profile;
const updateProfile = async (req, res) => {
    const { id } = req.user;
    const { firstName, lastName, email, username } = req.body;
    try {
        const user = await User_model_1.default.findById(id);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        user.firstName = firstName || user.firstName;
        user.lastName = lastName || user.lastName;
        user.email = email || user.email;
        user.username = username || user.username;
        await user.save();
        res.status(200).json({ message: "Profile updated successfully", user });
    }
    catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.updateProfile = updateProfile;
const logout = async (req, res) => {
    const { id } = req.user;
    try {
        const user = await User_model_1.default.findById(id);
        if (!user)
            return res.status(404).json({ message: "User not found" });
        user.refreshToken = null;
        await user.save();
        res.status(200).json({ message: "Logged out successfully" });
    }
    catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};
exports.logout = logout;
