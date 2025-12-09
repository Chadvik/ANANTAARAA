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
        img:
            "https://media.istockphoto.com/id/183806089/photo/dinner-mantar-jaipur.jpg?s=1024x1024&w=is&k=20&c=3dJPFDoTRHM2d4cWWRUfUeAXJnhI-M6BThQO5OxYTfI=",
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
        img:
            "https://images.bhaskarassets.com/web2images/521/2021/09/23/orig_11220921shankuyantra-1_1632347155.jpg",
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
        img:
            "https://upload.wikimedia.org/wikipedia/commons/3/3d/Jantar_Mantar%2C_Jaipur_-_Narivalaya_Yantra.jpg",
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
        img:
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTfVQG-N4b-TDoX3aBtdhSb2neFeLmLQS2jng&s",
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
      YantraModel(
        id: 'digamsa',
        name: "Digamsa Yantra",
        subtitle: "Azimuth Aligner",
        desc: "Dual-wall passageway with crosswires and thread alignment to fix stellar azimuths precisely.",
        tags: ["Azimuth", "Alignment"],
        img:
            "https://upload.wikimedia.org/wikipedia/commons/9/9a/Digamsa_Yantra_Jantar_Mantar.jpg",
        icon: Icons.explore_outlined,
        time: "8 min sim",
        baseShadow: 0.9,
        baseAzimuth: 135,
        details: YantraDetails(
          theory: "Uses opposing walls and a central pillar to align a star, observer, and thread so their lines of sight coincide, yielding precise azimuth readings.",
          formula: "Azimuth ≈ θ_thread ≈ θ_star when observer alignment error → 0",
          dimensions: "Outer radius: 3.8m | Wall height: 1.95m",
          materials: "Red sandstone, Marble inlays",
          accuracy: "1–2 arcminutes (visual)",
        ),
      ),
    ];
  }
}

