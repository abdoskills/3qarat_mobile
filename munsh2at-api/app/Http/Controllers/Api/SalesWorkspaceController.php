<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSalesPropertyRequest;
use App\Http\Requests\TrackPropertyActivityRequest;
use App\Http\Requests\UpdateSalesDealRequest;
use App\Http\Resources\PropertyResource;
use App\Models\Broker;
use App\Models\Lead;
use App\Models\LeadAudit;
use App\Models\Property;
use App\Models\PropertyActivity;
use App\Models\PropertyImage;
use App\Models\User;
use App\Support\SalesWorkspaceToken;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

class SalesWorkspaceController extends Controller
{
    private const DASHBOARD_CACHE_KEY = 'api.sales-workspace.dashboard';

    private const DASHBOARD_CACHE_TTL_SECONDS = 120;

    private const PROPERTIES_CACHE_KEY = 'api.sales-workspace.properties-list';

    private const PROPERTIES_CACHE_TTL_SECONDS = 120;

    private const ACTIVITY_CACHE_KEY = 'api.sales-workspace.activity-feed';

    private const ACTIVITY_CACHE_TTL_SECONDS = 120;

    public static function flushDashboardCache(): void
    {
        Cache::forget(self::DASHBOARD_CACHE_KEY);
        Cache::forget(self::PROPERTIES_CACHE_KEY);
        Cache::forget(self::ACTIVITY_CACHE_KEY);
    }

    public function dashboard(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $payload = Cache::remember(
            self::DASHBOARD_CACHE_KEY,
            now()->addSeconds(self::DASHBOARD_CACHE_TTL_SECONDS),
            function (): array {
                $leads = Lead::query()
                    ->select($this->existingColumns('leads', [
                        'id',
                        'client_name',
                        'client_phone',
                        'property_id',
                        'assigned_to',
                        'status',
                        'sale_amount',
                        'commission_value',
                        'contacted_at',
                        'closed_at',
                        'created_at',
                    ]))
                    ->with([
                        'property' => fn ($query) => $query->select($this->existingColumns('properties', [
                            'id',
                            'title',
                            'price',
                            'status',
                        ])),
                        'assignedSales:id,name',
                    ])
                    ->latest()
                    ->get();

                $properties = Property::query()
                    ->select($this->existingColumns('properties', [
                        'id',
                        'title',
                        'price',
                        'location',
                        'status',
                        'sales_id',
                        'broker_id',
                        'created_at',
                    ]))
                    ->with(['sales:id,name', 'broker:id,name'])
                    ->latest()
                    ->limit(8)
                    ->get();

                $soldLeads = $leads->where('status', Lead::STATUS_SOLD);
                $totalLeads = $leads->count();
                $activity = Schema::hasTable('property_activities')
                    ? PropertyActivity::query()
                        ->with(['property:id,title'])
                        ->latest()
                        ->limit(10)
                        ->get()
                    : collect();

                return [
                    'summary' => [
                        'new_leads' => $leads->where('status', Lead::STATUS_NEW)->count(),
                        'in_progress_leads' => $leads->where('status', Lead::STATUS_IN_PROGRESS)->count(),
                        'sold_leads' => $soldLeads->count(),
                        'lost_leads' => $leads->where('status', Lead::STATUS_LOST)->count(),
                        'available_properties' => $this->availablePropertiesCount(),
                        'sold_value' => (float) $soldLeads->sum('sale_amount'),
                        'commission_value' => (float) $soldLeads->sum('commission_value'),
                        'conversion_rate' => $totalLeads > 0 ? round(($soldLeads->count() / $totalLeads) * 100, 1) : 0,
                        'average_ticket' => (float) round((float) ($soldLeads->avg('sale_amount') ?? 0), 2),
                    ],
                    'pipeline' => [
                        'new' => $leads->where('status', Lead::STATUS_NEW)->count(),
                        'in_progress' => $leads->where('status', Lead::STATUS_IN_PROGRESS)->count(),
                        'sold' => $soldLeads->count(),
                        'lost' => $leads->where('status', Lead::STATUS_LOST)->count(),
                    ],
                    'grouped_deals' => [
                        'new' => $this->formatLeads($leads->where('status', Lead::STATUS_NEW)),
                        'in_progress' => $this->formatLeads($leads->where('status', Lead::STATUS_IN_PROGRESS)),
                        'sold' => $this->formatLeads($soldLeads),
                        'lost' => $this->formatLeads($leads->where('status', Lead::STATUS_LOST)),
                    ],
                    'inquiries' => $this->formatLeads(
                        $leads
                            ->whereIn('status', [Lead::STATUS_NEW, Lead::STATUS_IN_PROGRESS])
                            ->sortByDesc('created_at')
                            ->values()
                    ),
                    'recent_sales' => $soldLeads
                        ->sortByDesc('closed_at')
                        ->take(5)
                        ->values()
                        ->map(fn (Lead $lead): array => [
                            'id' => $lead->id,
                            'client_name' => $lead->client_name,
                            'property_title' => $lead->property?->title,
                            'assigned_sales_name' => $lead->assignedSales?->name,
                            'sale_amount' => (float) ($lead->sale_amount ?? 0),
                            'commission_value' => (float) ($lead->commission_value ?? 0),
                            'closed_at' => $lead->closed_at?->toISOString(),
                        ])
                        ->all(),
                    'monthly_closings' => collect(range(5, 0, -1))
                        ->map(fn (int $offset) => now()->startOfMonth()->subMonths($offset))
                        ->push(now()->startOfMonth())
                        ->map(function (Carbon $month) use ($soldLeads): array {
                            $start = $month->copy()->startOfMonth();
                            $end = $month->copy()->endOfMonth();

                            return [
                                'label' => $month->format('M Y'),
                                'value' => (float) $soldLeads
                                    ->filter(fn (Lead $lead): bool => $lead->closed_at !== null && $lead->closed_at->between($start, $end))
                                    ->sum('sale_amount'),
                            ];
                        })
                        ->all(),
                    'property_activity' => $activity
                        ->map(fn (PropertyActivity $item): array => [
                            'id' => $item->id,
                            'event_type' => $item->event_type,
                            'property_title' => $item->property?->title,
                            'visitor_name' => $item->visitor_name,
                            'visitor_phone' => $item->visitor_phone,
                            'happened_at' => $item->created_at?->toISOString(),
                            'meta' => $item->meta ?? [],
                        ])
                        ->all(),
                    'properties' => $properties
                        ->map(fn (Property $property): array => [
                            'id' => $property->id,
                            'title' => $property->title,
                            'price' => (float) $property->price,
                            'location' => $property->location,
                            'status' => $property->status,
                            'sales_name' => $property->sales?->name,
                            'broker_name' => $property->broker?->name,
                            'created_at' => $property->created_at?->toISOString(),
                        ])
                        ->all(),
                ];
            }
        );

        return response()->json($payload);
    }

