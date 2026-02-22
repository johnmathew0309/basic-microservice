const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');
const winston = require('winston');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Winston Logger Setup
const logger = winston.createLogger({
    level: 'info',
    format: winston.format.json(),
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: 'app.log' })
    ]
});

// Middleware
app.use(express.json());
app.use(morgan('combined'));

// Root Endpoint
app.get('/', (req, res) => {
    logger.info('Root endpoint accessed');
    res.status(200).json({
        service: process.env.SERVICE_NAME,
        version: process.env.SERVICE_VERSION,
        status: "Running Successfully",
        timestamp: new Date(),
        developer: process.env.DEVELOPER_NAME
    });
});

// Greeting Endpoint
app.get('/api/v1/greet/:name', (req, res) => {
    const name = req.params.name;
    logger.info(`Greeting requested for ${name}`);

    res.status(200).json({
        success: true,
        message: `Hello ${name}, welcome to the advanced microservice!`,
        timestamp: new Date()
    });
});

// Calculator API
app.get('/api/v1/add', (req, res) => {
    const { num1, num2 } = req.query;

    if (!num1 || !num2) {
        logger.warn('Invalid parameters for addition');
        return res.status(400).json({
            success: false,
            message: "Please provide num1 and num2 query parameters"
        });
    }

    const result = Number(num1) + Number(num2);
    logger.info(`Addition performed: ${num1} + ${num2}`);

    res.status(200).json({
        success: true,
        result: result
    });
});

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({
        status: "UP",
        uptime: process.uptime(),
        timestamp: new Date()
    });
});

// 404 Handler
app.use((req, res) => {
    logger.error('Invalid endpoint accessed');
    res.status(404).json({
        success: false,
        message: "Endpoint not found"
    });
});

app.listen(PORT, () => {
    logger.info(`Server started on port ${PORT}`);
    console.log(`Server running on port ${PORT}`);
});