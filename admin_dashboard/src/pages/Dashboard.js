import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import '../App.css';

function Dashboard() {
  const [stats, setStats] = useState({
    totalBuses: 0,
    activeToday: 0,
    totalScans: 0,
    entryCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentLogs, setRecentLogs] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [busesRes, logsRes] = await Promise.all([
          apiService.getBuses(),
          apiService.getLogs(),
        ]);

        const buses = busesRes.data.data || [];
        const logs = logsRes.data.data || [];
        const today = new Date().toISOString().split('T')[0];
        const todayLogs = logs.filter(log => log.created_at.startsWith(today));

        setStats({
          totalBuses: buses.length,
          activeToday: new Set(todayLogs.map(l => l.bus_id)).size,
          totalScans: logs.length,
          entryCount: logs.filter(l => l.status === 'ENTRY').length,
        });

        setRecentLogs(logs.slice(0, 10));
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div>
      <h1>🚍 Bus Attendance Dashboard</h1>

      {false && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '20px',
            maxWidth: '500px',
            width: '90%',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <h2>Scan Bus QR - {scannerAction}</h2>
            <div style={{ marginBottom: '15px' }}>
              <label>Select Bus to Record {scannerAction}:</label>
              <select
                value={scannedBusId || ''}
                onChange={(e) => setScannedBusId(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '10px',
                  marginTop: '8px',
                  borderRadius: '4px',
                  border: '1px solid #ddd'
                }}
              >
                <option value="">-- Select a bus --</option>
                {buses.map(bus => (
                  <option key={bus.bus_id} value={bus.bus_id}>
                    {bus.bus_number} - {bus.driver_name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={() => scannedBusId && handleScanRecord(scannedBusId)}
                disabled={!scannedBusId}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: scannerAction === 'ENTRY' ? '#4CAF50' : '#f44336',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: scannedBusId ? 'pointer' : 'not-allowed',
                  fontWeight: 'bold',
                  opacity: scannedBusId ? 1 : 0.6
                }}
              >
                Record {scannerAction}
              </button>
              <button
                onClick={() => {
                  setShowScanner(false);
                  setScannerAction(null);
                  setScannedBusId(null);
                }}
                style={{
                  flex: 1,
                  padding: '10px',
                  backgroundColor: '#999',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-grid">
        <div className="stat-card">
          <h3>Total Buses</h3>
          <div className="number">{stats.totalBuses}</div>
          <div className="status">Registered</div>
        </div>

        <div className="stat-card">
          <h3>Active Today</h3>
          <div className="number">{stats.activeToday}</div>
          <div className="status">Buses</div>
        </div>

        <div className="stat-card">
          <h3>Total Scans</h3>
          <div className="number">{stats.totalScans}</div>
          <div className="status">All Time</div>
        </div>

        <div className="stat-card">
          <h3>Entries</h3>
          <div className="number">{stats.entryCount}</div>
          <div className="status">Recorded</div>
        </div>
      </div>

      <div className="card">
        <h2>Recent Activity</h2>
        <table>
          <thead>
            <tr>
              <th>Bus</th>
              <th>Driver</th>
              <th>Action</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {recentLogs.map((log) => (
              <tr key={log.log_id}>
                <td>{log.bus_number}</td>
                <td>{log.driver_name}</td>
                <td>
                  <span style={{
                    color: log.status === 'ENTRY' ? 'green' : 'red',
                    fontWeight: 'bold'
                  }}>
                    {log.status}
                  </span>
                </td>
                <td>{new Date(log.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;