    public function monthlySummary(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $month = $request->string('month')->toString();
        $start = $this->resolveSummaryMonth($month);
        $end = $start->copy()->endOfMonth();

        $newLeads = Lead::query()
            ->select($this->existingColumns('leads', [
                'id',
                'client_name',
                'client_phone',
                'property_id',
                'assigned_to',
                'status',
                'sale_amount',
                'commission_value',
                'contacted_at',
                'closed_at',
                'created_at',
            ]))
            ->with([
                'property' => fn ($query) => $query->select($this->existingColumns('properties', [
                    'id',
                    'title',
                    'price',
                    'status',
                ])),
                'assignedSales:id,name',
            ])
            ->whereBetween('created_at', [$start, $end])
            ->latest()
            ->get();

        $soldLeads = Lead::query()
            ->select($this->existingColumns('leads', [
                'id',
                'client_name',
                'client_phone',
                'property_id',
                'assigned_to',
                'status',
                'sale_amount',
                'commission_value',
                'contacted_at',
                'closed_at',
                'created_at',
            ]))
            ->with([
                'property' => fn ($query) => $query->select($this->existingColumns('properties', [
                    'id',
                    'title',
                    'price',
                    'status',
                ])),
                'assignedSales:id,name',
            ])
            ->where('status', Lead::STATUS_SOLD)
            ->whereBetween('closed_at', [$start, $end])
            ->latest('closed_at')
            ->get();

        $lostLeads = Lead::query()
            ->select($this->existingColumns('leads', [
                'id',
                'client_name',
                'client_phone',
                'property_id',
                'assigned_to',
                'status',
                'sale_amount',
                'commission_value',
                'contacted_at',
                'closed_at',
                'created_at',
            ]))
            ->with([
                'property' => fn ($query) => $query->select($this->existingColumns('properties', [
                    'id',
                    'title',
                    'price',
                    'status',
                ])),
                'assignedSales:id,name',
            ])
            ->where('status', Lead::STATUS_LOST)
            ->whereBetween('closed_at', [$start, $end])
            ->latest('closed_at')
            ->get();

        $statusChanges = Schema::hasTable('lead_audits')
            ? LeadAudit::query()
                ->select([
                    'id',
                    'lead_id',
                    'actor_id',
                    'event',
                    'from_status',
                    'to_status',
                    'created_at',
                ])
                ->with([
                    'lead:id,client_name,property_id',
                    'lead.property:id,title',
                    'actor:id,name',
                ])
                ->whereBetween('created_at', [$start, $end])
                ->where('event', 'status_changed')
                ->latest()
                ->get()
            : collect();

        $propertiesAdded = Property::query()
            ->select($this->existingColumns('properties', [
                'id',
                'title',
                'price',
                'location',
                'status',
                'sales_id',
                'broker_id',
                'created_at',
            ]))
            ->with(['sales:id,name', 'broker:id,name'])
            ->whereBetween('created_at', [$start, $end])
            ->latest()
            ->get();

        $activities = Schema::hasTable('property_activities')
            ? PropertyActivity::query()
                ->select([
                    'id',
                    'property_id',
                    'event_type',
                    'visitor_name',
                    'visitor_phone',
                    'created_at',
                ])
                ->with(['property:id,title'])
                ->whereBetween('created_at', [$start, $end])
                ->latest()
                ->get()
            : collect();

        $movedInProgress = $statusChanges
            ->where('to_status', Lead::STATUS_IN_PROGRESS)
            ->count();

        $activityBreakdown = [
            'property_viewed' => $activities->where('event_type', PropertyActivity::EVENT_PROPERTY_VIEWED)->count(),
            'property_link_visited' => $activities->where('event_type', PropertyActivity::EVENT_PROPERTY_LINK_VISITED)->count(),
            'inquiry_opened' => $activities->where('event_type', PropertyActivity::EVENT_INQUIRY_OPENED)->count(),
            'inquiry_submitted' => $activities->where('event_type', PropertyActivity::EVENT_INQUIRY_SUBMITTED)->count(),
        ];

        $summary = [
            'new_inquiries' => $newLeads->count(),
            'moved_in_progress' => $movedInProgress,
            'sold_count' => $soldLeads->count(),
            'sold_value' => (float) $soldLeads->sum('sale_amount'),
            'lost_count' => $lostLeads->count(),
            'apartments_added' => $propertiesAdded->count(),
            'property_views' => $activityBreakdown['property_viewed'] + $activityBreakdown['property_link_visited'],
            'inquiry_submissions' => $activityBreakdown['inquiry_submitted'],
        ];

        return response()->json([
            'period' => [
                'month' => $start->format('Y-m'),
                'label' => $start->format('F Y'),
                'start_at' => $start->toISOString(),
                'end_at' => $end->toISOString(),
                'generated_at' => now()->toISOString(),
            ],
            'summary' => $summary,
            'highlights' => $this->buildMonthlyHighlights($summary),
            'new_deals' => $this->formatLeads($newLeads->take(8)),
            'closings' => $this->formatLeads($soldLeads->take(8)),
            'losses' => $this->formatLeads($lostLeads->take(8)),
            'status_changes' => $statusChanges
                ->take(12)
                ->map(fn (LeadAudit $audit): array => [
                    'id' => $audit->id,
                    'client_name' => $audit->lead?->client_name,
                    'property_title' => $audit->lead?->property?->title,
                    'actor_name' => $audit->actor?->name,
                    'from_status' => $audit->from_status,
                    'to_status' => $audit->to_status,
                    'changed_at' => $audit->created_at?->toISOString(),
                ])
                ->values()
                ->all(),
            'activity_breakdown' => $activityBreakdown,
            'properties_added' => $propertiesAdded
                ->take(8)
                ->map(fn (Property $property): array => [
                    'id' => $property->id,
                    'title' => $property->title,
                    'location' => $property->location,
                    'price' => (float) $property->price,
                    'sales_name' => $property->sales?->name,
                    'broker_name' => $property->broker?->name,
                    'created_at' => $property->created_at?->toISOString(),
                ])
                ->values()
                ->all(),
        ]);
    }

