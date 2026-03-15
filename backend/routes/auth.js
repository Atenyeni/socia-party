const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const nodemailer = require('nodemailer');
const { OAuth2Client } = require('google-auth-library');

const router = express.Router();
const prisma = new PrismaClient();

// Keep this secret in .env for production
const JWT_SECRET = process.env.JWT_SECRET || 'SOCIA_SUPER_SECRET_KEY_123';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// Real SMTP Configuration (Gmail by default, needs App Passwords)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Helper to generate verification token
const generateVerificationToken = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

// -- 1. SIGNUP ENDPOINT --
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Check if user exists
        const existingUser = await prisma.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Generate verification token
        const verificationToken = generateVerificationToken();

        // Create User
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
                verificationToken,
                isEmailVerified: false
            }
        });

        // Send Verification Email
        const verificationUrl = `http://localhost:5173/verify-email/${verificationToken}`;

        try {
            const info = await transporter.sendMail({
                from: '"Socia Team" <noreply@socia.com>',
                to: email,
                subject: 'Verify Your Socia Account',
                html: `
                    <h2>Welcome to Socia!</h2>
                    <p>Hi ${name},</p>
                    <p>Please click the button below to verify your email address and activate your account.</p>
                    <a href="${verificationUrl}" style="background-color: #f97316; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin-top: 10px;">Verify Email</a>
                    <p>Or copy this link to your browser: <br> ${verificationUrl}</p>
                `
            });
            console.log('Verification email info:', nodemailer.getTestMessageUrl(info));
        } catch (emailError) {
            console.error("Failed to send email", emailError);
            // We still return success but maybe user will need to request a new link later
        }

        return res.status(201).json({
            message: 'User registered successfully. Please check your email to verify your account.',
            userId: user.id
        });

    } catch (error) {
        console.error('Signup error:', error);
        return res.status(500).json({ error: 'Something went wrong during signup' });
    }
});

// -- 2. VERIFY EMAIL ENDPOINT --
router.get('/verify/:token', async (req, res) => {
    try {
        const { token } = req.params;

        // Find user with this token
        const user = await prisma.user.findFirst({
            where: { verificationToken: token }
        });

        if (!user) {
            return res.status(400).json({ error: 'Invalid or expired verification token' });
        }

        // Update user status
        await prisma.user.update({
            where: { id: user.id },
            data: {
                isEmailVerified: true,
                verificationToken: null // Clear token after use
            }
        });

        return res.status(200).json({ message: 'Email verified successfully! You can now login.' });

    } catch (error) {
        console.error('Verify error:', error);
        return res.status(500).json({ error: 'Something went wrong during verification' });
    }
});

// -- 3. LOGIN ENDPOINT --
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Find user
        const user = await prisma.user.findUnique({
            where: { email }
        });

        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Check verification status
        if (!user.isEmailVerified) {
            return res.status(403).json({ error: 'Please verify your email before logging in. Check your inbox.' });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, role: user.role, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' } // Token valid for 7 days
        );

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ error: 'Something went wrong during login' });
    }
});

const { authenticateToken } = require('../middleware/auth');

// -- 4. GET CURRENT USER PROFILE --
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isEmailVerified: true
            }
        });

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        return res.status(200).json(user);
    } catch (error) {
        console.error('Fetch profile error:', error);
        return res.status(500).json({ error: 'Server error' });
    }
});

// -- 5. UPGRADE TO EO --
router.post('/upgrade', authenticateToken, async (req, res) => {
    try {
        const updatedUser = await prisma.user.update({
            where: { id: req.user.id },
            data: { role: 'EO' }
        });

        const token = jwt.sign(
            { id: updatedUser.id, role: updatedUser.role, email: updatedUser.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({ message: 'Upgraded to EO successfully', user: updatedUser, token });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// -- 6. GOOGLE SIGN-IN ENDPOINT --
router.post('/google', async (req, res) => {
    try {
        const { googleToken } = req.body;

        // Verify token with Google
        const ticket = await googleClient.verifyIdToken({
            idToken: googleToken,
            audience: GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        const email = payload.email;
        const name = payload.name;
        // Optionally get picture: payload.picture

        // Find existing user or create a new one
        let user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            // New user from Google
            // Since they logged in with Google, we consider their email verified
            user = await prisma.user.create({
                data: {
                    name,
                    email,
                    password: await bcrypt.hash(Math.random().toString(36).slice(-8), 10), // Random password
                    isEmailVerified: true, // Google accounts are implicitly verified
                }
            });
        } else if (!user.isEmailVerified) {
            // If they signed up manually but never verified, logging in with Google verifies them
            user = await prisma.user.update({
                where: { email },
                data: { isEmailVerified: true, verificationToken: null }
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { id: user.id, role: user.role, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(200).json({
            message: 'Google login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Google login error:', error);
        return res.status(500).json({ error: 'Failed to authenticate with Google' });
    }
});

module.exports = router;
