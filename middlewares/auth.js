const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    try {
        // look for standard header first, fallback to x-auth-token for backward compatibility
        const authHeader = req.headers.authorization || req.header('x-auth-token');
        if (!authHeader) return res.status(401).json({ error: 'No token provided' });

        const token = authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : authHeader;

        const payload = jwt.verify(token,  'passwordKey');
        req.user = payload.id;
        next();
    } catch (err) {
        // jwt.verify will throw when token expired or invalid
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
};
