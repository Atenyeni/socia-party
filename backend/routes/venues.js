const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken, requireEO } = require('../middleware/auth');

// Get all venues
router.get('/', async (req, res) => {
    try {
        const venues = await prisma.venue.findMany({
            include: { events: true }
        });
        res.json(venues);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get a single venue
router.get('/:id', async (req, res) => {
    try {
        const venue = await prisma.venue.findUnique({
            where: { id: req.params.id },
            include: { events: true }
        });
        if (!venue) return res.status(404).json({ error: 'Venue not found' });
        res.json(venue);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create a new venue (EO or Admin only)
router.post('/', authenticateToken, requireEO, async (req, res) => {
    const { name, capacity, imageUrl } = req.body;
    try {
        const venue = await prisma.venue.create({
            data: {
                name,
                capacity: parseInt(capacity),
                imageUrl
            }
        });
        res.status(201).json(venue);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update a venue
router.put('/:id', authenticateToken, requireEO, async (req, res) => {
    const { name, capacity, imageUrl } = req.body;
    try {
        const venue = await prisma.venue.update({
            where: { id: req.params.id },
            data: {
                ...(name && { name }),
                ...(capacity && { capacity: parseInt(capacity) }),
                ...(imageUrl && { imageUrl })
            }
        });
        res.json(venue);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete a venue
router.delete('/:id', authenticateToken, requireEO, async (req, res) => {
    try {
        await prisma.venue.delete({
            where: { id: req.params.id }
        });
        res.json({ message: 'Venue deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
