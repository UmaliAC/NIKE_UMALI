const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

const router = express.Router();

// Helper to generate and log 6-digit OTP clearly in VS Code terminal
const generateAndLogOTP = (email, label = "NIKE VERIFICATION CODE") => {
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const verificationCodeExpires = new Date(Date.now() + 10 * 60 * 1000);

    console.log("\n========================================");
    console.log(`🔐 ${label} FOR ${email}: ${verificationCode}`);
    console.log("========================================\n");

    return { verificationCode, verificationCodeExpires };
};

// SIGN UP (Generates and prints 6-digit verification code to terminal)
router.post("/signup", async (req, res) => {
    console.log("\n========== NIKE SIGN UP REQUEST ==========");

    try {
        const { name, email, password } = req.body;
        console.log("Signup request received:", email);

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all fields."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });
        const hashedPassword = await bcrypt.hash(password, 10);
        const { verificationCode, verificationCodeExpires } = generateAndLogOTP(normalizedEmail);

        if (existingUser) {
            if (existingUser.isVerified) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already registered."
                });
            }

            // If user exists but never verified, refresh their code and allow them to verify
            existingUser.name = name;
            existingUser.password = hashedPassword;
            existingUser.verificationCode = verificationCode;
            existingUser.verificationCodeExpires = verificationCodeExpires;
            await existingUser.save();

            return res.status(200).json({
                success: true,
                message: "New verification code generated! Check your terminal.",
                email: normalizedEmail
            });
        }

        const newUser = new User({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            isVerified: false,
            verificationCode,
            verificationCodeExpires
        });

        await newUser.save();

        res.status(201).json({
            success: true,
            message: "Account created! Please check your terminal for the verification code.",
            email: normalizedEmail
        });

    } catch (error) {
        console.error("Signup Error:", error);
        res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter your email and password."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!user.isVerified) {
            const { verificationCode, verificationCodeExpires } = generateAndLogOTP(
                normalizedEmail,
                "LOGIN UNVERIFIED - NEW CODE"
            );
            user.verificationCode = verificationCode;
            user.verificationCodeExpires = verificationCodeExpires;
            await user.save();

            return res.status(403).json({
                success: false,
                message: "Please verify your email before logging in. A new code was printed in the terminal."
            });
        }

        console.log("SUCCESSFUL LOGIN:", user.email);

        res.status(200).json({
            success: true,
            message: "Login successful!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login Error:", error);
        res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
});

// VERIFY EMAIL
router.post("/verify-email", async (req, res) => {
    try {
        const { email, code } = req.body;

        if (!email || !code) {
            return res.status(400).json({ success: false, message: "Email and verification code are required." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(404).json({ success: false, message: "Account not found." });
        }

        if (user.isVerified) {
            return res.status(200).json({ success: true, message: "Account is already verified." });
        }

        if (user.verificationCode !== code.trim()) {
            return res.status(400).json({ success: false, message: "Invalid verification code." });
        }

        if (user.verificationCodeExpires && user.verificationCodeExpires < Date.now()) {
            return res.status(400).json({ success: false, message: "Verification code has expired." });
        }

        user.isVerified = true;
        user.verificationCode = null;
        user.verificationCodeExpires = null;
        await user.save();

        console.log("ACCOUNT VERIFIED SUCCESSFULLY:", normalizedEmail);

        res.status(200).json({ success: true, message: "Email verified successfully!" });
    } catch (error) {
        console.error("Verify Error:", error);
        res.status(500).json({ success: false, message: "Server error." });
    }
});

// RESEND VERIFICATION
router.post("/resend-verification", async (req, res) => {
    console.log("\n========== RESEND CODE REQUEST ==========");

    try {
        const { email } = req.body;
        console.log("Resend requested for:", email);

        if (!email) {
            return res.status(400).json({ success: false, message: "Email is required." });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(404).json({ success: false, message: "Account not found." });
        }

        if (user.isVerified) {
            return res.status(200).json({ success: true, message: "Account is already verified." });
        }

        const { verificationCode, verificationCodeExpires } = generateAndLogOTP(
            normalizedEmail,
            "RESENT NIKE CODE"
        );
        user.verificationCode = verificationCode;
        user.verificationCodeExpires = verificationCodeExpires;
        await user.save();

        res.status(200).json({ success: true, message: "Verification code resent!" });
    } catch (error) {
        console.error("Resend Error:", error);
        res.status(500).json({ success: false, message: "Server error." });
    }
});

// UPDATE ACCOUNT DETAILS
router.put("/update-profile", async (req, res) => {
    try {
        const { oldEmail, name, email } = req.body;

        if (!oldEmail || !name || !email) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required."
            });
        }

        const normalizedOldEmail = oldEmail.trim().toLowerCase();
        const normalizedNewEmail = email.trim().toLowerCase();

        const user = await User.findOne({ email: normalizedOldEmail });
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Account not found."
            });
        }

        // Prevent changing to an email already used by another user
        if (normalizedNewEmail !== normalizedOldEmail) {
            const emailTaken = await User.findOne({ email: normalizedNewEmail });
            if (emailTaken) {
                return res.status(409).json({
                    success: false,
                    message: "That email address is already in use."
                });
            }
        }

        user.name = name.trim();
        user.email = normalizedNewEmail;
        await user.save();

        console.log("ACCOUNT UPDATED:", normalizedNewEmail);

        res.status(200).json({
            success: true,
            message: "Account details updated successfully.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Update Profile Error:", error);
        res.status(500).json({
            success: false,
            message: "Server error while updating profile."
        });
    }
});

// DELETE ACCOUNT
router.delete("/delete-account", async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const deletedUser = await User.findOneAndDelete({ email: normalizedEmail });

        if (!deletedUser) {
            return res.status(404).json({
                success: false,
                message: "Account not found."
            });
        }

        console.log("ACCOUNT DELETED:", normalizedEmail);

        res.status(200).json({
            success: true,
            message: "Account deleted successfully."
        });

    } catch (error) {
        console.error("Delete Account Error:", error);
        res.status(500).json({
            success: false,
            message: "Server error while deleting account."
        });
    }
});

module.exports = router;