import 'package:flutter/material.dart';

import '../core/app_theme.dart';

class CommunityScreen extends StatefulWidget {
  const CommunityScreen({super.key, required this.onNavigate});

  final void Function(AppScreen) onNavigate;

  @override
  State<CommunityScreen> createState() => _CommunityScreenState();
}

class _CommunityScreenState extends State<CommunityScreen> {
  String _tab = 'builds';
  String _navTab = 'community';
  bool _showNewPostModal = false;
  String _sortBy = 'recent';

  final List<_CommunityPost> _builds = [
    _CommunityPost(
      author: 'Rajesh K',
      title: 'Samrat Yantra Scale Model',
      description:
          'My weekend project! Used spun aluminum and precise calculations from the app.',
      likes: 45,
      comments: 12,
      image:
          'https://images.unsplash.com/photo-1668948824982-37c263b8dfb4?auto=format&fit=crop&w=600&q=80',
    ),
    _CommunityPost(
      author: 'Priya S',
      title: 'Lunar Eclipse Observation',
      description:
          'Captured this amazing lunar eclipse using traditional measurement methods!',
      likes: 82,
      comments: 23,
      image:
          'https://images.unsplash.com/photo-1573534521943-b68df8148e99?auto=format&fit=crop&w=600&q=80',
      liked: true,
      bookmarked: true,
    ),
    _CommunityPost(
      author: 'Amit P',
      title: 'School Jantar Mantar Replica',
      description:
          "Used app's dimensions for Jaipur observatory. Students loved it!",
      likes: 67,
      comments: 19,
      image:
          'https://images.unsplash.com/photo-1694362937239-3aa109e0d14c?auto=format&fit=crop&w=600&q=80',
    ),
    _CommunityPost(
      author: 'Kavita M',
      title: 'Ancient Observatory Visit',
      description:
          'Visited the historical site and compared with app measurements. Perfect match!',
      likes: 54,
      comments: 16,
      image:
          'https://images.unsplash.com/photo-1587830367757-5393c6a87464?auto=format&fit=crop&w=600&q=80',
    ),
    _CommunityPost(
      author: 'Deepak R',
      title: 'DIY Astronomical Instrument',
      description:
          'Built this measurement tool using traditional techniques from the heritage section.',
      likes: 91,
      comments: 28,
      image:
          'https://images.unsplash.com/photo-1759526316430-589f752a0fe8?auto=format&fit=crop&w=600&q=80',
    ),
    _CommunityPost(
      author: 'Neha V',
      title: 'School Workshop Success',
      description:
          'Conducted a workshop on ancient astronomy. Amazing student engagement!',
      likes: 73,
      comments: 21,
      image:
          'https://images.unsplash.com/photo-1574465636377-7781c5117a0c?auto=format&fit=crop&w=600&q=80',
    ),
  ];

  List<_CommunityPost> get _observations => _builds.reversed.toList();

