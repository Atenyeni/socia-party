const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { Xendit } = require('xendit-node');
const { authenticateToken } = require('../middleware/auth');

// Initialize Xendit Client only if API key is provided
let xenditClient;
let xenditInvoice;

if (process.env.XENDIT_SECRET_KEY) {
    xenditClient = new Xendit({ secretKey: process.env.XENDIT_SECRET_KEY });
    xenditInvoice = xenditClient.Invoice;
}

// Create an invoice for a booking
router.post('/invoice', authenticateToken, async (req, res) => {
    const { bookingId } = req.body;
    try {
        const booking = await prisma.booking.findUnique({
            where: { id: bookingId },
            include: { table: true, user: true }
        });

        if (!booking) return res.status(404).json({ error: 'Booking not found' });

        // If no xendit secret key, return a mock invoice
        if (!xenditInvoice) {
            return res.json({
                invoiceUrl: "https://checkout-staging.xendit.co/web/mock-invoice-" + bookingId,
                status: "PENDING",
                message: "Mock invoice since no Xendit secret key."
            });
        }

        const invoice = await xenditInvoice.createInvoice({
            data: {
                externalId: `booking_${booking.id}`,
                amount: booking.table.price,
                payerEmail: booking.user.email,
                description: `Payment for table: ${booking.table.name}`
            }
        });

        // Save payment ID to booking
        await prisma.booking.update({
            where: { id: booking.id },
            data: { paymentId: invoice.id }
        });

        res.json({
            invoiceUrl: invoice.invoiceUrl,
            status: invoice.status,
            id: invoice.id
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Xendit Webhook
router.post('/webhook', async (req, res) => {
    const { external_id, status } = req.body;

    try {
        if (status === 'PAID' && external_id.startsWith('booking_')) {
            const bookingId = external_id.split('_')[1];

            await prisma.booking.update({
                where: { id: bookingId },
                data: { status: 'PAID' }
            });
            console.log(`Booking ${bookingId} paid successfully.`);
        }
        res.status(200).send('OK');
    } catch (error) {
        console.error("Webhook processing error:", error.message);
        res.status(500).send('Error handling webhook');
    }
});

module.exports = router;
