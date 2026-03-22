const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors({
    origin: (origin, callback) => {
        // Allow no-origin (mobile apps, Postman, curl), all localhost ports, and production frontend
        if (!origin) return callback(null, true);
        const allowed = [
            /^http:\/\/localhost:\d+$/,
            /^http:\/\/127\.0\.0\.1:\d+$/,
        ];
        const frontendUrl = process.env.FRONTEND_URL;
        if (allowed.some(re => re.test(origin)) || (frontendUrl && origin === frontendUrl)) {
            return callback(null, true);
        }
        return callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true
}));
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Socia Backend API', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/venues', require('./routes/venues'));
app.use('/api/events', require('./routes/events'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/meets', require('./routes/meets'));
app.use('/api/communities', require('./routes/communities'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`\n🚀 Socia Backend running on http://localhost:${PORT}`);
    console.log(`   Midtrans: ${process.env.MIDTRANS_IS_PRODUCTION === 'true' ? '🔴 PRODUCTION' : '🟡 SANDBOX'}`);
    console.log(`   Email: ${process.env.EMAIL_USER ? '✅ Configured' : '⚠️  Not configured (check console for verify links)'}`);
});
