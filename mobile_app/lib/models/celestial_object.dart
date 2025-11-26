class CelestialObject {
  final String name;
  final String type;
  final String magnitude;
  final String constellation;
  final String rightAscension;
  final String declination;

  const CelestialObject({
    required this.name,
    required this.type,
    required this.magnitude,
    required this.constellation,
    required this.rightAscension,
    required this.declination,
  });

  factory CelestialObject.fromMap(Map<String, dynamic> map) {
    return CelestialObject(
      name: map['name'] as String? ?? 'Unknown',
      type: map['type'] as String? ?? 'Object',
      magnitude: map['magnitude']?.toString() ?? 'N/A',
      constellation: map['constellation'] as String? ?? 'N/A',
      rightAscension: map['ra']?.toString() ?? '--',
      declination: map['dec']?.toString() ?? '--',
    );
  }
}

