/**
 * Stage 1: API Gateway (Foundation)
 * The centralized entry point that filters all network traffic.
 */

const express = require('express');
const rateLimiterMiddleware = require('./middleware/rateLimiter');
const gatewayRoutes = require('./routes/gatewayRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable JSON parsing for incoming requests
app.use(express.json());

// 5. Apply the Rate Limiter Middleware. 
// For Stage 1, we apply it globally so ALL routes under /api are protected.
console.log('Attaching Rate Limiting Global Middleware...');
app.use('/api', rateLimiterMiddleware);

// 1. & 2. Registering the API Gateway Route mechanisms
app.use('/api', gatewayRoutes);

// Catch-all for undefined routes
app.use((req, res) => {
    res.status(404).json({ error: "Endpoint not found in API Gateway." });
});

app.listen(PORT, () => {
    console.log(`FAANG-Level API Gateway running on http://localhost:${PORT}`);
    console.log(`Test Endpoint: GET http://localhost:${PORT}/api/users`);
});
