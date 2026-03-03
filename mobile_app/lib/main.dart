import 'package:flutter/material.dart';
import 'screens/scanner_screen.dart';
import 'screens/home_screen.dart';
import 'screens/bus_list_screen.dart';

void main() {
  runApp(const BusAttendanceApp());
}

class BusAttendanceApp extends StatelessWidget {
  const BusAttendanceApp({Key? key}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Bus Attendance',
      theme: ThemeData(
        primarySwatch: Colors.blue,
        useMaterial3: true,
      ),
      // Start the app on the dashboard directly (bypass login screen)
      home: const HomeScreen(),
      routes: {
        '/scanner': (context) => const ScannerScreen(),
        '/home': (context) => const HomeScreen(),
        '/buses': (context) => const BusListScreen(),
      },
    );
  }
}