  @override
  Widget build(BuildContext context) {
    final posts = switch (_tab) {
      'builds' => _builds,
      'observations' => _observations,
      _ => _builds,
    };

    return Scaffold(
      body: SafeArea(
        child: Container(
          color: const Color(0xFFE9EBF0),
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    IconButton(
                      onPressed: () => widget.onNavigate(AppScreen.home),
                      icon: const Icon(Icons.arrow_back, color: kDeepNavy),
                    ),
                    const SizedBox(width: 8),
                    Text(
                      'Community',
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                        color: kDeepNavy,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const Spacer(),
                    ElevatedButton.icon(
                      onPressed: () {
                        setState(() => _showNewPostModal = true);
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Create post coming soon!'),
                          ),
                        );
                      },
                      icon: const Icon(Icons.add),
                      label: const Text('New Post'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: kDeepNavy,
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(24),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Row(
                  children: [
                    _CommunityTab(
                      label: 'Builds',
                      selected: _tab == 'builds',
                      onTap: () => setState(() => _tab = 'builds'),
                    ),
                    const SizedBox(width: 8),
                    _CommunityTab(
                      label: 'Observations',
                      selected: _tab == 'observations',
                      onTap: () => setState(() => _tab = 'observations'),
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 8),
              Expanded(
                child: ListView.builder(
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
                  itemCount: posts.length,
                  itemBuilder: (context, index) {
                    final post = posts[index];
                    return _CommunityPostCard(
                      post: post,
                      onLike: () => setState(() => post.toggleLike()),
                      onBookmark: () => setState(() => post.toggleBookmark()),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ),
      bottomNavigationBar: _BottomNav(
        active: _navTab,
        onTap: (value) {
          setState(() => _navTab = value);
          switch (value) {
            case 'home':
              widget.onNavigate(AppScreen.home);
              break;
            case 'scientist':
              widget.onNavigate(AppScreen.scientist);
              break;
            case 'heritage':
              widget.onNavigate(AppScreen.heritageExplorer);
              break;
            case 'community':
              break;
          }
        },
      ),
    );
  }
}

class _CommunityTab extends StatelessWidget {
  const _CommunityTab({
    required this.label,
    required this.selected,
    required this.onTap,
  });

  final String label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Expanded(
      child: GestureDetector(
        onTap: onTap,
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 14),
          decoration: BoxDecoration(
            color: selected ? kDeepNavy : Colors.white,
            borderRadius: BorderRadius.circular(24),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: TextStyle(
              color: selected ? Colors.white : kDeepNavy,
              fontWeight: FontWeight.bold,
            ),
          ),
        ),
      ),
    );
  }
}

class _CommunityPost {
  _CommunityPost({
    required this.author,
    required this.title,
    required this.description,
    required this.likes,
    required this.comments,
    required this.image,
    this.liked = false,
    this.bookmarked = false,
  });

  final String author;
  final String title;
  final String description;
  final int comments;
  final String image;
  int likes;
  bool liked;
  bool bookmarked;

  void toggleLike() {
    liked = !liked;
    likes += liked ? 1 : -1;
  }

  void toggleBookmark() {
    bookmarked = !bookmarked;
  }
}

class _CommunityPostCard extends StatelessWidget {
  const _CommunityPostCard({
    required this.post,
    required this.onLike,
    required this.onBookmark,
  });

  final _CommunityPost post;
  final VoidCallback onLike;
  final VoidCallback onBookmark;

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      decoration: BoxDecoration(
        color: kDeepNavy,
        borderRadius: BorderRadius.circular(24),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ListTile(
            leading: CircleAvatar(child: Text(post.author[0])),
            title: Text(post.author),
            subtitle: const Text('Astronomy Enthusiast'),
            trailing: IconButton(
              onPressed: () => ScaffoldMessenger.of(context).showSnackBar(
                const SnackBar(content: Text('Options coming soon!')),
              ),
              icon: const Icon(Icons.more_vert, color: Colors.white70),
            ),
          ),
          Container(
            height: 180,
            decoration: BoxDecoration(
              image: DecorationImage(
                image: NetworkImage(post.image),
                fit: BoxFit.cover,
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  post.title,
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
                const SizedBox(height: 8),
                Text(
                  post.description,
                  style: const TextStyle(color: Colors.white70),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    IconButton(
                      onPressed: onLike,
                      icon: Icon(
                        post.liked ? Icons.favorite : Icons.favorite_outline,
                        color: post.liked ? Colors.redAccent : Colors.white70,
                      ),
                    ),
                    Text('${post.likes} likes'),
                    const SizedBox(width: 16),
                    const Icon(
                      Icons.chat_bubble_outline,
                      size: 20,
                      color: Colors.white70,
                    ),
                    Text(' ${post.comments} comments'),
                    const Spacer(),
                    IconButton(
                      onPressed: onBookmark,
                      icon: Icon(
                        post.bookmarked
                            ? Icons.bookmark
                            : Icons.bookmark_border,
                        color: post.bookmarked ? kGold : Colors.white70,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _BottomNav extends StatelessWidget {
  const _BottomNav({required this.active, required this.onTap});

  final String active;
  final void Function(String) onTap;

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(color: Colors.white),
      child: SafeArea(
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceAround,
          children: [
            _navItem('home', Icons.home_outlined),
            _navItem('scientist', Icons.compass_calibration_outlined),
            _navItem('heritage', Icons.temple_hindu_outlined),
            _navItem('community', Icons.people_alt_outlined),
          ],
        ),
      ),
    );
  }

  Widget _navItem(String id, IconData icon) {
    final selected = id == active;
    return TextButton(
      onPressed: () => onTap(id),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Icon(icon, color: selected ? kDeepNavy : Colors.grey),
          const SizedBox(height: 4),
          Text(
            id[0].toUpperCase() + id.substring(1),
            style: TextStyle(
              color: selected ? kDeepNavy : Colors.grey,
              fontSize: 12,
            ),
          ),
        ],
      ),
    );
  }
}
