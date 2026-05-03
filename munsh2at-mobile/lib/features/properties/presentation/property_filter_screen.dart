import 'package:flutter/material.dart';

class PropertyFilterResult {
  final RangeValues priceRange;
  final Set<String> houseTypes;
  final int? rooms;
  final int? bathrooms;
  final Set<String> amenities;
  final bool forSale;

  const PropertyFilterResult({
    required this.priceRange,
    required this.houseTypes,
    required this.rooms,
    required this.bathrooms,
    required this.amenities,
    required this.forSale,
  });
}

class PropertyFilterScreen extends StatefulWidget {
  final double maxPrice;
  const PropertyFilterScreen({super.key, required this.maxPrice});

  @override
  State<PropertyFilterScreen> createState() => _PropertyFilterScreenState();
}

class _PropertyFilterScreenState extends State<PropertyFilterScreen> {
  late RangeValues _range;
  final _minPriceController = TextEditingController();
  final _maxPriceController = TextEditingController();
  final Set<String> _types = <String>{};
  final Set<String> _amenities = <String>{};
  int? _rooms;
  int? _bathrooms;
  bool _forSale = true;
  final List<double> _hist = const [0.20, 0.28, 0.42, 0.34, 0.50, 0.78, 0.66, 0.46, 0.36, 0.24];

  @override
  void initState() {
    super.initState();
    final max = widget.maxPrice <= 0 ? 1000000.0 : widget.maxPrice;
    _range = RangeValues(0.0, max);
    _syncPriceInputs();
  }

