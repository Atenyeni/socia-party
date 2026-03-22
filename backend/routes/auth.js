const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const nodemailer = require('nodemailer');
const { OAuth2Client } = require('google-auth-library');

const router = express.Router();
const prisma = new PrismaClient();

const JWT_SECRET = process.env.JWT_SECRET || 'SOCIA_SUPER_SECRET_KEY_123';
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

// Email transporter (Gmail App Password)
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const generateVerificationToken = () => {
    return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const sendVerificationEmail = async (email, name, token) => {
    const verificationUrl = `${FRONTEND_URL}/verify-email/${token}`;
    await transporter.sendMail({
        from: `"Socia Team" <${process.env.EMAIL_USER || 'noreply@socia.app'}>`,
        to: email,
        subject: 'Verify Your Socia Account',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fff; padding: 40px; border-radius: 16px;">
                <h1 style="color: #ff6b00; margin-bottom: 8px;">Welcome to Socia! 🎉</h1>
                <p style="color: #ccc;">Hi <strong>${name}</strong>,</p>
                <p style="color: #ccc;">Click the button below to verify your email and start discovering events.</p>
                <a href="${verificationUrl}" style="display: inline-block; background: #ff6b00; color: white; padding: 14px 32px; text-decoration: none; border-radius: 50px; font-weight: bold; margin: 20px 0;">
                    Verify My Email →
                </a>
                <p style="color: #666; font-size: 12px; margin-top: 24px;">Or copy this link: ${verificationUrl}</p>
                <p style="color: #666; font-size: 12px;">This link expires in 24 hours. If you didn't sign up, ignore this email.</p>
            </div>
        `
    });
};

// -- 1. SIGNUP --
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) return res.status(400).json({ error: 'Email already registered' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const verificationToken = generateVerificationToken();

        const user = await prisma.user.create({
            data: { name, email, password: hashedPassword, verificationToken, isEmailVerified: false }
        });

        // Attempt to send email (non-blocking)
        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            sendVerificationEmail(email, name, verificationToken).catch(err => {
                console.error('Email send failed (non-critical):', err.message);
            });
        } else {
            console.log(`[DEV] Verification URL: ${FRONTEND_URL}/verify-email/${verificationToken}`);
        }

        return res.status(201).json({
            message: 'Account created! Please check your email to verify.',
            userId: user.id,
            // In dev mode without email, expose token so dev can test
            ...((!process.env.EMAIL_USER) && { devVerifyToken: verificationToken })
        });
    } catch (error) {
        console.error('Signup error:', error);
        return res.status(500).json({ error: 'Something went wrong during signup' });
    }
});

// -- 2. VERIFY EMAIL --
router.get('/verify/:token', async (req, res) => {
    try {
        const { token } = req.params;
        const user = await prisma.user.findFirst({ where: { verificationToken: token } });

        if (!user) return res.status(400).json({ error: 'Invalid or expired verification token' });

        await prisma.user.update({
            where: { id: user.id },
            data: { isEmailVerified: true, verificationToken: null }
        });

        const jwtToken = jwt.sign(
            { id: user.id, role: user.role, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(200).json({
            message: 'Email verified! Logging you in...',
            token: jwtToken,
            user: { id: user.id, name: user.name, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error('Verify error:', error);
        return res.status(500).json({ error: 'Verification failed' });
    }
});

// -- 3. RESEND VERIFICATION EMAIL --
router.post('/resend-verification', async (req, res) => {
    try {
        const { email } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) return res.status(404).json({ error: 'No account found with this email' });
        if (user.isEmailVerified) return res.status(400).json({ error: 'Email already verified' });

        const newToken = generateVerificationToken();
        await prisma.user.update({
            where: { id: user.id },
            data: { verificationToken: newToken }
        });

        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            await sendVerificationEmail(email, user.name, newToken);
        } else {
            console.log(`[DEV] New verify URL: ${FRONTEND_URL}/verify-email/${newToken}`);
        }

        res.json({ message: 'Verification email resent. Please check your inbox.' });
    } catch (err) {
        console.error('Resend verification error:', err);
        res.status(500).json({ error: 'Failed to resend verification email' });
    }
});

// -- 4. LOGIN --
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) return res.status(401).json({ error: 'Invalid email or password' });
        if (!user.isEmailVerified) {
            return res.status(403).json({
                error: 'Email not verified. Please check your inbox.',
                needsVerification: true,
                email: user.email
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: 'Invalid email or password' });

        const token = jwt.sign(
            { id: user.id, role: user.role, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: user.id, name: user.name, email: user.email, role: user.role,
                username: user.username, bio: user.bio, avatarColor: user.avatarColor,
                photoUrl: user.photoUrl, gender: user.gender, age: user.age,
                eoMembershipExpiry: user.eoMembershipExpiry
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ error: 'Login failed' });
    }
});

const { authenticateToken } = require('../middleware/auth');

// -- 5. GET CURRENT USER --
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true, name: true, email: true, role: true, isEmailVerified: true,
                username: true, bio: true, avatarColor: true, photoUrl: true,
                gender: true, age: true, eoMembershipExpiry: true
            }
        });
        if (!user) return res.status(404).json({ error: 'User not found' });
        return res.status(200).json(user);
    } catch (error) {
        return res.status(500).json({ error: 'Server error' });
    }
});

// -- 6. UPDATE PROFILE --
router.put('/profile', authenticateToken, async (req, res) => {
    try {
        const { name, username, bio, avatarColor, photoUrl, gender, age } = req.body;
        if (username) {
            const existing = await prisma.user.findUnique({ where: { username } });
            if (existing && existing.id !== req.user.id) {
                return res.status(400).json({ error: 'Username already taken' });
            }
        }
        const updatedUser = await prisma.user.update({
            where: { id: req.user.id },
            data: { name, username, bio, avatarColor, photoUrl, gender, age: age ? parseInt(age) : null },
            select: {
                id: true, name: true, email: true, role: true, username: true,
                bio: true, avatarColor: true, photoUrl: true, gender: true, age: true,
                eoMembershipExpiry: true
            }
        });
        return res.status(200).json(updatedUser);
    } catch (error) {
        console.error('Update profile error:', error);
        return res.status(500).json({ error: 'Failed to update profile' });
    }
});

// -- 7. UPGRADE TO EO (after Midtrans payment via webhook, but also manual for dev) --
router.post('/upgrade', authenticateToken, async (req, res) => {
    try {
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + 30);

        const updatedUser = await prisma.user.update({
            where: { id: req.user.id },
            data: { role: 'EO', eoMembershipExpiry: expiry },
            select: {
                id: true, name: true, email: true, role: true, username: true,
                bio: true, avatarColor: true, photoUrl: true, gender: true, age: true,
                eoMembershipExpiry: true
            }
        });

        const token = jwt.sign(
            { id: updatedUser.id, role: updatedUser.role, email: updatedUser.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({ message: 'Upgraded to EO', user: updatedUser, token });
    } catch (error) {
        console.error('Upgrade error:', error);
        res.status(500).json({ error: 'Failed to process upgrade' });
    }
});

// -- 8. GOOGLE SIGN-IN --
router.post('/google', async (req, res) => {
    try {
        const { googleToken } = req.body;
        if (!googleToken) return res.status(400).json({ error: 'Missing Google token' });
        if (!GOOGLE_CLIENT_ID) return res.status(500).json({ error: 'Google OAuth not configured on server' });

        let payload;
        try {
            const ticket = await googleClient.verifyIdToken({
                idToken: googleToken,
                audience: GOOGLE_CLIENT_ID,
            });
            payload = ticket.getPayload();
        } catch (verifyErr) {
            console.error('Google token verify failed:', verifyErr.message);
            return res.status(401).json({ error: 'Invalid Google token. Please try again.' });
        }

        const email = payload.email;
        const name = payload.name;
        const photoUrl = payload.picture;

        let user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            user = await prisma.user.create({
                data: {
                    name, email, photoUrl,
                    password: await bcrypt.hash(Math.random().toString(36).slice(-12), 10),
                    isEmailVerified: true,
                }
            });
        } else if (!user.isEmailVerified) {
            user = await prisma.user.update({
                where: { email },
                data: { isEmailVerified: true, verificationToken: null, ...(photoUrl && !user.photoUrl ? { photoUrl } : {}) }
            });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        return res.status(200).json({
            message: 'Google login successful',
            token,
            user: {
                id: user.id, name: user.name, email: user.email, role: user.role,
                username: user.username, bio: user.bio, avatarColor: user.avatarColor,
                photoUrl: user.photoUrl, gender: user.gender, age: user.age,
                eoMembershipExpiry: user.eoMembershipExpiry
            }
        });
    } catch (error) {
        console.error('Google login error:', error);
        return res.status(500).json({ error: 'Failed to authenticate with Google' });
    }
});

module.exports = router;
