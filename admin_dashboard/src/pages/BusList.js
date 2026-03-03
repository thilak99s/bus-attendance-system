import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import '../App.css';

function BusList() {
  const [buses, setBuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newBus, setNewBus] = useState({
    bus_number: '',
    driver_name: '',
    route: '',
  });
  const [editingBusId, setEditingBusId] = useState(null);
  const [editBus, setEditBus] = useState({ bus_number: '', driver_name: '', route: '', status: 'ACTIVE' });
  const [showScanner, setShowScanner] = useState(false);
  const [scannerAction, setScannerAction] = useState(null);
  const [selectedBusId, setSelectedBusId] = useState(null);

  useEffect(() => {
    fetchBuses();
  }, []);

  const fetchBuses = async () => {
    try {
      const response = await apiService.getBuses();
      setBuses(response.data.data || []);
    } catch (error) {
      console.error('Error fetching buses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBus = async (e) => {
    e.preventDefault();
    try {
      // 1. Create the bus
      const createResp = await apiService.createBus(newBus);
      const newBusId = createResp.data?.bus_id;
      
      // 2. Auto-generate QR for the new bus
      if (newBusId) {
        try {
          await apiService.generateQR(newBusId);
        } catch (qrErr) {
          console.warn('QR generation failed:', qrErr);
        }
      }

      // 3. Reset form and fetch updated list
      setNewBus({ bus_number: '', driver_name: '', route: '' });
      setShowForm(false);
      await fetchBuses();
      alert('Bus created successfully with QR code!');
    } catch (error) {
      alert('Error creating bus: ' + error.message);
    }
  };

  const handleGenerateQR = async (busId) => {
    try {
      const response = await apiService.generateQR(busId);
      const qr = response.data && (response.data.qr_code || response.data.qrCode);
      const scanUrl = response.data && response.data.scan_url;

      // Update local state so the QR appears immediately
      if (qr) {
        setBuses((prev) => prev.map(b => b.bus_id === busId ? { ...b, qr_code: qr } : b));
      } else {
        // fallback: refresh list
        fetchBuses();
      }

      alert('QR Code generated successfully!');

      // Optionally open the scan URL in a new tab for quick verification
      if (scanUrl) window.open(scanUrl, '_blank');
    } catch (error) {
      alert('Error generating QR: ' + (error.response?.data?.message || error.message));
    }
  };

  const startEdit = (bus) => {
    setEditingBusId(bus.bus_id);
    setEditBus({ bus_number: bus.bus_number || '', driver_name: bus.driver_name || '', route: bus.route || '', status: bus.status || 'ACTIVE' });
  };

  const cancelEdit = () => {
    setEditingBusId(null);
    setEditBus({ bus_number: '', driver_name: '', route: '', status: 'ACTIVE' });
  };

  const saveEdit = async () => {
    try {
      const response = await apiService.updateBus(editingBusId, editBus);
      const updated = response.data && response.data.data ? response.data.data : { ...editBus, bus_id: editingBusId };
      setBuses(prev => prev.map(b => b.bus_id === editingBusId ? updated : b));
      cancelEdit();
      alert('Bus updated');
    } catch (error) {
      alert('Error updating bus: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleDeleteBus = async (busId) => {
    if (!window.confirm('Are you sure you want to delete this bus? This cannot be undone.')) return;
    try {
      await apiService.deleteBus(busId);
      setBuses(prev => prev.filter(b => b.bus_id !== busId));
      alert('Bus deleted');
    } catch (error) {
      alert('Error deleting bus: ' + (error.response?.data?.message || error.message));
    }
  };

  const openScanner = (busId, action) => {
    setSelectedBusId(busId);
    setScannerAction(action);
    setShowScanner(true);
  };

  const handleRecordScan = async (busId, action) => {
    try {
      await apiService.recordScan({
        bus_id: busId,
        security_id: 1,
        gate_id: null
      });
      setShowScanner(false);
      setScannerAction(null);
      setSelectedBusId(null);
      alert(`${action} recorded successfully!`);
      // Refresh buses to show updated status
      await fetchBuses();
    } catch (error) {
      alert('Error recording scan: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) {
    return <div className="loading">Loading buses...</div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <h1>🚍 Buses</h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={() => openScanner(null, 'ENTRY')}
            style={{
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: 'bold',
              backgroundColor: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            ✓ ENTRY
          </button>
          <button 
            onClick={() => openScanner(null, 'EXIT')}
            style={{
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: 'bold',
              backgroundColor: '#f44336',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            ✗ EXIT
          </button>
          <button onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Bus'}
          </button>
        </div>
      </div>

      {showForm && (
        <div className="card">
          <h2>Add New Bus</h2>
          <form onSubmit={handleCreateBus}>
            <input
              type="text"
              placeholder="Bus Number"
              value={newBus.bus_number}
              onChange={(e) => setNewBus({ ...newBus, bus_number: e.target.value })}
              required
              style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
            />
            <input
              type="text"
              placeholder="Driver Name"
              value={newBus.driver_name}
              onChange={(e) => setNewBus({ ...newBus, driver_name: e.target.value })}
              required
              style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
            />
            <input
              type="text"
              placeholder="Route"
              value={newBus.route}
              onChange={(e) => setNewBus({ ...newBus, route: e.target.value })}
              required
              style={{ width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ddd' }}
            />
            <button type="submit" className="btn-success">Create Bus</button>
          </form>
        </div>
      )}

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Bus Number</th>
              <th>Driver</th>
              <th>Route</th>
              <th>Status</th>
              <th>QR Code</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {buses.map((bus) => (
              <tr key={bus.bus_id}>
                {editingBusId === bus.bus_id ? (
                  <>
                    <td>
                      <input value={editBus.bus_number} onChange={(e) => setEditBus({...editBus, bus_number: e.target.value})} />
                    </td>
                    <td>
                      <input value={editBus.driver_name} onChange={(e) => setEditBus({...editBus, driver_name: e.target.value})} />
                    </td>
                    <td>
                      <input value={editBus.route} onChange={(e) => setEditBus({...editBus, route: e.target.value})} />
                    </td>
                    <td>
                      <select value={editBus.status} onChange={(e) => setEditBus({...editBus, status: e.target.value})}>
                        <option value="ACTIVE">ACTIVE</option>
                        <option value="INACTIVE">INACTIVE</option>
                        <option value="MAINTENANCE">MAINTENANCE</option>
                      </select>
                    </td>
                    <td>
                      {bus.qr_code ? <img src={bus.qr_code} alt="QR" style={{ width: '80px', height: '80px', objectFit: 'contain' }} /> : '—'}
                    </td>
                    <td>
                      <button onClick={saveEdit} className="btn-success">Save</button>
                      <button onClick={cancelEdit} style={{ marginLeft: 8 }}>Cancel</button>
                      <button onClick={() => handleDeleteBus(bus.bus_id)} style={{ marginLeft: 8, color: 'red' }}>Delete</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td>{bus.bus_number}</td>
                    <td>{bus.driver_name}</td>
                    <td>{bus.route}</td>
                    <td>
                      <span style={{ color: bus.status === 'ACTIVE' ? 'green' : 'red', fontWeight: 'bold' }}>{bus.status}</span>
                    </td>
                    <td>{bus.qr_code ? (<img src={bus.qr_code} alt="QR" style={{ width: '80px', height: '80px', objectFit: 'contain' }} />) : '—'}</td>
                    <td>
                      <button onClick={() => handleGenerateQR(bus.bus_id)} className="btn-success">{bus.qr_code ? 'Regenerate QR' : 'Generate QR'}</button>
                      <button onClick={() => window.open(`http://localhost:5000/api/bus/scan`, '_blank')} style={{ marginLeft: '8px' }}>Open Scanner</button>
                      <button onClick={() => startEdit(bus)} style={{ marginLeft: '8px' }}>Update</button>
                      <button onClick={() => handleDeleteBus(bus.bus_id)} style={{ marginLeft: '8px', color: 'red' }}>Delete</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showScanner && (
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
            maxWidth: '90%',
            width: '100%',
            maxHeight: '90vh',
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h2>Scan QR Code - {scannerAction}</h2>
              <button
                onClick={() => {
                  setShowScanner(false);
                  setScannerAction(null);
                  setSelectedBusId(null);
                }}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#999',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                Close
              </button>
            </div>
            
            <div style={{
              width: '100%',
              height: '500px',
              border: '1px solid #ddd',
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <iframe
                src={`http://localhost:5000/api/bus/scan?action=${scannerAction}`}
                style={{
                  width: '100%',
                  height: '100%',
                  border: 'none'
                }}
                title="Bus Scanner"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BusList;
