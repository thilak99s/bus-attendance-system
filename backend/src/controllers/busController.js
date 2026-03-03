const pool = require('../config/database');
const QRCode = require('qrcode');

// Generate or return permanent QR Code for a bus
exports.generateQRCode = async (req, res) => {
  try {
    const { bus_id } = req.body;

    if (!bus_id) {
      return res.status(400).json({ message: 'Bus ID is required' });
    }

    const connection = await pool.getConnection();

    // Ensure bus exists and check if QR already generated
    const [buses] = await connection.query('SELECT qr_code, qr_token FROM buses WHERE bus_id = ?', [bus_id]);
    if (buses.length === 0) {
      connection.release();
      return res.status(404).json({ message: 'Bus not found' });
    }

    const existing = buses[0];
    if (existing.qr_code) {
      // Return existing permanent QR
      connection.release();
      return res.json({ success: true, bus_id, qr_code: existing.qr_code, message: 'Existing QR returned' });
    }

    // Add qr_token column if missing (best-effort)
    try {
      await connection.query("ALTER TABLE buses ADD COLUMN IF NOT EXISTS qr_token VARCHAR(255)");
    } catch (e) {
      // ignore if not supported
    }

    // create a stable token and URL that points to the scan endpoint
    const crypto = require('crypto');
    const token = crypto.randomBytes(12).toString('hex');

    const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 5000}`;
    const scanUrl = `${baseUrl}/api/bus/scan/${bus_id}/${token}`;

    // Generate QR code as data URL from the scan URL
    const qrCode = await QRCode.toDataURL(scanUrl);

    // Save to database
    await connection.query('UPDATE buses SET qr_code = ?, qr_token = ? WHERE bus_id = ?', [qrCode, token, bus_id]);
    connection.release();

    res.json({ success: true, bus_id, qr_code: qrCode, scan_url: scanUrl, message: 'QR code generated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error generating QR code', error: error.message });
  }
};

// Get all buses
exports.getAllBuses = async (req, res) => {
  try {
    const connection = await pool.getConnection();
    const [buses] = await connection.query('SELECT * FROM buses');
    connection.release();

    res.json({
      success: true,
      count: buses.length,
      data: buses
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching buses', error: error.message });
  }
};

// Create a new bus
exports.createBus = async (req, res) => {
  try {
    const { bus_number, driver_name, route } = req.body;

    if (!bus_number || !driver_name || !route) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const connection = await pool.getConnection();
    const [result] = await connection.query(
      'INSERT INTO buses (bus_number, driver_name, route) VALUES (?, ?, ?)',
      [bus_number, driver_name, route]
    );
    connection.release();

    res.status(201).json({
      success: true,
      bus_id: result.insertId,
      message: 'Bus created successfully'
    });
  } catch (error) {
    res.status(500).json({ message: 'Error creating bus', error: error.message });
  }
};

// Get bus by ID
exports.getBusById = async (req, res) => {
  try {
    const { bus_id } = req.params;

    const connection = await pool.getConnection();
    const [buses] = await connection.query('SELECT * FROM buses WHERE bus_id = ?', [bus_id]);
    connection.release();

    if (buses.length === 0) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    res.json({
      success: true,
      data: buses[0]
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching bus', error: error.message });
  }
};

// Public scan endpoint that returns JSON for mobile app
exports.scanBus = async (req, res) => {
  try {
    const { bus_id, token } = req.params;

    const connection = await pool.getConnection();
    const [buses] = await connection.query('SELECT * FROM buses WHERE bus_id = ?', [bus_id]);
    connection.release();

    if (buses.length === 0) {
      return res.status(404).json({ message: 'Bus not found' });
    }

    const bus = buses[0];

    // If qr_token exists, validate it
    if (bus.qr_token && token !== bus.qr_token) {
      return res.status(403).json({ message: 'Invalid or expired QR' });
    }

    // Return JSON response for mobile app
    res.json({
      success: true,
      bus_id: bus.bus_id,
      bus_number: bus.bus_number,
      driver_name: bus.driver_name,
      route: bus.route,
      status: bus.status,
      students: [] // Can be extended to include student list
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// Public scanner page that opens device camera to scan QR codes
exports.scanScannerPage = async (req, res) => {
  try {
    const html = `
      <!doctype html>
      <html>
        <head>
          <meta name="viewport" content="width=device-width,initial-scale=1" />
          <title>Scan Bus QR</title>
          <style>
            body{font-family:Arial,Helvetica,sans-serif;margin:0;padding:0;display:flex;flex-direction:column;min-height:100vh}
            .header{padding:12px;background:#1976d2;color:white;text-align:center}
            .content{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px}
            #qr-reader{width:100%;max-width:480px}
            .note{margin-top:12px;color:#555}
            .fallback{margin-top:12px}
          </style>
        </head>
        <body>
          <div class="header"><h2>Scan Bus QR</h2></div>
          <div class="content">
            <div id="qr-reader"></div>
            <div class="note">Point your camera at the bus QR code. The page will redirect to show bus details.</div>
            <div class="fallback">
              <label>Or paste QR text/URL: </label>
              <input id="manualInput" style="width:320px;padding:8px;border:1px solid #ccc;border-radius:4px"/>
              <button id="manualBtn" style="padding:8px 12px;margin-left:8px">Open</button>
            </div>
          </div>

          <script src="https://unpkg.com/html5-qrcode@2.3.7/minified/html5-qrcode.min.js"></script>
          <script>
            function handleDecoded(text){
              try{
                // if text looks like a URL, navigate to it
                const isUrl = /^https?:\/\//i.test(text.trim());
                if(isUrl){ 
                  // Extract bus_id and token from URL if possible
                  const match = text.match(/\\/api\\/bus\\/scan\\/(\\d+)\\/(\\w+)/);
                  if(match) {
                    const busId = match[1];
                    const token = match[2];
                    // Record scan before redirecting
                    fetch('/api/logs/scan', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ bus_id: busId, security_id: 1, gate_id: null })
                    }).then(r => r.json()).then(data => {
                      console.log('Scan recorded:', data);
                      window.location.href = text.trim();
                    }).catch(e => { console.error(e); window.location.href = text.trim(); });
                  } else {
                    window.location.href = text.trim();
                  }
                  return; 
                }

                // try parse JSON { scan_url: '...' } or { bus_id, token }
                let parsed = null;
                try{ parsed = JSON.parse(text); } catch(e) { parsed = null; }
                if(parsed){
                  if(parsed.scan_url){ 
                    const match = parsed.scan_url.match(/\\/(\\d+)\\/(\\w+)$/);
                    if(match) {
                      const busId = match[1];
                      fetch('/api/logs/scan', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ bus_id: busId, security_id: 1, gate_id: null })
                      }).then(r => r.json()).then(data => {
                        console.log('Scan recorded:', data);
                        window.location.href = parsed.scan_url;
                      }).catch(e => { console.error(e); window.location.href = parsed.scan_url; });
                    } else {
                      window.location.href = parsed.scan_url;
                    }
                    return; 
                  }
                  if(parsed.bus_id && parsed.token){ 
                    fetch('/api/logs/scan', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ bus_id: parsed.bus_id, security_id: 1, gate_id: null })
                    }).then(r => r.json()).then(data => {
                      console.log('Scan recorded:', data);
                      window.location.href = '/api/bus/scan/' + parsed.bus_id + '/' + parsed.token;
                    }).catch(e => { console.error(e); window.location.href = '/api/bus/scan/' + parsed.bus_id + '/' + parsed.token; });
                    return; 
                  }
                }

                // fallback: show text
                alert('Scanned: ' + text);
              }catch(e){ console.error(e); alert('Error handling scanned data'); }
            }

            const html5QrCode = new Html5Qrcode("qr-reader");
            const config = { fps: 10, qrbox: { width: 250, height: 250 } };

            Html5Qrcode.getCameras().then(cameras => {
              if(cameras && cameras.length){
                const cameraId = cameras[0].id;
                html5QrCode.start(cameraId, config, (decodedText)=>{ handleDecoded(decodedText); }, (errorMessage)=>{
                  // ignore decode errors
                }).catch(err => {
                  console.error('Start failed', err);
                  document.getElementById('qr-reader').innerText = 'Camera start failed: ' + err;
                });
              } else {
                document.getElementById('qr-reader').innerText = 'No camera found';
              }
            }).catch(err=>{
              console.warn('getCameras error', err);
              document.getElementById('qr-reader').innerText = 'Camera access denied or not available.';
            });

            document.getElementById('manualBtn').addEventListener('click', ()=>{
              const v = document.getElementById('manualInput').value;
              if(v) handleDecoded(v);
            });
          </script>
        </body>
      </html>
    `;

    res.send(html);
  } catch (error) {
    res.status(500).send('<h1>Server error</h1>');
  }
};

// Update existing bus (works with JSON DB fallback)
exports.updateBus = async (req, res) => {
  try {
    const { bus_id } = req.params;
    const { bus_number, driver_name, route, status } = req.body;

    const connection = await pool.getConnection();
    const [result] = await connection.query(
      'UPDATE buses SET bus_number = ?, driver_name = ?, route = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE bus_id = ?',
      [bus_number, driver_name, route, status || 'ACTIVE', bus_id]
    );
    connection.release();

    // Check if any rows were actually updated
    if (result && result.affectedRows && result.affectedRows > 0) {
      return res.json({ success: true, bus_id, message: 'Bus updated' });
    }

    // No rows updated - bus not found
    return res.status(404).json({ message: 'Bus not found' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating bus', error: error.message });
  }
};

// Delete a bus (works with JSON DB fallback)
exports.deleteBus = async (req, res) => {
  try {
    const { bus_id } = req.params;

    const connection = await pool.getConnection();
    const [result] = await connection.query('DELETE FROM buses WHERE bus_id = ?', [bus_id]);
    connection.release();

    // Check if any rows were actually deleted
    if (result && result.affectedRows && result.affectedRows > 0) {
      return res.json({ success: true, bus_id, message: 'Bus deleted' });
    }

    // No rows deleted - bus not found
    return res.status(404).json({ message: 'Bus not found' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting bus', error: error.message });
  }
};
