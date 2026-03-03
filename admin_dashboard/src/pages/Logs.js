import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import '../App.css';

function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [buses, setBuses] = useState([]);
  const [selectedBusId, setSelectedBusId] = useState('');

  useEffect(() => {
    fetchBuses();
  }, []);

  const fetchBuses = async () => {
    try {
      const response = await apiService.getBuses();
      setBuses(response.data.data || []);
    } catch (error) {
      console.error('Error fetching buses:', error);
    }
  };

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        setLoading(true);
        const response = await apiService.getLogsByDate(selectedDate);
        setLogs(response.data.data || []);
      } catch (error) {
        console.error('Error fetching logs:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [selectedDate]);

  const handleTestScan = async () => {
    if (!selectedBusId) {
      alert('Please select a bus to record a scan');
      return;
    }

    try {
      const response = await apiService.recordScan({
        bus_id: Number(selectedBusId),
        security_id: 1,
        gate_id: null
      });
      alert('Scan recorded: ' + response.data.message);
      setSelectedBusId('');
      // Refresh logs
      const logsResp = await apiService.getLogsByDate(selectedDate);
      setLogs(logsResp.data.data || []);
    } catch (error) {
      alert('Error recording scan: ' + (error.response?.data?.message || error.message));
    }
  };

  

  const getDuration = (entryTime, exitTime) => {
    if (!exitTime) return 'N/A';
    const entry = new Date(entryTime);
    const exit = new Date(exitTime);
    const minutes = Math.floor((exit - entry) / 60000);
    return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
  };

  if (loading) {
    return <div className="loading">Loading logs...</div>;
  }

  return (
    <div>
      <h1>📝 Attendance Logs</h1>

      <div className="card">
        <label style={{ marginRight: '10px' }}>Filter by Date:</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
        />
      </div>

      <div className="card">
        <h3>Test Scan Recording</h3>
        <p style={{ color: '#666', fontSize: '0.9em' }}>Simulate a bus scan to populate logs (for testing)</p>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px' }}>
          <select
            value={selectedBusId}
            onChange={(e) => setSelectedBusId(e.target.value)}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd', flex: 1 }}
          >
            <option value="">-- Select a bus --</option>
            {buses.map(bus => (
              <option key={bus.bus_id} value={bus.bus_id}>
                {bus.bus_number} - {bus.driver_name}
              </option>
            ))}
          </select>
          <button onClick={handleTestScan} className="btn-success">
            Record Scan
          </button>
        </div>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Bus</th>
              <th>Driver</th>
              <th>Action</th>
              <th>Entry Time</th>
              <th>Exit Time</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            {logs.length > 0 ? (
              logs.map((log) => (
                <tr key={log.log_id}>
                  <td>{log.bus_number}</td>
                  <td>{log.driver_name}</td>
                  <td>
                    <span style={{
                      color: log.status === 'ENTRY' ? 'green' : log.status === 'EXIT' ? 'red' : 'orange',
                      fontWeight: 'bold'
                    }}>
                      {log.status}
                    </span>
                  </td>
                  <td>{new Date(log.entry_time).toLocaleTimeString()}</td>
                  <td>{log.exit_time ? new Date(log.exit_time).toLocaleTimeString() : 'Pending'}</td>
                  <td>{getDuration(log.entry_time, log.exit_time)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center' }}>No logs found for {selectedDate}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Logs;
