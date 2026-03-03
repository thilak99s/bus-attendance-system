import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../services/api_service.dart';
import '../models/bus_log_model.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({Key? key}) : super(key: key);

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late Future<List<BusLog>> _logsFuture;

  @override
  void initState() {
    super.initState();
    _logsFuture = ApiService.getLogs();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      // Add a drawer so users can easily navigate to Buses and Scanner
      drawer: Drawer(
        child: ListView(
          padding: EdgeInsets.zero,
          children: [
            const DrawerHeader(
              decoration: BoxDecoration(color: Colors.blue),
              child: Text('Menu', style: TextStyle(color: Colors.white, fontSize: 20)),
            ),
            ListTile(
              leading: const Icon(Icons.dashboard),
              title: const Text('Dashboard'),
              onTap: () {
                Navigator.pop(context);
              },
            ),
            ListTile(
              leading: const Icon(Icons.directions_bus),
              title: const Text('Buses'),
              onTap: () {
                Navigator.pop(context);
                Navigator.pushNamed(context, '/buses');
              },
            ),
            ListTile(
              leading: const Icon(Icons.qr_code),
              title: const Text('Scanner'),
              onTap: () {
                Navigator.pop(context);
                Navigator.pushNamed(context, '/scanner');
              },
            ),
          ],
        ),
      ),
      appBar: AppBar(
        title: const Text('Attendance Logs'),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            onPressed: () {
              setState(() {
                _logsFuture = ApiService.getLogs();
              });
            },
          ),
          IconButton(
            icon: const Icon(Icons.directions_bus),
            onPressed: () => Navigator.pushNamed(context, '/buses'),
          ),
          IconButton(
            icon: const Icon(Icons.qr_code),
            onPressed: () => Navigator.pushNamed(context, '/scanner'),
          ),
        ],
      ),
      // Floating action button provides an obvious access to the Buses list
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => Navigator.pushNamed(context, '/buses'),
        icon: const Icon(Icons.directions_bus),
        label: const Text('Buses'),
      ),
      body: FutureBuilder<List<BusLog>>(
        future: _logsFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }

          if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          }

          if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return const Center(child: Text('No logs found'));
          }

          final logs = snapshot.data!;
          return ListView.builder(
            itemCount: logs.length,
            itemBuilder: (context, index) {
              final log = logs[index];
              return Card(
                margin: const EdgeInsets.all(8),
                child: ListTile(
                  leading: Icon(
                    log.status == 'ENTRY' ? Icons.login : Icons.logout,
                    color: log.status == 'ENTRY' ? Colors.green : Colors.red,
                  ),
                  title: Text(log.busNumber),
                  subtitle: Text(
                    '${log.driverName}\nEntry: ${DateFormat('HH:mm:ss').format(log.entryTime)}',
                  ),
                  trailing: Text(
                    log.status,
                    style: TextStyle(
                      color: log.status == 'ENTRY' ? Colors.green : Colors.red,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              );
            },
          );
        },
      ),
    );
  }
}
