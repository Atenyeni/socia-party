const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// Get all bookings for the logged-in user
router.get('/my-bookings', authenticateToken, async (req, res) => {
    try {
        const bookings = await prisma.booking.findMany({
            where: { userId: req.user.id },
            include: { table: { include: { event: true } } }
        });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create a booking
router.post('/', authenticateToken, async (req, res) => {
    const { tableId, prName } = req.body;
    try {
        // Find the table to ensure it exists and has capacity
        const table = await prisma.table.findUnique({
            where: { id: tableId },
            include: { bookings: true }
        });

        if (!table) return res.status(404).json({ error: 'Table not found' });

        // Calculate currently booked spots for this table (assuming 1 booking = 1 spot unless it's a VIP table booked as a whole)
        // For simplicity, let's say 1 booking = 1 spot
        if (table.bookings.length >= table.capacity) {
            return res.status(400).json({ error: 'Table is fully booked' });
        }

        const booking = await prisma.booking.create({
            data: {
                user: { connect: { id: req.user.id } },
                table: { connect: { id: tableId } },
                status: 'PENDING',
                prName: prName || null
            }
        });

        res.status(201).json(booking);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all open socials (tables that are marked as social)
// For now, let's just return all bookings where we could join, or just mock it.
router.get('/socials', async (req, res) => {
    try {
        // A simple query to find tables that have at least one booking but are not full
        // This is a naive implementation of "Open Tables"
        const tables = await prisma.table.findMany({
            include: {
                event: { include: { venue: true } },
                bookings: { include: { user: { select: { name: true, id: true } } } }
            }
        });

        const socials = tables.filter(t => t.bookings.length > 0 && t.bookings.length < t.capacity);

        res.json(socials);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get a specific booking
router.get('/:id', authenticateToken, async (req, res) => {
    try {
        const booking = await prisma.booking.findUnique({
            where: { id: req.params.id },
            include: { table: { include: { event: true } } }
        });

        if (!booking) return res.status(404).json({ error: 'Booking not found' });

        // Ensure user can only see their own bookings unless they are the EO of the event
        if (booking.userId !== req.user.id) {
            // Check if user is EO of the event
            const isEo = booking.table.event.eoId === req.user.id;
            if (!isEo) return res.status(403).json({ error: 'Unauthorized to view this booking' });
        }

        res.json(booking);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update booking status (e.g. mark PAID or CANCELLED)
router.put('/:id/status', authenticateToken, async (req, res) => {
    const { status } = req.body;
    try {
        const booking = await prisma.booking.findUnique({
            where: { id: req.params.id },
            include: { table: { include: { event: true } } }
        });

        if (!booking) return res.status(404).json({ error: 'Booking not found' });

        // Only the EO of the event or maybe an Admin should be able to update to PAID
        // The user can update to CANCELLED
        if (status === 'CANCELLED' && booking.userId !== req.user.id && booking.table.event.eoId !== req.user.id) {
            return res.status(403).json({ error: 'Unauthorized to cancel this booking' });
        }

        if (status === 'PAID' && booking.table.event.eoId !== req.user.id) {
            return res.status(403).json({ error: 'Only the Event Organizer can mark as PAID manually' });
        }

        const updatedBooking = await prisma.booking.update({
            where: { id: req.params.id },
            data: { status }
        });

        res.json(updatedBooking);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Cancel (Delete) a booking
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const booking = await prisma.booking.findUnique({
            where: { id: req.params.id }
        });

        if (!booking) return res.status(404).json({ error: 'Booking not found' });
        if (booking.userId !== req.user.id) return res.status(403).json({ error: 'Unauthorized to delete this booking' });

        await prisma.booking.delete({
            where: { id: req.params.id }
        });

        res.json({ message: 'Booking cancelled successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
