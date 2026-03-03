const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

// POST: Register security staff
router.post('/register', authController.register);

// POST: Login
router.post('/login', authController.login);

module.exports = router;
