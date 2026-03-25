const express = require('express');
const app = express();

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'Awa' });
});

// Routes
app.use('/webhook', require('./routes/webhook'));
app.use('/admin', require('./routes/admin'));

// Error handler
app.use(require('./middleware/errorHandler'));

module.exports = app;
