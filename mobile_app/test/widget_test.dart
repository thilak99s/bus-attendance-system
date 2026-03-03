// This is a basic Flutter widget test.

import 'package:flutter_test/flutter_test.dart';

import 'package:bus_attendance_app/main.dart';

void main() {
  testWidgets('App loads successfully', (WidgetTester tester) async {
    // Build our app and trigger a frame.
    await tester.pumpWidget(const BusAttendanceApp());

    // Verify that the login screen loads
    expect(find.text('Security Login'), findsOneWidget);
  });
}

