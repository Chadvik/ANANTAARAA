import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../core/app_theme.dart';
import '../view_models/glossary_view_model.dart';
import 'glossary_detail_screen.dart';

class GlossaryScreen extends StatelessWidget {
  final VoidCallback onBack;

  const GlossaryScreen({super.key, required this.onBack});

  @override
  Widget build(BuildContext context) {
    return ChangeNotifierProvider(
      create: (_) => GlossaryViewModel()..initialize(),
      child: _GlossaryView(onBack: onBack),
    );
  }
}

class _GlossaryView extends StatelessWidget {
  final VoidCallback onBack;

  const _GlossaryView({required this.onBack});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [
            Color(0xFF060B18),
            AppColors.deepNavy,
          ],
        ),
      ),
      child: SafeArea(
        bottom: false,
        child: Padding(
          padding: const EdgeInsets.fromLTRB(20, 12, 20, 8),
          child: Consumer<GlossaryViewModel>(
            builder: (context, viewModel, _) {
              return Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _buildHeader(context, viewModel),
                  const SizedBox(height: 16),
                  _buildSearchBar(context, viewModel),
                  if (viewModel.error != null)
                    _ErrorBanner(
                      message: viewModel.error!,
                      onRetry: viewModel.refresh,
                    ),
                  const SizedBox(height: 12),
                  Expanded(
                    child: Builder(
                      builder: (context) {
                        if (viewModel.isLoading &&
                            viewModel.filteredTerms.isEmpty) {
                          return const Center(
                            child: CircularProgressIndicator(
                              valueColor:
                                  AlwaysStoppedAnimation(AppColors.gold),
                            ),
                          );
                        }

                        if (viewModel.filteredTerms.isEmpty) {
                          return const _EmptyState();
                        }

                        return _GlossaryList(viewModel: viewModel);
                      },
                    ),
                  )
                ],
              );
            },
          ),
        ),
      ),
    );
  }

  Widget _buildHeader(BuildContext context, GlossaryViewModel viewModel) {
    return Row(
      children: [
        IconButton(
          onPressed: onBack,
          icon: const Icon(Icons.arrow_back_ios_new, color: AppColors.gold),
        ),
        const SizedBox(width: 4),
        Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: const [
            Text(
              'Glossary',
              style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.bold,
                color: Colors.white,
                fontFamily: 'serif',
              ),
            ),
            Text(
              'Scientific & Heritage Vocabulary',
              style: TextStyle(
                fontSize: 12,
                color: Colors.white70,
                letterSpacing: 1.2,
              ),
            ),
          ],
        ),
        const Spacer(),
        IconButton(
          onPressed: viewModel.fetchGlossaryTerms,
          icon: Icon(
            Icons.refresh,
            color: viewModel.isLoading ? Colors.white30 : AppColors.cyan,
          ),
        ),
      ],
    );
  }

  Widget _buildSearchBar(BuildContext context, GlossaryViewModel viewModel) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white.withOpacity(0.08),
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: Colors.white.withOpacity(0.1)),
      ),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      child: TextField(
        onChanged: viewModel.updateSearch,
        style: const TextStyle(color: Colors.white),
        decoration: InputDecoration(
          icon: Icon(Icons.search, color: Colors.white.withOpacity(0.6)),
          border: InputBorder.none,
          hintText: 'Search a word...',
          hintStyle: TextStyle(color: Colors.white.withOpacity(0.5)),
        ),
      ),
    );
  }
}

class _GlossaryList extends StatelessWidget {
  final GlossaryViewModel viewModel;

  const _GlossaryList({required this.viewModel});

  @override
  Widget build(BuildContext context) {
    return RefreshIndicator(
      color: AppColors.gold,
      onRefresh: () async => viewModel.fetchGlossaryTerms(),
      child: ListView.separated(
        padding: const EdgeInsets.only(bottom: 32),
        itemCount: viewModel.filteredTerms.length,
        separatorBuilder: (_, __) => const SizedBox(height: 8),
        itemBuilder: (context, index) {
          final term = viewModel.filteredTerms[index];
          final isSelected = term.id == viewModel.selectedTerm?.id;
          return GestureDetector(
            onTap: () {
              viewModel.selectTerm(term);
              Navigator.of(context).push(
                MaterialPageRoute(
                  builder: (_) => GlossaryDetailScreen(term: term),
                ),
              );
            },
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(18),
                border: Border.all(
                  color: isSelected ? AppColors.cyan : Colors.white.withOpacity(0.08),
                  width: 1.5,
                ),
                color: isSelected
                    ? Colors.white.withOpacity(0.05)
                    : Colors.white.withOpacity(0.02),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    term.term,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.bold,
                      color: Colors.white,
                    ),
                  ),
                  const SizedBox(height: 6),
                  Text(
                    term.meaning,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 13,
                      color: Colors.white70,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Row(
                    children: [
                      Icon(
                        Icons.local_library,
                        size: 14,
                        color: isSelected ? AppColors.cyan : Colors.white38,
                      ),
                      const SizedBox(width: 6),
                      Text(
                        term.tags.isNotEmpty ? term.tags.first : 'Core term',
                        style: TextStyle(
                          fontSize: 11,
                          letterSpacing: 1,
                          color: isSelected ? AppColors.cyan : Colors.white54,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}

class _EmptyState extends StatelessWidget {
  const _EmptyState();

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: const [
          Icon(Icons.menu_book_outlined, color: Colors.white38, size: 42),
          SizedBox(height: 12),
          Text(
            'Select any word from the list to view its details.',
            textAlign: TextAlign.center,
            style: TextStyle(
              color: Colors.white54,
              fontSize: 14,
            ),
          ),
        ],
      ),
    );
  }
}

class _ErrorBanner extends StatelessWidget {
  final String message;
  final VoidCallback onRetry;

  const _ErrorBanner({
    required this.message,
    required this.onRetry,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(top: 12),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: Colors.red.withOpacity(0.1),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.red.withOpacity(0.3)),
      ),
      child: Row(
        children: [
          const Icon(Icons.error_outline, color: Colors.redAccent),
          const SizedBox(width: 12),
          Expanded(
            child: Text(
              message,
              style: const TextStyle(color: Colors.white70, fontSize: 13),
            ),
          ),
          TextButton(
            onPressed: onRetry,
            child: const Text(
              'Retry',
              style: TextStyle(color: AppColors.cyan),
            ),
          ),
        ],
      ),
    );
  }
}


