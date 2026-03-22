const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken, requireEO } = require('../middleware/auth');

// ─── Helper: check EO membership is active ───
const checkEOMembership = async (userId) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { role: true, eoMembershipExpiry: true }
    });
    if (!user || user.role !== 'EO') return false;
    if (!user.eoMembershipExpiry) return false;
    return new Date(user.eoMembershipExpiry) > new Date();
};

// ─── GET all events ───
router.get('/', async (req, res) => {
    try {
        const events = await prisma.event.findMany({
            include: {
                venue: true,
                tables: true,
                eo: { select: { id: true, name: true, username: true, avatarColor: true, photoUrl: true } }
            },
            orderBy: { date: 'asc' }
        });
        res.json(events);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── GET a single event ───
router.get('/:id', async (req, res) => {
    try {
        const event = await prisma.event.findUnique({
            where: { id: req.params.id },
            include: {
                venue: true,
                tables: true,
                eo: { select: { id: true, name: true, username: true, avatarColor: true, photoUrl: true } }
            }
        });
        if (!event) return res.status(404).json({ error: 'Event not found' });
        res.json(event);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── CREATE event (EO with active membership only) ───
router.post('/', authenticateToken, requireEO, async (req, res) => {
    const { venueId, title, date, layoutImage, posterUrl, description, location, instagramHandle, tables } = req.body;
    try {
        // Check active membership
        const hasActiveMembership = await checkEOMembership(req.user.id);
        if (!hasActiveMembership) {
            return res.status(403).json({
                error: 'Your EO membership has expired. Please renew to post events.',
                membershipExpired: true
            });
        }

        if (!title || !date) {
            return res.status(400).json({ error: 'Title and date are required' });
        }

        const event = await prisma.event.create({
            data: {
                title,
                date: new Date(date),
                layoutImage: layoutImage || null,
                posterUrl: posterUrl || null,
                description: description || null,
                location: location || null,
                instagramHandle: instagramHandle || null,
                eo: { connect: { id: req.user.id } },
                ...(venueId ? { venue: { connect: { id: venueId } } } : {}),
                tables: {
                    create: (tables || []).map(t => ({
                        name: t.name,
                        price: parseInt(t.price) || 0,
                        capacity: parseInt(t.capacity) || 1,
                        type: t.type || 'table'
                    }))
                }
            },
            include: { tables: true, venue: true, eo: { select: { id: true, name: true } } }
        });
        res.status(201).json(event);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── UPDATE event ───
router.put('/:id', authenticateToken, requireEO, async (req, res) => {
    const { venueId, title, date, layoutImage, posterUrl, description, location, instagramHandle } = req.body;
    try {
        const existingEvent = await prisma.event.findUnique({ where: { id: req.params.id } });
        if (!existingEvent) return res.status(404).json({ error: 'Event not found' });
        if (existingEvent.eoId !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

        const updatedEvent = await prisma.event.update({
            where: { id: req.params.id },
            data: {
                ...(title && { title }),
                ...(date && { date: new Date(date) }),
                ...(layoutImage !== undefined && { layoutImage }),
                ...(posterUrl !== undefined && { posterUrl }),
                ...(description !== undefined && { description }),
                ...(location !== undefined && { location }),
                ...(instagramHandle !== undefined && { instagramHandle }),
                ...(venueId && { venue: { connect: { id: venueId } } })
            },
            include: { tables: true, venue: true }
        });
        res.json(updatedEvent);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── DELETE event ───
router.delete('/:id', authenticateToken, requireEO, async (req, res) => {
    try {
        const existingEvent = await prisma.event.findUnique({ where: { id: req.params.id } });
        if (!existingEvent) return res.status(404).json({ error: 'Event not found' });
        if (existingEvent.eoId !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

        // Delete bookings first, then tables, then event
        const tables = await prisma.table.findMany({ where: { eventId: req.params.id } });
        for (const table of tables) {
            await prisma.booking.deleteMany({ where: { tableId: table.id } });
        }
        await prisma.table.deleteMany({ where: { eventId: req.params.id } });
        await prisma.event.delete({ where: { id: req.params.id } });

        res.json({ message: 'Event deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
