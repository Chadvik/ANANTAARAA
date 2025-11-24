import 'package:flutter/material.dart';

class YantraDetails {
  final String theory;
  final String formula;
  final String dimensions;
  final String materials;
  final String accuracy;

  YantraDetails({
    required this.theory,
    required this.formula,
    required this.dimensions,
    required this.materials,
    required this.accuracy,
  });
}

class YantraModel {
  final String id;
  final String name;
  final String subtitle;
  final String desc;
  final List<String> tags;
  final String img;
  final IconData icon;
  final String time;
  final double baseShadow;
  final double baseAzimuth;
  final YantraDetails details;

  YantraModel({
    required this.id,
    required this.name,
    required this.subtitle,
    required this.desc,
    required this.tags,
    required this.img,
    required this.icon,
    required this.time,
    required this.baseShadow,
    required this.baseAzimuth,
    required this.details,
  });

  static List<YantraModel> getYantraData() {
    return [
      YantraModel(
        id: 'samrat',
        name: "Samrat Yantra",
        subtitle: "Supreme Sun Dial",
        desc: "The world's largest sundial, capable of measuring time with an accuracy of 2 seconds.",
        tags: ["Solar Time", "Declination"],
        img: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='600' height='400' fill='%232D3E5F'/%3E%3Ctext x='50%25' y='50%25' font-family='Arial' font-size='24' fill='%23D4A574' text-anchor='middle' dominant-baseline='middle'%3ESamrat Yantra%3C/text%3E%3C/svg%3E",
        icon: Icons.wb_sunny,
        time: "20 min sim",
        baseShadow: 1.45,
        baseAzimuth: 210,
        details: YantraDetails(
          theory: "The Samrat Yantra is an equinoctial dial. Its gnomon is parallel to the earth's axis.",
          formula: "T = H + E + C\nWhere:\nT = Standard Time\nH = Hour Angle\nE = Equation of Time",
          dimensions: "Height: 27m | Base: 44m",
          materials: "Marble, Red Sandstone",
          accuracy: "2 Seconds",
        ),
      ),
      YantraModel(
        id: 'shanku',
        name: "Shanku Yantra",
        subtitle: "Ancient solar compass",
        desc: "Inverted hemispherical bowls representing the celestial sphere for mapping star positions.",
        tags: ["Azimuth", "Altitude"],
        img: "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/16/31/00/a9/shanku-yantra.jpg?w=1400&h=-1&s=1",
        icon: Icons.star,
        time: "15 min sim",
        baseShadow: 0.8,
        baseAzimuth: 180,
        details: YantraDetails(
          theory: "Consists of two complementary hemispheres used to map coordinates.",
          formula: "x = R * cos(Alt) * sin(Az)\ny = R * cos(Alt) * cos(Az)",
          dimensions: "Diameter: 5.4m | Depth: 2.7m",
          materials: "White Marble",
          accuracy: "1 Minute of Arc",
        ),
      ),
      YantraModel(
        id: 'nadi',
        name: "Nadi Valaya",
        subtitle: "Equinoctial Dial",
        desc: "Two circular dials facing North and South to determine the sun's hemisphere orientation.",
        tags: ["Equinox", "Hemisphere"],
        img: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Nadi_Valaya_Yantra.jpg/640px-Nadi_Valaya_Yantra.jpg",
        icon: Icons.explore,
        time: "10 min sim",
        baseShadow: 2.1,
        baseAzimuth: 90,
        details: YantraDetails(
          theory: "Determines whether the sun is in the Northern or Southern hemisphere.",
          formula: "State = IF (Sun_Dec > 0) THEN North ELSE South",
          dimensions: "Diameter: 2.5m",
          materials: "Masonry",
          accuracy: "Day of Equinox",
        ),
      ),
      YantraModel(
        id: 'rama',
        name: "Rama Yantra",
        subtitle: "Dual Pillar Observatory",
        desc: "A split-design observatory with two complementary yantras to capture the full 360° movement of the sun.",
        tags: ["Azimuth", "Altitude"],
        img: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='600' height='400' fill='%232D3E5F'/%3E%3Ctext x='50%25' y='50%25' font-family='Arial' font-size='24' fill='%23D4A574' text-anchor='middle' dominant-baseline='middle'%3ERama Yantra%3C/text%3E%3C/svg%3E",
        icon: Icons.account_tree,
        time: "15 min sim",
        baseShadow: 1.2,
        baseAzimuth: 180,
        details: YantraDetails(
          theory: "The observatory uses a split-design to allow observers to walk inside the instrument. Yantra A has broad 18° pillars (shadow lingers 72 minutes), while Yantra B has narrow 12° pillars (shadow lingers 48 minutes).",
          formula: "Shadow Position = f(Azimuth, Altitude)\nYantra A: 18° walls, 72 min shadow\nYantra B: 12° walls, 48 min shadow",
          dimensions: "Radius: 12m | Wall Height: 12m | Pillar Radius: 1.6m",
          materials: "Stone, Plaster",
          accuracy: "1 Minute of Arc",
        ),
      ),
    ];
  }
}

