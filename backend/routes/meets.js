const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// ─── GET all meets (with host info and participant count) ───
router.get('/', async (req, res) => {
    try {
        const meets = await prisma.meet.findMany({
            include: {
                host: {
                    select: { id: true, name: true, username: true, avatarColor: true, photoUrl: true }
                },
                participants: {
                    where: { status: { in: ['APPROVED', 'PAID'] } },
                    select: { id: true }
                }
            },
            orderBy: { date: 'asc' }
        });

        const result = meets.map(m => ({
            id: m.id,
            hostId: m.hostId,
            hostName: m.host.name,
            hostUsername: m.host.username,
            hostAvatarColor: m.host.avatarColor,
            hostPhotoUrl: m.host.photoUrl,
            title: m.title,
            location: m.location,
            date: m.date,
            time: m.time,
            totalSlots: m.totalSlots,
            currentSlots: m.participants.length,
            price: m.price,
            description: m.description,
            isoDate: m.isoDate,
        }));

        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── GET single meet with participants ───
router.get('/:id', async (req, res) => {
    try {
        const meet = await prisma.meet.findUnique({
            where: { id: req.params.id },
            include: {
                host: {
                    select: { id: true, name: true, username: true, avatarColor: true, photoUrl: true }
                },
                participants: {
                    include: {
                        user: { select: { id: true, name: true, username: true, avatarColor: true, photoUrl: true } }
                    }
                }
            }
        });
        if (!meet) return res.status(404).json({ error: 'Meet not found' });
        res.json(meet);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── CREATE a new meet ───
router.post('/', authenticateToken, async (req, res) => {
    const { title, location, date, time, totalSlots, price, description } = req.body;
    try {
        if (!title || !location || !date || !time || !totalSlots) {
            return res.status(400).json({ error: 'Missing required fields: title, location, date, time, totalSlots' });
        }

        const meetDate = new Date(date);
        const isoDate = meetDate.toISOString().split('T')[0];

        const meet = await prisma.meet.create({
            data: {
                hostId: req.user.id,
                title,
                location,
                date: meetDate,
                time,
                totalSlots: parseInt(totalSlots),
                price: parseInt(price) || 0,
                description: description || null,
                isoDate,
            },
            include: {
                host: { select: { id: true, name: true, username: true, avatarColor: true, photoUrl: true } }
            }
        });

        res.status(201).json({
            ...meet,
            currentSlots: 0,
            hostName: meet.host.name,
            hostPhotoUrl: meet.host.photoUrl,
            hostAvatarColor: meet.host.avatarColor,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── JOIN a meet (free) or request to join (creates participant record) ───
router.post('/:id/join', authenticateToken, async (req, res) => {
    const { prName } = req.body;
    try {
        const meet = await prisma.meet.findUnique({ where: { id: req.params.id } });
        if (!meet) return res.status(404).json({ error: 'Meet not found' });

        // Check if already joined
        const existing = await prisma.meetParticipant.findUnique({
            where: { meetId_userId: { meetId: req.params.id, userId: req.user.id } }
        });
        if (existing) return res.status(400).json({ error: 'Already joined or requested', status: existing.status });

        // Count current participants
        const count = await prisma.meetParticipant.count({
            where: { meetId: req.params.id, status: { in: ['APPROVED', 'PAID'] } }
        });
        if (count >= meet.totalSlots) return res.status(400).json({ error: 'Meet is full' });

        if (meet.price === 0) {
            // Free meet: auto-approve
            const participant = await prisma.meetParticipant.create({
                data: {
                    meetId: req.params.id,
                    userId: req.user.id,
                    status: 'APPROVED',
                    prName: prName || null,
                }
            });
            return res.json({ status: 'APPROVED', participant });
        } else {
            // Paid meet: create PENDING participant record, frontend will handle payment
            const participant = await prisma.meetParticipant.create({
                data: {
                    meetId: req.params.id,
                    userId: req.user.id,
                    status: 'PENDING',
                    prName: prName || null,
                }
            });
            return res.json({ status: 'PENDING', participantId: participant.id, requiresPayment: true, price: meet.price });
        }
    } catch (error) {
        if (error.code === 'P2002') return res.status(400).json({ error: 'Already joined' });
        res.status(500).json({ error: error.message });
    }
});

// ─── GET participants for a meet ───
router.get('/:id/participants', async (req, res) => {
    try {
        const participants = await prisma.meetParticipant.findMany({
            where: { meetId: req.params.id, status: { in: ['APPROVED', 'PAID'] } },
            include: {
                user: { select: { id: true, name: true, username: true, avatarColor: true, photoUrl: true } }
            }
        });
        res.json(participants);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── GET join status for current user ───
router.get('/:id/join-status', authenticateToken, async (req, res) => {
    try {
        const participant = await prisma.meetParticipant.findUnique({
            where: { meetId_userId: { meetId: req.params.id, userId: req.user.id } }
        });
        if (!participant) return res.json({ status: null });
        res.json({ status: participant.status });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── DELETE a meet (host only) ───
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const meet = await prisma.meet.findUnique({ where: { id: req.params.id } });
        if (!meet) return res.status(404).json({ error: 'Meet not found' });
        if (meet.hostId !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

        await prisma.meetParticipant.deleteMany({ where: { meetId: req.params.id } });
        await prisma.meet.delete({ where: { id: req.params.id } });
        res.json({ message: 'Meet deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
