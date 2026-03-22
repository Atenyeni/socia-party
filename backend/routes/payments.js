const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const midtransClient = require('midtrans-client');
const { authenticateToken } = require('../middleware/auth');

const isProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true';

// Initialize Midtrans Snap client
const snap = new midtransClient.Snap({
    isProduction,
    serverKey: process.env.MIDTRANS_SERVER_KEY || '',
    clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
});

// Initialize Core API client for webhook verification
const coreApi = new midtransClient.CoreApi({
    isProduction,
    serverKey: process.env.MIDTRANS_SERVER_KEY || '',
    clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
});

// ─────────────────────────────────────────────
// 1. Create Midtrans Snap token for Event Booking
// ─────────────────────────────────────────────
router.post('/midtrans/token', authenticateToken, async (req, res) => {
    const { tableId, prName, qty = 1 } = req.body;
    try {
        const table = await prisma.table.findUnique({
            where: { id: tableId },
            include: { event: true }
        });
        if (!table) return res.status(404).json({ error: 'Item not found' });

        const user = await prisma.user.findUnique({ where: { id: req.user.id } });

        // Create booking in PENDING state
        const booking = await prisma.booking.create({
            data: {
                userId: req.user.id,
                tableId,
                qty: parseInt(qty),
                prName: prName || null,
                status: 'PENDING'
            }
        });

        const orderId = `BOOKING-${booking.id}`;
        const amount = table.price * parseInt(qty);

        // If amount is 0 (free event), just mark as PAID immediately
        if (amount === 0) {
            await prisma.booking.update({ where: { id: booking.id }, data: { status: 'PAID' } });
            return res.json({ snapToken: null, bookingId: booking.id, isFree: true });
        }

        // Create Midtrans Snap token
        const parameter = {
            transaction_details: {
                order_id: orderId,
                gross_amount: amount,
            },
            customer_details: {
                first_name: user.name,
                email: user.email,
            },
            item_details: [{
                id: table.id,
                price: table.price,
                quantity: parseInt(qty),
                name: `${table.name} - ${table.event.title}`,
            }],
        };

        const transaction = await snap.createTransaction(parameter);

        // Save the payment record
        await prisma.payment.create({
            data: {
                userId: req.user.id,
                type: 'EVENT_BOOKING',
                referenceId: booking.id,
                amount,
                status: 'PENDING',
                snapToken: transaction.token,
                snapRedirectUrl: transaction.redirect_url,
                midtransOrderId: orderId,
            }
        });

        res.json({
            snapToken: transaction.token,
            bookingId: booking.id,
            amount,
        });
    } catch (error) {
        console.error('Midtrans token error:', error);
        res.status(500).json({ error: error.message });
    }
});

// ─────────────────────────────────────────────
// 2. Create Snap token for EO Membership (Rp 399.000/month)
// ─────────────────────────────────────────────
router.post('/midtrans/eo-membership', authenticateToken, async (req, res) => {
    try {
        const user = await prisma.user.findUnique({ where: { id: req.user.id } });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const amount = 399000;
        const orderId = `EO-MEMBERSHIP-${user.id}-${Date.now()}`;

        const parameter = {
            transaction_details: {
                order_id: orderId,
                gross_amount: amount,
            },
            customer_details: {
                first_name: user.name,
                email: user.email,
            },
            item_details: [{
                id: 'EO_MEMBERSHIP_MONTHLY',
                price: amount,
                quantity: 1,
                name: 'EO Membership - 1 Month (Socia)',
            }],
        };

        const transaction = await snap.createTransaction(parameter);

        // Save payment record
        await prisma.payment.create({
            data: {
                userId: user.id,
                type: 'EO_MEMBERSHIP',
                referenceId: user.id,
                amount,
                status: 'PENDING',
                snapToken: transaction.token,
                snapRedirectUrl: transaction.redirect_url,
                midtransOrderId: orderId,
            }
        });

        res.json({
            snapToken: transaction.token,
            amount,
        });
    } catch (error) {
        console.error('EO membership payment error:', error);
        res.status(500).json({ error: error.message });
    }
});

