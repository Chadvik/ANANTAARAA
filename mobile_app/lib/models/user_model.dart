class UserModel {
  final String uid;
  final String name;
  final String username;
  final String? email;
  final bool isAnonymous;
  final String? profilePic;

  const UserModel({
    required this.uid,
    required this.name,
    required this.username,
    this.email,
    required this.isAnonymous,
    this.profilePic,
  });

  // Mock registered user for UI simulation
  static const UserModel mockRegisteredUser = UserModel(
    uid: 'user-123',
    name: 'Astro Explorer',
    username: 'astro_exp',
    email: 'explorer@anantaaraa.com',
    isAnonymous: false,
  );

  // Mock guest user
  static const UserModel mockGuestUser = UserModel(
    uid: 'guest-456',
    name: 'Guest User',
    username: 'anonymous',
    email: null,
    isAnonymous: true,
  );

  UserModel copyWith({
    String? uid,
    String? name,
    String? username,
    String? email,
    bool? isAnonymous,
    String? profilePic,
  }) {
    return UserModel(
      uid: uid ?? this.uid,
      name: name ?? this.name,
      username: username ?? this.username,
      email: email ?? this.email,
      isAnonymous: isAnonymous ?? this.isAnonymous,
      profilePic: profilePic ?? this.profilePic,
    );
  }
}

