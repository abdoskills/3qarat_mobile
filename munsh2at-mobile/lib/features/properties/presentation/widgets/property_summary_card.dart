import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../../../../core/models/api_models.dart';

class PropertySummaryCard extends StatefulWidget {
  final PropertyModel property;
  const PropertySummaryCard({super.key, required this.property});

  @override
  State<PropertySummaryCard> createState() => _PropertySummaryCardState();
}

class _PropertySummaryCardState extends State<PropertySummaryCard> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final imageUrls = widget.property.imageUrls;
    final cover = widget.property.coverImage;
    final gallery = (cover != null ? <String>[cover, ...imageUrls] : imageUrls).toSet().toList();

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (gallery.isNotEmpty) ...[
              SizedBox(
                height: 220,
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(16),
                  child: PageView.builder(
                    itemCount: gallery.length,
                    onPageChanged: (index) {
                      HapticFeedback.selectionClick();
                      setState(() => _currentIndex = index);
                    },
                    itemBuilder: (context, index) {
                      return Image.network(
                        gallery[index],
                        fit: BoxFit.cover,
                        errorBuilder: (_, __, ___) => const DecoratedBox(
                          decoration: BoxDecoration(color: Color(0xFFDDF0EE)),
                          child: Center(child: Icon(Icons.image_not_supported_outlined)),
                        ),
                      );
                    },
                  ),
                ),
              ),
              if (gallery.length > 1) ...[
                const SizedBox(height: 10),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: List.generate(
                    gallery.length,
                    (index) => AnimatedContainer(
                      duration: const Duration(milliseconds: 220),
                      margin: const EdgeInsets.symmetric(horizontal: 3),
                      width: _currentIndex == index ? 18 : 7,
                      height: 7,
                      decoration: BoxDecoration(
                        color: _currentIndex == index ? const Color(0xFF0B7A75) : const Color(0xFFB6C2C8),
                        borderRadius: BorderRadius.circular(99),
                      ),
                    ),
                  ),
                ),
              ],
            ],
            const SizedBox(height: 12),
            Text(widget.property.title, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w800)),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                _MetaChip(label: 'السعر: ${widget.property.price}'),
                _MetaChip(label: 'الحالة: ${widget.property.status}'),
                if (widget.property.location != null) _MetaChip(label: 'الموقع: ${widget.property.location}'),
              ],
            ),
            if (widget.property.description != null) ...[
              const SizedBox(height: 10),
              Text(widget.property.description!, style: const TextStyle(height: 1.5)),
            ],
          ],
        ),
      ),
    );
  }
}

class _MetaChip extends StatelessWidget {
  final String label;
  const _MetaChip({required this.label});

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        color: const Color(0xFFEAF6F5),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
        child: Text(label, style: const TextStyle(fontSize: 12.5, fontWeight: FontWeight.w600)),
      ),
    );
  }
}
