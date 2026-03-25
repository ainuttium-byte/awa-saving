const express = require('express');
const app = express();

app.use(express.json());

// Root
app.get('/', (req, res) => {
  res.send('<h2>Awa 💙</h2><p>LINE chatbot expense tracker is running.</p><p><a href="/health">Health check</a></p>');
});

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