    public function propertiesList(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $payload = Cache::remember(
            self::PROPERTIES_CACHE_KEY,
            now()->addSeconds(self::PROPERTIES_CACHE_TTL_SECONDS),
            function (): array {
                return Property::query()
                    ->select($this->existingColumns('properties', [
                        'id',
                        'title',
                        'price',
                        'location',
                        'status',
                        'sales_id',
                        'broker_id',
                        'created_at',
                    ]))
                    ->with(['sales:id,name', 'broker:id,name'])
                    ->latest()
                    ->get()
                    ->map(fn (Property $property): array => [
                        'id' => $property->id,
                        'title' => $property->title,
                        'price' => (float) $property->price,
                        'location' => $property->location,
                        'status' => $property->status,
                        'sales_name' => $property->sales?->name,
                        'broker_name' => $property->broker?->name,
                        'created_at' => $property->created_at?->toISOString(),
                    ])
                    ->values()
                    ->all();
            }
        );

        return response()->json([
            'properties' => $payload,
        ]);
    }

    public function activityFeed(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $payload = Cache::remember(
            self::ACTIVITY_CACHE_KEY,
            now()->addSeconds(self::ACTIVITY_CACHE_TTL_SECONDS),
            function (): array {
                if (! Schema::hasTable('property_activities')) {
                    return [];
                }

                return PropertyActivity::query()
                    ->with(['property:id,title'])
                    ->latest()
                    ->limit(50)
                    ->get()
                    ->map(fn (PropertyActivity $item): array => [
                        'id' => $item->id,
                        'event_type' => $item->event_type,
                        'property_title' => $item->property?->title,
                        'visitor_name' => $item->visitor_name,
                        'visitor_phone' => $item->visitor_phone,
                        'happened_at' => $item->created_at?->toISOString(),
                        'meta' => $item->meta ?? [],
                    ])
                    ->values()
                    ->all();
            }
        );

        return response()->json([
            'property_activity' => $payload,
        ]);
    }

