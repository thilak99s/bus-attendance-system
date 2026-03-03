const fs = require('fs');
const path = require('path');
require('dotenv').config();

const MYSQL = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  port: process.env.DB_PORT || 3306,
  database: process.env.DB_NAME || 'bus_attendance'
};

// Path to file-based DB (backend/database.json)
const JSON_DB_PATH = path.join(__dirname, '../../database.json');

// Lightweight JSON-backed connection that mimics mysql2/promise connection.query()
class JSONConnection {
  constructor() {
    this.file = JSON_DB_PATH;
    this._data = null;
    this._load();
  }

  _load() {
    if (fs.existsSync(this.file)) {
      try {
        this._data = JSON.parse(fs.readFileSync(this.file, 'utf8'));
      } catch (e) {
        this._data = { buses: [], security_staff: [], bus_logs: [], gates: [] };
      }
    } else {
      this._data = { buses: [], security_staff: [], bus_logs: [], gates: [] };
    }
  }

  _save() {
    fs.writeFileSync(this.file, JSON.stringify(this._data, null, 2));
  }

  async query(sql, params = []) {
    const s = String(sql).trim().toLowerCase();

    // Buses: SELECT * FROM buses
    if (s.startsWith('select') && s.includes('from buses') && !s.includes('join')) {
      if (s.includes('where') && s.includes('bus_id')) {
        const id = Number(params[0]);
        const rows = this._data.buses.filter(b => Number(b.bus_id) === id);
        return [rows, null];
      }
      return [this._data.buses, null];
    }

    // Insert into buses (createBus)
    if (s.startsWith('insert') && s.includes('into buses')) {
      const [bus_number, driver_name, route] = params;
      const nextId = (this._data.buses.reduce((m, b) => Math.max(m, Number(b.bus_id || 0)), 0) || 0) + 1;
      const newBus = { bus_id: nextId, bus_number, driver_name, route, qr_code: null, status: 'ACTIVE', created_at: new Date().toISOString() };
      this._data.buses.push(newBus);
      this._save();
      return [{ insertId: nextId }, null];
    }

    // Update buses SET qr_code = ? WHERE bus_id = ?
    if (s.startsWith('update') && s.includes('update buses') && s.includes('qr_code')) {
      const [qr, id] = params;
      const bus = this._data.buses.find(b => Number(b.bus_id) === Number(id));
      if (bus) {
        bus.qr_code = qr;
        bus.updated_at = new Date().toISOString();
        this._save();
        return [{ affectedRows: 1 }, null];
      }
      return [{ affectedRows: 0 }, null];
    }

    // Update buses (non-QR fields: bus_number, driver_name, route, status)
    if (s.startsWith('update') && s.includes('update buses') && !s.includes('qr_code')) {
      try {
        // Parse: UPDATE buses SET field1 = ?, field2 = ? WHERE bus_id = ?
        const matchSet = s.match(/set\s+(.*?)\s+where/i);
        const matchWhere = s.match(/where\s+(\w+)\s*=\s*\?/i);
        if (!matchSet || !matchWhere) return [{ affectedRows: 0 }, null];

        const fields = matchSet[1].split(',').map(f => f.trim().split('=')[0].trim());
        const busIdIdx = fields.length;
        const busId = Number(params[busIdIdx]);
        
        const bus = this._data.buses.find(b => Number(b.bus_id) === busId);
        if (!bus) return [{ affectedRows: 0 }, null];

        fields.forEach((f, i) => {
          if (f === 'bus_number') bus.bus_number = params[i];
          else if (f === 'driver_name') bus.driver_name = params[i];
          else if (f === 'route') bus.route = params[i];
          else if (f === 'status') bus.status = params[i];
        });
        bus.updated_at = new Date().toISOString();
        this._save();
        return [{ affectedRows: 1 }, null];
      } catch (e) {
        return [{ affectedRows: 0 }, null];
      }
    }

    // Delete from buses
    if (s.startsWith('delete') && s.includes('from buses')) {
      const [busId] = params;
      const before = this._data.buses.length;
      this._data.buses = this._data.buses.filter(b => Number(b.bus_id) !== Number(busId));
      if (this._data.buses.length === before) return [{ affectedRows: 0 }, null];
      // also remove related logs
      if (Array.isArray(this._data.bus_logs)) {
        this._data.bus_logs = this._data.bus_logs.filter(l => Number(l.bus_id) !== Number(busId));
      }
      this._save();
      return [{ affectedRows: 1 }, null];
    }

    // Security Staff selects
    if (s.startsWith('select') && s.includes('from security_staff')) {
      if (s.includes('username = ? or email = ?')) {
        const [username, email] = params;
        const rows = this._data.security_staff.filter(u => u.username === username || u.email === email);
        return [rows, null];
      }
      if (s.includes('username = ?')) {
        const [username] = params;
        const rows = this._data.security_staff.filter(u => u.username === username);
        return [rows, null];
      }
      return [this._data.security_staff, null];
    }

    // Insert into security_staff
    if (s.startsWith('insert') && s.includes('into security_staff')) {
      const [username, password, email, gate_id, role] = params;
      const nextId = (this._data.security_staff.reduce((m, u) => Math.max(m, Number(u.security_id || 0)), 0) || 0) + 1;
      const newUser = { security_id: nextId, username, password, email, gate_id: gate_id || null, role: role || 'STAFF', is_active: true, created_at: new Date().toISOString() };
      this._data.security_staff.push(newUser);
      this._save();
      return [{ insertId: nextId }, null];
    }

    // Bus logs: select today's logs for bus
    if (s.startsWith('select') && s.includes('from bus_logs') && s.includes('date(created_at)')) {
      const [bus_id, dateStr] = params;
      const rows = this._data.bus_logs.filter(l => Number(l.bus_id) === Number(bus_id) && (new Date(l.created_at).toISOString().split('T')[0] === dateStr));
      return [rows, null];
    }

    // Insert into bus_logs (ENTRY)
    if (s.startsWith('insert') && s.includes('into bus_logs')) {
      const [bus_id, security_id, gate_id] = params;
      const nextId = (this._data.bus_logs.reduce((m, r) => Math.max(m, Number(r.log_id || 0)), 0) || 0) + 1;
      const now = new Date().toISOString();
      const newLog = { log_id: nextId, bus_id: Number(bus_id), security_id: security_id ? Number(security_id) : null, gate_id: gate_id || null, entry_time: now, exit_time: null, status: 'ENTRY', created_at: now, updated_at: now };
      this._data.bus_logs.push(newLog);
      this._save();
      return [{ insertId: nextId }, null];
    }

    // Update bus_logs SET exit_time = NOW(), status = "EXIT" WHERE log_id = ?
    if (s.startsWith('update') && s.includes('update bus_logs') && s.includes('exit_time')) {
      const [log_id] = params;
      const log = this._data.bus_logs.find(l => Number(l.log_id) === Number(log_id));
      if (log) {
        log.exit_time = new Date().toISOString();
        log.status = 'EXIT';
        log.updated_at = new Date().toISOString();
        this._save();
        return [{ affectedRows: 1 }, null];
      }
      return [{ affectedRows: 0 }, null];
    }

    // Joined logs for getAllLogs / getLogsByDate / getLogsByBusId
    if (s.startsWith('select') && s.includes('from bus_logs') && s.includes('join buses')) {
      let rows = this._data.bus_logs.map(l => {
        const bus = this._data.buses.find(b => Number(b.bus_id) === Number(l.bus_id)) || {};
        return Object.assign({}, l, { bus_number: bus.bus_number || null, driver_name: bus.driver_name || null });
      });

      // date filter
      const dateMatch = s.match(/where date\(bl\.created_at\) = \?/);
      if (dateMatch) {
        const dateParam = params[0];
        rows = rows.filter(r => (new Date(r.created_at).toISOString().split('T')[0] === dateParam));
      }

      // bus_id filter
      if (s.includes('where bl.bus_id = ?') || s.includes('where bl.bus_id = ?')) {
        const id = params[0];
        rows = rows.filter(r => Number(r.bus_id) === Number(id));
      }

      // order desc by created_at
      rows.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      return [rows, null];
    }

    // Fallback: return empty set
    return [[], null];
  }

  release() {
    // noop for file-backed connection
  }

  end() {
    return Promise.resolve();
  }
}

// Attempt to load mysql2 synchronously; if available we create a pool and use it when possible.
let pool = null;
try {
  const mysql = require('mysql2/promise');
  pool = mysql.createPool({
    host: MYSQL.host,
    user: MYSQL.user,
    password: MYSQL.password,
    database: MYSQL.database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    port: MYSQL.port
  });
} catch (err) {
  pool = null;
}

module.exports = {
  // returns either a mysql2 connection or JSONConnection instance
  getConnection: async () => {
    if (pool) {
      try {
        const conn = await pool.getConnection();
        return conn;
      } catch (err) {
        console.warn('⚠️ MySQL connection failed, using JSON fallback:', err.message);
        return new JSONConnection();
      }
    }
    return new JSONConnection();
  }
};
