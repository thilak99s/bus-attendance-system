class BusLog {
  int logId;
  int busId;
  int securityId;
  DateTime entryTime;
  DateTime? exitTime;
  String status;
  String busNumber;
  String driverName;

  BusLog({
    required this.logId,
    required this.busId,
    required this.securityId,
    required this.entryTime,
    this.exitTime,
    required this.status,
    required this.busNumber,
    required this.driverName,
  });

  factory BusLog.fromJson(Map<String, dynamic> json) {
    return BusLog(
      logId: json['log_id'],
      busId: json['bus_id'],
      securityId: json['security_id'],
      entryTime: DateTime.parse(json['entry_time']),
      exitTime: json['exit_time'] != null ? DateTime.parse(json['exit_time']) : null,
      status: json['status'],
      busNumber: json['bus_number'] ?? 'N/A',
      driverName: json['driver_name'] ?? 'N/A',
    );
  }
}
