import 'package:flutter/material.dart';
import '../services/api_service.dart';
import '../models/bus_model.dart';
import 'bus_details_screen.dart';

class BusListScreen extends StatefulWidget {
  const BusListScreen({Key? key}) : super(key: key);

  @override
  State<BusListScreen> createState() => _BusListScreenState();
}

class _BusListScreenState extends State<BusListScreen> {
  late Future<List<Bus>> _busesFuture;

  @override
  void initState() {
    super.initState();
    _busesFuture = ApiService.getBuses();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Buses'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: () {
              setState(() {
                _busesFuture = ApiService.getBuses();
              });
            },
          ),
        ],
      ),
      body: FutureBuilder<List<Bus>>(
        future: _busesFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }

          if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          }

          if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return const Center(child: Text('No buses found'));
          }

          final buses = snapshot.data!;
          return ListView.builder(
            itemCount: buses.length,
            itemBuilder: (context, index) {
              final bus = buses[index];
              return Card(
                margin: const EdgeInsets.symmetric(horizontal: 8, vertical: 6),
                elevation: 2,
                child: ListTile(
                  leading: Container(
                    decoration: BoxDecoration(
                      color: bus.status == 'ACTIVE' ? Colors.green : Colors.red,
                      borderRadius: BorderRadius.circular(4),
                    ),
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    child: Text(
                      bus.status,
                      style: const TextStyle(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                        fontSize: 12,
                      ),
                    ),
                  ),
                  title: Text(
                    bus.busNumber,
                    style: const TextStyle(fontWeight: FontWeight.bold),
                  ),
                  subtitle: Text(
                    '${bus.driverName}\n${bus.route}',
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                  trailing: Icon(
                    bus.qrCode != null && bus.qrCode!.isNotEmpty
                        ? Icons.qr_code_2
                        : Icons.qr_code_outlined,
                    color: bus.qrCode != null && bus.qrCode!.isNotEmpty
                        ? Colors.blue
                        : Colors.grey,
                  ),
                  onTap: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => BusDetailsScreen(bus: bus),
                      ),
                    );
                  },
                ),
              );
            },
          );
        },
      ),
    );
  }
}