    public function storeProperty(StoreSalesPropertyRequest $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validated();
        $brokerId = $validated['broker_id'] ?? null;

        if ($brokerId === null) {
            $brokerName = trim((string) ($validated['broker_name'] ?? ''));

            if ($brokerName !== '') {
                $broker = Broker::firstOrCreate([
                    'name' => $brokerName,
                ]);

                $brokerId = $broker->id;
            }
        }

        $property = Property::create([
            'title' => $validated['title'],
            'price' => $validated['price'],
            'location' => $validated['location'] ?? null,
            'area' => $validated['area'] ?? null,
            'bedrooms' => $validated['bedrooms'] ?? null,
            'bathrooms' => $validated['bathrooms'] ?? null,
            'garage' => $validated['garage'] ?? null,
            'description' => $validated['description'] ?? null,
            'status' => Property::STATUS_AVAILABLE,
            'sales_id' => $validated['sales_id'] ?? null,
            'broker_id' => $brokerId,
        ]);

        collect($validated['image_urls'] ?? [])
            ->filter()
            ->values()
            ->each(function (string $imagePath, int $index) use ($property): void {
                PropertyImage::create([
                    'property_id' => $property->id,
                    'image_path' => $imagePath,
                    'sort_order' => $index,
                ]);
            });

        $property->load(['images', 'sales', 'broker']);
        PropertyController::flushPropertyCache($property->id);
        self::flushDashboardCache();

        return response()->json([
            'message' => 'تم إضافة العقار بنجاح.',
            'property' => new PropertyResource($property),
        ], 201);
    }