  @override
  void dispose() {
    _minPriceController.dispose();
    _maxPriceController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final double max = widget.maxPrice <= 0 ? 1000000 : widget.maxPrice;
    return Scaffold(
      appBar: AppBar(
        leading: IconButton(onPressed: () => Navigator.pop(context), icon: const Icon(Icons.arrow_back_ios_new_rounded)),
        title: const Text('تصفية العقارات'),
        actions: [
          IconButton(
            onPressed: () => setState(() {
              _range = RangeValues(0.0, max);
              _syncPriceInputs();
              _types.clear();
              _amenities.clear();
              _rooms = null;
              _bathrooms = null;
              _forSale = true;
            }),
            icon: const Icon(Icons.refresh_rounded),
          ),
        ],
      ),
      body: SafeArea(
        child: Column(
          children: [
            Expanded(
              child: ListView(
                padding: const EdgeInsets.fromLTRB(16, 10, 16, 100),
                children: [
                  SegmentedButton<bool>(
                    segments: const [
                      ButtonSegment<bool>(value: false, label: Text('للإيجار')),
                      ButtonSegment<bool>(value: true, label: Text('للبيع')),
                    ],
                    selected: <bool>{_forSale},
                    onSelectionChanged: (v) => setState(() => _forSale = v.first),
                  ),
                  const SizedBox(height: 18),
                  const Text('نطاق السعر', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                  const SizedBox(height: 8),
                  SizedBox(
                    height: 50,
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: _hist
                          .map((h) => Expanded(
                                child: Padding(
                                  padding: const EdgeInsets.symmetric(horizontal: 2),
                                  child: Container(
                                    height: 42 * h,
                                    decoration: BoxDecoration(
                                      color: const Color(0xFFFF9D3D).withValues(alpha: 0.88),
                                      borderRadius: BorderRadius.circular(20),
                                    ),
                                  ),
                                ),
                              ))
                          .toList(),
                    ),
                  ),
                  RangeSlider(
                    values: _range,
                    min: 0,
                    max: max,
                    labels: RangeLabels(_price(_range.start), _price(_range.end)),
                    onChanged: (v) => setState(() {
                      _range = v;
                      _syncPriceInputs();
                    }),
                  ),
                  Row(
                    children: [
                      Expanded(
                        child: TextField(
                          controller: _minPriceController,
                          keyboardType: TextInputType.number,
                          textInputAction: TextInputAction.next,
                          decoration: const InputDecoration(labelText: 'أقل سعر', suffixText: 'جنيه'),
                          onSubmitted: (_) => setState(() => _setRangeFromInputs(max)),
                        ),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: TextField(
                          controller: _maxPriceController,
                          keyboardType: TextInputType.number,
                          textInputAction: TextInputAction.done,
                          decoration: const InputDecoration(labelText: 'أعلى سعر', suffixText: 'جنيه'),
                          onSubmitted: (_) => setState(() => _setRangeFromInputs(max)),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  const Text('نوع العقار', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: ['شقة', 'منزل', 'فيلا', 'استوديو', 'مكتب']
                        .map((e) => FilterChip(
                              label: Text(e),
                              selected: _types.contains(e),
                              onSelected: (_) => setState(() => _types.contains(e) ? _types.remove(e) : _types.add(e)),
                            ))
                        .toList(),
                  ),
                  const SizedBox(height: 16),
                  const Text('الغرف', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                  const SizedBox(height: 8),
                  _buildCircleSelector(_rooms, (v) => setState(() => _rooms = v)),
                  const SizedBox(height: 14),
                  const Text('الحمامات', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                  const SizedBox(height: 8),
                  _buildCircleSelector(_bathrooms, (v) => setState(() => _bathrooms = v)),
                  const SizedBox(height: 16),
                  const Text('المرافق', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                  const SizedBox(height: 8),
                  ...['موقف سيارة', 'واي فاي', 'مصعد', 'حراسة'].map(
                    (a) => CheckboxListTile(
                      value: _amenities.contains(a),
                      onChanged: (_) => setState(() => _amenities.contains(a) ? _amenities.remove(a) : _amenities.add(a)),
                      title: Text(a),
                      contentPadding: EdgeInsets.zero,
                      controlAffinity: ListTileControlAffinity.trailing,
                    ),
                  ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
              child: SizedBox(
                width: double.infinity,
                child: FilledButton(
                  style: FilledButton.styleFrom(backgroundColor: Colors.black, foregroundColor: Colors.white),
                  onPressed: () => Navigator.pop(
                    context,
                    PropertyFilterResult(
                      priceRange: _range,
                      houseTypes: _types,
                      rooms: _rooms,
                      bathrooms: _bathrooms,
                      amenities: _amenities,
                      forSale: _forSale,
                    ),
                  ),
                  child: const Text('حفظ التصفية'),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildCircleSelector(int? selected, void Function(int?) onChanged) {
    return Wrap(
      spacing: 8,
      children: [1, 2, 3, 4].map((n) {
        final isSelected = selected == n;
        return InkWell(
          borderRadius: BorderRadius.circular(24),
          onTap: () => onChanged(isSelected ? null : n),
          child: CircleAvatar(
            radius: 20,
            backgroundColor: isSelected ? Colors.black : Colors.white,
            foregroundColor: isSelected ? Colors.white : Colors.black,
            child: Text(n == 4 ? '4+' : '$n'),
          ),
        );
      }).toList(),
    );
  }

  void _syncPriceInputs() {
    _minPriceController.text = _range.start.round().toString();
    _maxPriceController.text = _range.end.round().toString();
  }

  void _setRangeFromInputs(double maxLimit) {
    final minInput = double.tryParse(_minPriceController.text) ?? _range.start;
    final maxInput = double.tryParse(_maxPriceController.text) ?? _range.end;
    final minClamped = minInput.clamp(0, maxLimit).toDouble();
    final maxClamped = maxInput.clamp(0, maxLimit).toDouble();
    final start = minClamped <= maxClamped ? minClamped : maxClamped;
    final end = maxClamped >= minClamped ? maxClamped : minClamped;
    _range = RangeValues(start, end);
    _syncPriceInputs();
  }

  String _price(double value) => '${(value / 1000).toStringAsFixed(0)} ألف';
}
