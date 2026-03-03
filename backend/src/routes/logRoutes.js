const express = require('express');
const logController = require('../controllers/logController');

const router = express.Router();

// POST: Record scan (entry/exit)
router.post('/scan', logController.recordScan);

// GET: All logs
router.get('/', logController.getAllLogs);

// GET: Logs by date
router.get('/date', logController.getLogsByDate);

// GET: Logs by bus ID
router.get('/bus/:bus_id', logController.getLogsByBusId);

module.exports = router;
