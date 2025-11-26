enum StellariumChatSender { user, ai }

class StellariumChatMessage {
  final StellariumChatSender sender;
  final String text;
  final bool isLoading;

  const StellariumChatMessage({
    required this.sender,
    required this.text,
    this.isLoading = false,
  });

  StellariumChatMessage copyWith({
    StellariumChatSender? sender,
    String? text,
    bool? isLoading,
  }) {
    return StellariumChatMessage(
      sender: sender ?? this.sender,
      text: text ?? this.text,
      isLoading: isLoading ?? this.isLoading,
    );
  }
}

