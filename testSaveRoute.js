const express = require('express');
const mongoose = require('mongoose');
const { updateService, createService } = require('./controllers/serviceController');
const { connectDB } = require('./config/db');

require('dotenv').config();

const app = express();
app.use(express.json());

// Mock authentication
app.use((req, res, next) => {
    req.user = { id: 'admin_test_id', role: 'admin' };
    next();
});

// Test route
app.post('/test-service', createService);

async function runTest() {
    await connectDB();

    app.listen(5001, async () => {
        console.log("Test server listening on 5001");

        const axios = require('axios');
        try {
            const payload = {
                name: "Test Service Debuging",
                slug: "test-service-debugging",
                gameId: "64b8e2b8b9a7c3d2e1f4a5b6",
                categoryId: "64b8e2b8b9a7c3d2e1f4a5b6",
                description: "A test description",
                shortDescription: "Short test",
                status: "active",
                serviceType: "boosting",
                pricing: {
                    basePrice: 10,
                    type: 'fixed'
                }
            };

            await axios.post('http://localhost:5001/test-service', payload);
            console.log("Success");
        } catch (error) {
            console.error("HTTP ERROR:", error.response?.status, error.response?.data);
        }

        process.exit(0);
    });
}

runTest();