    public function uploadPropertyImages(Request $request): JsonResponse
    {
        $this->authorizeStaff($request);

        $images = $request->file('images');

        if ($images === null) {
            $images = $request->allFiles()['images[]'] ?? null;
        }

        if ($images instanceof UploadedFile) {
            $images = [$images];
        }

        $validated = Validator::make(
            ['images' => $images],
            [
                'images' => ['required', 'array', 'min:1', 'max:10'],
                'images.*' => ['required', 'file', 'max:5120'],
            ]
        )->validate();

        foreach ($validated['images'] as $index => $image) {
            if (! $image instanceof UploadedFile) {
                throw ValidationException::withMessages([
                    "images.$index" => 'الملف المحدد غير صالح.',
                ]);
            }

            $mimeType = strtolower((string) $image->getMimeType());
            $clientMimeType = strtolower((string) $image->getClientMimeType());
            $extension = strtolower((string) $image->getClientOriginalExtension());

            $isImageMime = str_starts_with($mimeType, 'image/') || str_starts_with($clientMimeType, 'image/');
            $isAllowedExtension = in_array($extension, ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'], true);

            if (! $isImageMime && ! $isAllowedExtension) {
                throw ValidationException::withMessages([
                    "images.$index" => 'يجب أن يكون الملف المحدد صورة.',
                ]);
            }
        }

        $imageUrls = collect($validated['images'])
            ->map(function (UploadedFile $image): string {
                $path = $image->store('property-images', 'public');

                return '/storage/'.$path;
            })
            ->values()
            ->all();

        return response()->json([
            'message' => 'تم رفع الصور بنجاح.',
            'image_urls' => $imageUrls,
        ], 201);
    }

    public function updateDeal(UpdateSalesDealRequest $request, Lead $lead): JsonResponse
    {
        $this->authorizeStaff($request);

        $validated = $request->validated();

        $lead->update([
            'status' => $validated['status'],
            'sale_amount' => $validated['sale_amount'] ?? $lead->sale_amount,
            'commission_rate' => $validated['commission_rate'] ?? $lead->commission_rate,
        ]);

        self::flushDashboardCache();

        return response()->json([
            'message' => 'تم تحديث الصفقة بنجاح.',
        ]);
    }

    public function trackActivity(TrackPropertyActivityRequest $request): JsonResponse
    {
        PropertyActivity::create($request->validated());

        self::flushDashboardCache();

        return response()->json([
            'message' => 'Activity tracked.',
        ], 201);
    }

    private function authorizeStaff(Request $request): User
    {
        $user = SalesWorkspaceToken::resolveUser($request->bearerToken());

        abort_unless($user instanceof User, 401, 'غير مصرح بدخول مساحة المبيعات.');

        return $user;
    }

    private function resolveSummaryMonth(string $month): Carbon
    {
        if (preg_match('/^\d{4}-\d{2}$/', $month) === 1) {
            try {
                return Carbon::createFromFormat('Y-m', $month)->startOfMonth();
            } catch (\Throwable) {
                return now()->startOfMonth();
            }
        }

        return now()->startOfMonth();
    }

    private function buildMonthlyHighlights(array $summary): array
    {
        return [
            "تم إنشاء {$summary['new_inquiries']} استفسار جديد.",
            "تم نقل {$summary['moved_in_progress']} صفقة إلى قيد المتابعة.",
            "تم إغلاق {$summary['sold_count']} صفقة بقيمة ".number_format((float) $summary['sold_value']).' جنيه.',
            "تمت إضافة {$summary['apartments_added']} عقار وتسجيل {$summary['property_views']} زيارة للعقارات.",
        ];
    }

    /**
     * @param  Collection<int, Lead>  $leads
     */
    private function formatLeads($leads): array
    {
        return $leads
            ->values()
            ->map(fn (Lead $lead): array => [
                'id' => $lead->id,
                'client_name' => $lead->client_name,
                'client_phone' => $lead->client_phone,
                'property_title' => $lead->property?->title,
                'property_price' => (float) ($lead->property?->price ?? 0),
                'assigned_sales_name' => $lead->assignedSales?->name,
                'status' => $lead->status,
                'sale_amount' => (float) ($lead->sale_amount ?? 0),
                'commission_value' => (float) ($lead->commission_value ?? 0),
                'contacted_at' => $lead->contacted_at?->toISOString(),
                'closed_at' => $lead->closed_at?->toISOString(),
                'created_at' => $lead->created_at?->toISOString(),
            ])
            ->all();
    }

    /**
     * @return array<int, string>
     */
    private function existingColumns(string $table, array $columns): array
    {
        return array_values(array_filter(
            $columns,
            fn (string $column): bool => Schema::hasColumn($table, $column)
        ));
    }

    private function availablePropertiesCount(): int
    {
        if (! Schema::hasColumn('properties', 'status')) {
            return Property::query()->count();
        }

        return Property::query()
            ->where('status', Property::STATUS_AVAILABLE)
            ->count();
    }
}
