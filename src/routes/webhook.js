const express = require('express');
const router = express.Router();
const lineSignature = require('../middleware/lineSignature');
const webhookController = require('../controllers/webhookController');

router.post('/', lineSignature, webhookController.handle);

module.exports = router;
