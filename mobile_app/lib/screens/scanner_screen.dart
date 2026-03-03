import 'package:flutter/material.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../services/api_service.dart';

class ScannerScreen extends StatefulWidget {
  const ScannerScreen({Key? key}) : super(key: key);

  @override
  State<ScannerScreen> createState() => _ScannerScreenState();
}

class _ScannerScreenState extends State<ScannerScreen> {
  late MobileScannerController controller;
  String? _lastScannedCode;
  bool _isProcessing = false;
  String? _selectedScanType;
  bool _isScannerActive = true;

  @override
  void initState() {
    super.initState();
    controller = MobileScannerController(
      detectionSpeed: DetectionSpeed.normal,
      facing: CameraFacing.back,
      torchEnabled: false,
    );
    WidgetsBinding.instance.addPostFrameCallback((_) {
      controller.start();
    });
  }

  @override
  void dispose() {
    controller.dispose();
    super.dispose();
  }

  void _handleScan(Barcode barcode) async {
    if (_isProcessing) return;

    final code = barcode.rawValue;
    if (code == null) return;

    setState(() {
      _isProcessing = true;
      _lastScannedCode = code;
      _isScannerActive = false;
    });

    controller.stop();

    try {
      final result = await ApiService.fetchBusDetailsFromQR(code);

      if (mounted) {
        if (result['success'] == true) {
          _showBusDetailsCard(result);
        } else {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text(result['message'] ?? 'Unable to fetch bus details.'),
              backgroundColor: Colors.red,
              duration: const Duration(seconds: 3),
            ),
          );
          setState(() {
            _isProcessing = false;
            _isScannerActive = true;
          });
          controller.start();
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error: ${e.toString()}'),
            backgroundColor: Colors.red,
          ),
        );
        setState(() {
          _isProcessing = false;
          _isScannerActive = true;
        });
        controller.start();
      }
    }
  }

  void _showBusDetailsCard(Map<String, dynamic> busDetails) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Row(
          children: [
            const Icon(Icons.directions_bus, color: Colors.blue),
            const SizedBox(width: 8),
            Text('Bus ${busDetails['bus_id']}'),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            _buildDetailRow(Icons.person, 'Driver', busDetails['driver_name']),
            const SizedBox(height: 12),
            _buildDetailRow(Icons.route, 'Route', busDetails['route']),
            const SizedBox(height: 12),
            const Text('Students:', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16)),
            const SizedBox(height: 8),
            if (busDetails['students'] != null && (busDetails['students'] as List).isNotEmpty)
              SizedBox(
                height: 100,
                child: ListView.builder(
                  shrinkWrap: true,
                  itemCount: (busDetails['students'] as List).length,
                  itemBuilder: (context, index) {
                    return Text('• ${busDetails['students'][index]}');
                  },
                ),
              )
            else
              const Text('No students listed'),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              setState(() {
                _isProcessing = false;
                _isScannerActive = true;
              });
              controller.start();
            },
            child: const Text('Scan Another'),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context);
              _recordScan(busDetails['bus_id'].toString());
            },
            style: ElevatedButton.styleFrom(backgroundColor: Colors.green),
            child: Text(_selectedScanType == 'EXIT' ? 'Record Exit' : 'Record Entry'),
          ),
        ],
      ),
    );
  }

  Widget _buildDetailRow(IconData icon, String label, String? value) {
    return Row(
      children: [
        Icon(icon, size: 20, color: Colors.grey),
        const SizedBox(width: 8),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(label, style: const TextStyle(fontSize: 12, color: Colors.grey)),
            Text(value ?? 'Unknown', style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
          ],
        ),
      ],
    );
  }

  void _recordScan(String busId) async {
    try {
      final result = await ApiService.recordManualScan(
        _lastScannedCode!,
        'SEC01',
        null,
        _selectedScanType ?? 'ENTRY',
      );

      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(result['message'] ?? 'Scan recorded successfully'),
            backgroundColor: result['success'] == true ? Colors.green : Colors.red,
            duration: const Duration(seconds: 3),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Error recording scan: ${e.toString()}'),
            backgroundColor: Colors.red,
          ),
        );
      }
    } finally {
      setState(() {
        _isProcessing = false;
        _isScannerActive = true;
        _selectedScanType = null;
      });
      controller.start();
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('QR Scanner'),
        backgroundColor: _selectedScanType == 'ENTRY' ? Colors.green : _selectedScanType == 'EXIT' ? Colors.orange : null,
        actions: [
          IconButton(
            icon: const Icon(Icons.history),
            onPressed: () => Navigator.pushNamed(context, '/home'),
          ),
        ],
      ),
      body: Column(
        children: [
          if (_selectedScanType != null)
            Container(
              width: double.infinity,
              color: _selectedScanType == 'ENTRY' ? Colors.green : Colors.orange,
              padding: const EdgeInsets.all(12),
              child: Text(
                'Mode: ${_selectedScanType} Scan',
                textAlign: TextAlign.center,
                style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold),
              ),
            ),
          Expanded(
            child: Stack(
              children: [
                MobileScanner(
                  controller: controller,
                  onDetect: (capture) {
                    if (_isScannerActive && !_isProcessing) {
                      final List<Barcode> barcodes = capture.barcodes;
                      for (final barcode in barcodes) {
                        _handleScan(barcode);
                      }
                    }
                  },
                ),
                if (_isProcessing)
                  Container(
                    color: Colors.black54,
                    child: const Center(child: CircularProgressIndicator(color: Colors.white)),
                  ),
              ],
            ),
          ),
          Container(
            color: Colors.black87,
            padding: const EdgeInsets.all(16),
            child: Column(
              children: [
                const Text('Tap a button to start scanning', style: TextStyle(color: Colors.white, fontSize: 16)),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: _isProcessing ? null : () {
                          setState(() { _selectedScanType = 'ENTRY'; });
                          if (!_isScannerActive) controller.start();
                        },
                        icon: const Icon(Icons.login, color: Colors.white),
                        label: const Text('SCAN ENTRY', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                        style: ElevatedButton.styleFrom(backgroundColor: Colors.green, padding: const EdgeInsets.symmetric(vertical: 16), disabledBackgroundColor: Colors.green.withOpacity(0.5)),
                      ),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: ElevatedButton.icon(
                        onPressed: _isProcessing ? null : () {
                          setState(() { _selectedScanType = 'EXIT'; });
                          if (!_isScannerActive) controller.start();
                        },
                        icon: const Icon(Icons.logout, color: Colors.white),
                        label: const Text('SCAN EXIT', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold)),
                        style: ElevatedButton.styleFrom(backgroundColor: Colors.orange, padding: const EdgeInsets.symmetric(vertical: 16), disabledBackgroundColor: Colors.orange.withOpacity(0.5)),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                if (_lastScannedCode != null)
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(color: Colors.grey[800], borderRadius: BorderRadius.circular(8)),
                    child: Row(
                      children: [
                        const Icon(Icons.qr_code, color: Colors.yellow, size: 20),
                        const SizedBox(width: 8),
                        Expanded(child: Text('Last: $_lastScannedCode', style: const TextStyle(color: Colors.yellow, fontSize: 12), overflow: TextOverflow.ellipsis)),
                      ],
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
