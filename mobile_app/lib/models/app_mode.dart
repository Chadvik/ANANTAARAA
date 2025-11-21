enum AppMode {
  heritage,
  scientist,
}

extension AppModeExtension on AppMode {
  String get name {
    switch (this) {
      case AppMode.heritage:
        return 'heritage';
      case AppMode.scientist:
        return 'scientist';
    }
  }
}

