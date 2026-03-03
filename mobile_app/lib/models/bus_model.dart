class Bus {
  int busId;
  String busNumber;
  String driverName;
  String route;
  String? qrCode;
  String status;

  Bus({
    required this.busId,
    required this.busNumber,
    required this.driverName,
    required this.route,
    this.qrCode,
    required this.status,
  });

  factory Bus.fromJson(Map<String, dynamic> json) {
    return Bus(
      busId: json['bus_id'],
      busNumber: json['bus_number'],
      driverName: json['driver_name'],
      route: json['route'],
      qrCode: json['qr_code'],
      status: json['status'] ?? 'ACTIVE',
    );
  }

  Map<String, dynamic> toJson() => {
    'bus_id': busId,
    'bus_number': busNumber,
    'driver_name': driverName,
    'route': route,
    'qr_code': qrCode,
    'status': status,
  };
}
