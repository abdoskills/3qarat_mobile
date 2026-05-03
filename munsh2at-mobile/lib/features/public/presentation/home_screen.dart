import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';

import '../../../core/state/app_controller.dart';
import '../../../core/ui/smooth_page_route.dart';
import '../../properties/presentation/property_details_screen.dart';
import '../../properties/presentation/property_filter_screen.dart';

class HomeScreen extends StatefulWidget {
  final VoidCallback onExplorePressed;
  final VoidCallback onContactPressed;
  const HomeScreen({super.key, required this.onExplorePressed, required this.onContactPressed});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final TextEditingController _search = TextEditingController();
  String _category = 'all';
  PropertyFilterResult? _filter;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => context.read<AppController>().loadProperties());
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final app = context.watch<AppController>();
    final all = app.properties;
    final categories = <String>{'all', ...all.map((e) => e.status)}.toList();
    final filtered = all.where((p) {
      final q = _search.text.trim().toLowerCase();
      final matchSearch = q.isEmpty || p.title.toLowerCase().contains(q) || (p.location ?? '').toLowerCase().contains(q);
      final matchCategory = _category == 'all' || p.status == _category;
      final matchPrice = _filter == null || (p.price >= _filter!.priceRange.start && p.price <= _filter!.priceRange.end);
      final matchRooms = _filter?.rooms == null || (p.bedrooms ?? 0) >= _filter!.rooms!;
      final matchBaths = _filter?.bathrooms == null || (p.bathrooms ?? 0) >= _filter!.bathrooms!;
      return matchSearch && matchCategory && matchPrice && matchRooms && matchBaths;
    }).toList();

    return Scaffold(
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: () => app.loadProperties(),
          child: ListView(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
            children: [
              TextField(
                controller: _search,
                onChanged: (_) => setState(() {}),
                decoration: InputDecoration(
                  hintText: 'ابحث بالعنوان أو الموقع',
                  prefixIcon: const Icon(Icons.search_rounded),
                  suffixIcon: IconButton(
                    onPressed: () async {
                      final double max = all.isEmpty ? 1000000 : all.map((e) => e.price).reduce((a, b) => a > b ? a : b);
                      final result = await Navigator.push<PropertyFilterResult>(
                        context,
                        buildSmoothRoute(PropertyFilterScreen(maxPrice: max)),
                      );
                      if (result != null && mounted) setState(() => _filter = result);
                    },
                    icon: const Icon(Icons.tune_rounded),
                  ),
                ),
              ),
              const SizedBox(height: 12),
              SizedBox(
                height: 40,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: categories.length,
                  separatorBuilder: (_, __) => const SizedBox(width: 8),
                  itemBuilder: (context, i) {
                    final c = categories[i];
                    final active = c == _category;
                    return ChoiceChip(
                      label: Text(c == 'all' ? 'الكل' : _statusToArabic(c)),
                      selected: active,
                      onSelected: (_) => setState(() => _category = c),
                      selectedColor: Colors.black,
                      labelStyle: TextStyle(color: active ? Colors.white : Colors.black),
                    );
                  },
                ),
              ),
              const SizedBox(height: 12),
              if (filtered.isNotEmpty) ...[
                _FeaturedPropertyCard(property: filtered.first),
                const SizedBox(height: 12),
              ],
              GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                itemCount: filtered.length.clamp(0, 4),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  crossAxisSpacing: 10,
                  mainAxisSpacing: 10,
                  childAspectRatio: 1.08,
                ),
                itemBuilder: (context, i) {
                  final p = filtered[i];
                  final image = p.coverImage ?? (p.imageUrls.isNotEmpty ? p.imageUrls.first : null);
                  return InkWell(
                    borderRadius: BorderRadius.circular(16),
                    onTap: () {
                      HapticFeedback.selectionClick();
                      Navigator.push(context, buildSmoothRoute(PropertyDetailsScreen(propertyId: p.id)));
                    },
                    child: ClipRRect(
                      borderRadius: BorderRadius.circular(16),
                      child: Stack(
                        fit: StackFit.expand,
                        children: [
                          image == null
                              ? const ColoredBox(color: Color(0xFFEDEDED))
                              : Image.network(image, fit: BoxFit.cover, errorBuilder: (_, __, ___) => const ColoredBox(color: Color(0xFFEDEDED))),
                          Positioned.fill(
                            child: DecoratedBox(
                              decoration: BoxDecoration(
                                gradient: LinearGradient(
                                  begin: Alignment.topCenter,
                                  end: Alignment.bottomCenter,
                                  colors: [Colors.transparent, Colors.black.withValues(alpha: 0.75)],
                                ),
                              ),
                            ),
                          ),
                          Positioned(
                            left: 10,
                            right: 10,
                            bottom: 10,
                            child: Text(
                              p.title,
                              maxLines: 2,
                              overflow: TextOverflow.ellipsis,
                              style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w700),
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: widget.onExplorePressed,
                icon: const Icon(Icons.apartment),
                label: const Text('عرض جميع العقارات'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _FeaturedPropertyCard extends StatelessWidget {
  final dynamic property;
  const _FeaturedPropertyCard({required this.property});

  @override
  Widget build(BuildContext context) {
    final image = property.coverImage ?? (property.imageUrls.isNotEmpty ? property.imageUrls.first : null);
    return InkWell(
      borderRadius: BorderRadius.circular(22),
      onTap: () => Navigator.push(context, buildSmoothRoute(PropertyDetailsScreen(propertyId: property.id))),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(22),
        child: Stack(
          children: [
            SizedBox(
              height: 240,
              width: double.infinity,
              child: image == null
                  ? const ColoredBox(color: Color(0xFFEAEAEA))
                  : Image.network(image, fit: BoxFit.cover, errorBuilder: (_, __, ___) => const ColoredBox(color: Color(0xFFEAEAEA))),
            ),
            Positioned.fill(
              child: DecoratedBox(
                decoration: BoxDecoration(
                  gradient: LinearGradient(
                    begin: Alignment.topCenter,
                    end: Alignment.bottomCenter,
                    colors: [Colors.transparent, Colors.black.withValues(alpha: 0.75)],
                  ),
                ),
              ),
            ),
            Positioned(
              left: 14,
              right: 14,
              bottom: 14,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '${property.price.toStringAsFixed(0)} جنيه',
                    style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 24),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    property.location ?? 'موقع مميز',
                    style: const TextStyle(color: Color(0xFFE5E7EB), fontWeight: FontWeight.w500),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

String _statusToArabic(String status) {
  switch (status) {
    case 'available':
      return 'متاح';
    case 'sold_out':
      return 'مباع';
    case 'reserved':
      return 'محجوز';
    case 'new':
      return 'جديد';
    default:
      return status;
  }
}
