require('dotenv').config();
const app = require('../src/app');

// Vercel serverless entry point — no app.listen(), no scheduler
module.exports = app;
