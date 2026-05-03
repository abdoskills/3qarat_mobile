import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';

import '../../../core/state/app_controller.dart';
import '../../../core/ui/smooth_page_route.dart';
import '../../../core/widgets/pulse_skeleton.dart';
import 'property_details_screen.dart';

class PropertiesScreen extends StatefulWidget {
  const PropertiesScreen({super.key});

  @override
  State<PropertiesScreen> createState() => _PropertiesScreenState();
}

class _PropertiesScreenState extends State<PropertiesScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      context.read<AppController>().loadProperties();
    });
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppController>();

    return Scaffold(
      appBar: AppBar(title: const Text('العقارات')),
      body: RefreshIndicator(
        onRefresh: () => app.loadProperties(),
        child: AnimatedSwitcher(
          duration: const Duration(milliseconds: 260),
          switchInCurve: Curves.easeOut,
          child: _buildBody(app),
        ),
      ),
    );
  }

  Widget _buildBody(AppController app) {
    if (app.busy && app.properties.isEmpty) {
      return ListView(
        key: const ValueKey('skeleton'),
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
        children: List.generate(5, (_) => const Padding(padding: EdgeInsets.only(bottom: 10), child: _PropertySkeletonCard())),
      );
    }
    if (app.error != null && app.properties.isEmpty) {
      return ListView(
        key: const ValueKey('error'),
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Text(app.error!, style: const TextStyle(color: Colors.red)),
            ),
          ),
        ],
      );
    }
    if (app.properties.isEmpty) {
      return ListView(
        key: const ValueKey('empty'),
        padding: const EdgeInsets.all(16),
        children: const [_EmptyState()],
      );
    }

    return ListView.builder(
      key: const ValueKey('list'),
      physics: const AlwaysScrollableScrollPhysics(),
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
      itemCount: app.properties.length + 1,
      itemBuilder: (context, index) {
        if (index == 0) {
          return const Padding(
            padding: EdgeInsets.only(bottom: 12),
            child: _HeaderCard(),
          );
        }

        final p = app.properties[index - 1];
        return Padding(
          padding: const EdgeInsets.only(bottom: 10),
          child: _PropertyLargeCard(
            property: p,
            onInquiryPressed: () {
              HapticFeedback.selectionClick();
              Navigator.push(context, buildSmoothRoute(PropertyDetailsScreen(propertyId: p.id)));
            },
          ),
        );
      },
    );
  }
}

class _HeaderCard extends StatelessWidget {
  const _HeaderCard();

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: const [
            Text('وحدات جاهزة للمعاينة', style: TextStyle(fontSize: 22, fontWeight: FontWeight.w800)),
            SizedBox(height: 6),
            Text('اختر العقار المناسب لعرض التفاصيل وإرسال استفسارك مباشرة.', style: TextStyle(color: Color(0xFF64748B))),
          ],
        ),
      ),
    );
  }
}

class _PropertySkeletonCard extends StatelessWidget {
  const _PropertySkeletonCard();

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Row(
          children: const [
            PulseSkeleton(height: 74, width: 74, borderRadius: BorderRadius.all(Radius.circular(12))),
            SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  PulseSkeleton(height: 14, width: 160),
                  SizedBox(height: 8),
                  PulseSkeleton(height: 13, width: 100),
                  SizedBox(height: 8),
                  PulseSkeleton(height: 12, width: 180),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _EmptyState extends StatelessWidget {
  const _EmptyState();

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: const [
            Text('لا توجد عقارات متاحة حالياً.', style: TextStyle(fontWeight: FontWeight.w700)),
            SizedBox(height: 6),
            Text('جرّب التحديث لاحقاً أو تواصل مع فريق المبيعات.', style: TextStyle(color: Color(0xFF64748B))),
          ],
        ),
      ),
    );
  }
}

class _PropertyLargeCard extends StatefulWidget {
  final dynamic property;
  final VoidCallback onInquiryPressed;

  const _PropertyLargeCard({required this.property, required this.onInquiryPressed});

  @override
  State<_PropertyLargeCard> createState() => _PropertyLargeCardState();
}

class _PropertyLargeCardState extends State<_PropertyLargeCard> {
  int _page = 0;

  @override
  Widget build(BuildContext context) {
    final p = widget.property;
    final images = <String>[
      if (p.coverImage != null) p.coverImage as String,
      ...p.imageUrls.where((url) => url != p.coverImage),
    ];

    return Card(
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            height: MediaQuery.of(context).size.height * 0.42,
            child: images.isEmpty
                ? const ColoredBox(
                    color: Color(0xFFE5E7EB),
                    child: Center(child: Icon(Icons.apartment_outlined, size: 52)),
                  )
                : Stack(
                    children: [
                      PageView.builder(
                        itemCount: images.length,
                        onPageChanged: (v) => setState(() => _page = v),
                        itemBuilder: (_, i) => Image.network(
                          images[i],
                          fit: BoxFit.cover,
                          errorBuilder: (_, __, ___) => const ColoredBox(
                            color: Color(0xFFE5E7EB),
                            child: Center(child: Icon(Icons.image_not_supported_outlined)),
                          ),
                        ),
                      ),
                      Positioned(
                        left: 12,
                        right: 12,
                        bottom: 10,
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: List.generate(
                            images.length,
                            (i) => AnimatedContainer(
                              duration: const Duration(milliseconds: 180),
                              margin: const EdgeInsets.symmetric(horizontal: 3),
                              width: i == _page ? 18 : 7,
                              height: 7,
                              decoration: BoxDecoration(
                                color: i == _page ? Colors.white : Colors.white70,
                                borderRadius: BorderRadius.circular(10),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ],
                  ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(14, 12, 14, 14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  p.title,
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 18),
                ),
                const SizedBox(height: 6),
                Text(
                  '${p.price} جنيه',
                  style: const TextStyle(fontWeight: FontWeight.w700, color: Color(0xFF0F766E), fontSize: 16),
                ),
                const SizedBox(height: 4),
                Text(
                  p.location ?? 'موقع مميز',
                  style: const TextStyle(color: Color(0xFF64748B)),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: widget.onInquiryPressed,
                    icon: const Icon(Icons.chat_bubble_outline),
                    label: const Text('إرسال استفسار'),
                    style: FilledButton.styleFrom(backgroundColor: Colors.black, foregroundColor: Colors.white),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