// ─────────────────────────────────────────────
// 3. Create Snap token for Social Meet Join
// ─────────────────────────────────────────────
router.post('/midtrans/social-join', authenticateToken, async (req, res) => {
    const { meetId, prName } = req.body;
    try {
        const meet = await prisma.meet.findUnique({
            where: { id: meetId },
            include: { host: true }
        });
        if (!meet) return res.status(404).json({ error: 'Meet not found' });
        if (meet.price === 0) return res.status(400).json({ error: 'This meet is free - no payment needed' });

        const user = await prisma.user.findUnique({ where: { id: req.user.id } });

        // Create participant record
        const participant = await prisma.meetParticipant.create({
            data: {
                meetId,
                userId: req.user.id,
                status: 'PENDING',
                prName: prName || null,
            }
        });

        const orderId = `SOCIAL-${participant.id}`;

        const parameter = {
            transaction_details: {
                order_id: orderId,
                gross_amount: meet.price,
            },
            customer_details: {
                first_name: user.name,
                email: user.email,
            },
            item_details: [{
                id: meet.id,
                price: meet.price,
                quantity: 1,
                name: `Join: ${meet.title}`,
            }],
        };

        const transaction = await snap.createTransaction(parameter);

        await prisma.payment.create({
            data: {
                userId: req.user.id,
                type: 'SOCIAL_JOIN',
                referenceId: participant.id,
                amount: meet.price,
                status: 'PENDING',
                snapToken: transaction.token,
                snapRedirectUrl: transaction.redirect_url,
                midtransOrderId: orderId,
            }
        });

        res.json({
            snapToken: transaction.token,
            participantId: participant.id,
            amount: meet.price,
        });
    } catch (error) {
        console.error('Social join payment error:', error);
        // Handle unique constraint (already joined)
        if (error.code === 'P2002') {
            return res.status(400).json({ error: 'You have already requested to join this meet' });
        }
        res.status(500).json({ error: error.message });
    }
});

// ─────────────────────────────────────────────
// 4. Midtrans Webhook / Notification Handler
// ─────────────────────────────────────────────
router.post('/midtrans/webhook', async (req, res) => {
    try {
        // Verify notification from Midtrans
        const statusResponse = await coreApi.transaction.notification(req.body);
        const { order_id, transaction_status, fraud_status } = statusResponse;

        const isPaid = (transaction_status === 'capture' && fraud_status === 'accept') ||
                       transaction_status === 'settlement';
        const isFailed = ['deny', 'cancel', 'expire', 'failure'].includes(transaction_status);

        // Find the payment record
        const payment = await prisma.payment.findUnique({
            where: { midtransOrderId: order_id }
        });

        if (!payment) {
            console.warn(`[Webhook] Payment not found for order_id: ${order_id}`);
            return res.status(200).send('OK');
        }

        const newStatus = isPaid ? 'PAID' : isFailed ? 'FAILED' : 'PENDING';

        await prisma.payment.update({
            where: { midtransOrderId: order_id },
            data: { status: newStatus }
        });

        if (isPaid) {
            if (payment.type === 'EVENT_BOOKING') {
                await prisma.booking.update({
                    where: { id: payment.referenceId },
                    data: { status: 'PAID', paymentId: order_id }
                });
            } else if (payment.type === 'EO_MEMBERSHIP') {
                // Set membership expiry to 30 days from now, upgrade role to EO
                const expiry = new Date();
                expiry.setDate(expiry.getDate() + 30);
                await prisma.user.update({
                    where: { id: payment.referenceId },
                    data: { role: 'EO', eoMembershipExpiry: expiry }
                });
            } else if (payment.type === 'SOCIAL_JOIN') {
                await prisma.meetParticipant.update({
                    where: { id: payment.referenceId },
                    data: { status: 'PAID', paymentId: order_id }
                });
            }
        }

        res.status(200).send('OK');
    } catch (error) {
        console.error('[Webhook] Error processing:', error.message);
        res.status(500).send('Error');
    }
});

// ─────────────────────────────────────────────
// 5. Check payment status (for frontend polling)
// ─────────────────────────────────────────────
router.get('/status/:orderId', authenticateToken, async (req, res) => {
    const { orderId } = req.params;
    try {
        const payment = await prisma.payment.findUnique({
            where: { midtransOrderId: orderId }
        });
        if (!payment) return res.status(404).json({ error: 'Payment not found' });
        res.json({ status: payment.status, type: payment.type });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
