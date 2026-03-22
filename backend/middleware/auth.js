const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token == null) return res.status(401).json({ error: 'Unauthorized: No token provided' });

    jwt.verify(token, process.env.JWT_SECRET || 'SOCIA_SUPER_SECRET_KEY_123', (err, user) => {
        if (err) return res.status(403).json({ error: 'Forbidden: Invalid token' });
        req.user = user;
        next();
    });
}

function requireEO(req, res, next) {
    if (req.user && req.user.role === 'EO') {
        next();
    } else {
        return res.status(403).json({ error: 'Forbidden: Requires EO privileges' });
    }
}

module.exports = { authenticateToken, requireEO };
