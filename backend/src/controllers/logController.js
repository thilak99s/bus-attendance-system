const pool = require('../config/database');

// Handle bus entry/exit scan
exports.recordScan = async (req, res) => {
  try {
    const { bus_id, security_id, gate_id, qr_code, scan_type } = req.body;

    let actualBusId = bus_id;

    // If QR code is provided, extract bus ID from it
    if (qr_code) {
      try {
        const qrData = qr_code;
        // Format 1: Direct bus_id number
        if (!isNaN(qrData)) {
          actualBusId = parseInt(qrData);
        }
        // Format 2: JSON object
        else if (qrData.includes('{')) {
          const parsed = JSON.parse(qrData);
          actualBusId = parsed.bus_id || parsed.id;
        }
        console.log('QR Code scanned, Bus ID:', actualBusId);
      } catch (e) {
        console.error('Error parsing QR code:', e);
      }
    }

    if (!actualBusId) {
      return res.status(400).json({ message: 'Bus ID is required' });
    }

    const connection = await pool.getConnection();

    // Check if bus exists
    const [buses] = await connection.query('SELECT * FROM buses WHERE bus_id = ?', [actualBusId]);
    if (buses.length === 0) {
      connection.release();
      return res.status(404).json({ message: 'Bus not found' });
    }

    // Get today's log for this bus
    const today = new Date().toISOString().split('T')[0];
    const [logs] = await connection.query(
      'SELECT * FROM bus_logs WHERE bus_id = ? AND DATE(created_at) = ?',
      [actualBusId, today]
    );

    let message = '';
    let action = '';

    // If scan_type is explicitly provided, use it; otherwise auto-detect
    if (scan_type) {
      if (scan_type === 'ENTRY' && logs.length === 0) {
        await connection.query(
          'INSERT INTO bus_logs (bus_id, security_id, gate_id, entry_time, status) VALUES (?, ?, ?, NOW(), "ENTRY")',
          [actualBusId, security_id || 0, gate_id || null]
        );
        message = 'Bus entry recorded successfully';
        action = 'ENTRY';
      } else if (scan_type === 'EXIT' && logs.length > 0 && !logs[0].exit_time) {
        await connection.query(
          'UPDATE bus_logs SET exit_time = NOW(), status = "EXIT" WHERE log_id = ?',
          [logs[0].log_id]
        );
        message = 'Bus exit recorded successfully';
        action = 'EXIT';
      } else {
        connection.release();
        return res.status(400).json({
          success: false,
          message: 'Cannot record ' + scan_type + ': Invalid scan sequence',
          action: 'REJECTED'
        });
      }
    } else {
      // Auto-detect mode (original logic)
      if (logs.length === 0) {
        await connection.query(
          'INSERT INTO bus_logs (bus_id, security_id, gate_id, entry_time, status) VALUES (?, ?, ?, NOW(), "ENTRY")',
          [actualBusId, security_id || 0, gate_id || null]
        );
        message = 'Bus entry recorded successfully';
        action = 'ENTRY';
      } else if (!logs[0].exit_time) {
        await connection.query(
          'UPDATE bus_logs SET exit_time = NOW(), status = "EXIT" WHERE log_id = ?',
          [logs[0].log_id]
        );
        message = 'Bus exit recorded successfully';
        action = 'EXIT';
      } else {
        connection.release();
        return res.status(400).json({
          success: false,
          message: 'Bus already checked in and out today',
          action: 'REJECTED'
        });
      }
    }

    connection.release();

    res.json({
      success: true,
      bus_id: actualBusId,
      action: action,
      timestamp: new Date(),
      message: message
    });
  } catch (error) {
    console.error('Scan error:', error);
    res.status(500).json({ message: 'Error recording scan', error: error.message });
  }
};

// Get all logs
exports.getAllLogs = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [logs] = await connection.query(
      `SELECT bl.*, b.bus_number, b.driver_name 
       FROM bus_logs bl 
       JOIN buses b ON bl.bus_id = b.bus_id 
       ORDER BY bl.created_at DESC`
    );
    connection.release();

    res.json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching logs', error: error.message });
  }
};

// Get logs by date
exports.getLogsByDate = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: 'Date is required' });
    }

    const connection = await pool.getConnection();
    const [logs] = await connection.query(
      `SELECT bl.*, b.bus_number, b.driver_name 
       FROM bus_logs bl 
       JOIN buses b ON bl.bus_id = b.bus_id 
       WHERE DATE(bl.created_at) = ? 
       ORDER BY bl.created_at DESC`,
      [date]
    );
    connection.release();

    res.json({
      success: true,
      date: date,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching logs', error: error.message });
  }
};

// Get logs by bus ID
exports.getLogsByBusId = async (req, res) => {
  try {
    const { bus_id } = req.params;

    const connection = await pool.getConnection();
    const [logs] = await connection.query(
      `SELECT bl.*, b.bus_number, b.driver_name 
       FROM bus_logs bl 
       JOIN buses b ON bl.bus_id = b.bus_id 
       WHERE bl.bus_id = ? 
       ORDER BY bl.created_at DESC`,
      [bus_id]
    );
    connection.release();

    res.json({
      success: true,
      bus_id: bus_id,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching logs', error: error.message });
  }
};
