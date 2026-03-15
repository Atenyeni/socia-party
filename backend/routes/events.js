const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken, requireEO } = require('../middleware/auth');

// Get all events
router.get('/', async (req, res) => {
    try {
        const events = await prisma.event.findMany({
            include: { venue: true, tables: true }
        });
        res.json(events);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get a single event and its tables
router.get('/:id', async (req, res) => {
    try {
        const event = await prisma.event.findUnique({
            where: { id: req.params.id },
            include: { venue: true, tables: true }
        });
        if (!event) return res.status(404).json({ error: 'Event not found' });
        res.json(event);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create an event (EO only)
router.post('/', authenticateToken, requireEO, async (req, res) => {
    const { venueId, title, date, layoutImage, tables } = req.body;
    try {
        // Create event with nested tables
        const event = await prisma.event.create({
            data: {
                title,
                date: new Date(date),
                layoutImage,
                eo: { connect: { id: req.user.id } },
                venue: { connect: { id: venueId } },
                tables: {
                    create: tables || [] // array of { name, price, capacity }
                }
            },
            include: { tables: true }
        });
        res.status(201).json(event);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update an event
router.put('/:id', authenticateToken, requireEO, async (req, res) => {
    const { venueId, title, date, layoutImage, tables } = req.body;
    try {
        // Find existing event to ensure user owns it
        const existingEvent = await prisma.event.findUnique({
            where: { id: req.params.id }
        });

        if (!existingEvent) return res.status(404).json({ error: 'Event not found' });
        if (existingEvent.eoId !== req.user.id) return res.status(403).json({ error: 'Unauthorized to edit this event' });

        const updatedEvent = await prisma.event.update({
            where: { id: req.params.id },
            data: {
                ...(title && { title }),
                ...(date && { date: new Date(date) }),
                ...(layoutImage !== undefined && { layoutImage }),
                ...(venueId && { venue: { connect: { id: venueId } } })
                // Note: Updating nested tables can be complex (delete old, add new), 
                // but we will keep it simple here by omitting table updates for now.
            },
            include: { tables: true, venue: true }
        });
        res.json(updatedEvent);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete an event
router.delete('/:id', authenticateToken, requireEO, async (req, res) => {
    try {
        const existingEvent = await prisma.event.findUnique({
            where: { id: req.params.id }
        });

        if (!existingEvent) return res.status(404).json({ error: 'Event not found' });
        if (existingEvent.eoId !== req.user.id) return res.status(403).json({ error: 'Unauthorized to delete this event' });

        // Delete nested tables first due to foreign key constraints
        await prisma.table.deleteMany({
            where: { eventId: req.params.id }
        });

        await prisma.event.delete({
            where: { id: req.params.id }
        });

        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
