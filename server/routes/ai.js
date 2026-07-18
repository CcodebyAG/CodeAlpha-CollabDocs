const express = require('express');
const router = express.Router();
const { improveText, summarizeDocument, continueWriting } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.post('/improve', protect, improveText);
router.post('/summarize', protect, summarizeDocument);
router.post('/continue', protect, continueWriting);

module.exports = router;