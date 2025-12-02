class GlossaryTerm {
  final String id;
  final String term;
  final String meaning;
  final String? description;
  final String? formula;
  final String? objective;
  final String? pictureUrl;
  final String? videoUrl;
  final List<String> tags;

  const GlossaryTerm({
    required this.id,
    required this.term,
    required this.meaning,
    this.description,
    this.formula,
    this.objective,
    this.pictureUrl,
    this.videoUrl,
    this.tags = const [],
  });

  factory GlossaryTerm.fromJson(Map<String, dynamic> json) {
    return GlossaryTerm(
      id: json['_id']?.toString() ?? json['id']?.toString() ?? '',
      term: json['term']?.toString() ?? 'Unknown',
      meaning: json['meaning']?.toString() ?? '',
      description: json['description']?.toString(),
      formula: json['formula']?.toString(),
      objective: json['objective']?.toString(),
      pictureUrl: json['pictureUrl']?.toString(),
      videoUrl: json['videoUrl']?.toString(),
      tags: (json['tags'] as List?)
              ?.map((tag) => tag?.toString() ?? '')
              .where((tag) => tag.isNotEmpty)
              .toList() ??
          const [],
    );
  }
}


