require('dotenv').config();
const app = require('./app');
const logger = require('./utils/logger');
const scheduler = require('./jobs/scheduler');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  logger.info(`Awa server running on port ${PORT}`);
  scheduler.start();
});
