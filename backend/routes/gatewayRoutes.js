const express = require('express');
const router = express.Router();

/**
 * 2. Routing Mechanism 
 * For Stage 1, we are using mock endpoints to act as "backend services". 
 * The gateway intercepts requests through the middleware, then passes legitimate traffic here.
 */

// Simulated User Service payload
router.get('/users', (req, res) => {
    res.status(200).json({
        service: "User Service",
        data: [{ id: 1, name: "Alice" }, { id: 2, name: "Bob" }]
    });
});

// Simulated Payment Service payload
router.post('/payments', (req, res) => {
    res.status(200).json({
        service: "Payment Service",
        status: "Payment Processed Successfully"
    });
});

// Simulated Health-check / Unprotected Route (if needed later)
router.get('/health', (req, res) => {
    res.status(200).json({ status: "Gateway and Services are Healthy" });
});

module.exports = router;
