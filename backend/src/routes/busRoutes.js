const express = require('express');
const busController = require('../controllers/busController');

const router = express.Router();

// POST: Generate QR code for a bus
router.post('/generate-qr', busController.generateQRCode);

// GET: Scanner page to open device camera (public)
router.get('/scan', busController.scanScannerPage);

// GET: Scan endpoint for QR code (public) - shows bus details
router.get('/scan/:bus_id/:token', busController.scanBus);

// PUT: Update bus
router.put('/:bus_id', busController.updateBus);

// DELETE: Delete bus
router.delete('/:bus_id', busController.deleteBus);

// GET: All buses
router.get('/', busController.getAllBuses);

// POST: Create new bus
router.post('/', busController.createBus);

// GET: Get bus by ID
router.get('/:bus_id', busController.getBusById);

module.exports = router;
