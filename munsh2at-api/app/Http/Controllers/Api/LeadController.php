<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSoldLeadFeedbackRequest;
use App\Http\Requests\StoreLeadRequest;
use App\Http\Resources\LeadResource;
use App\Models\Lead;
use App\Models\Property;
use App\Models\User;
use App\Notifications\NewLeadAssignedNotification;
use App\Support\ClientAccountToken;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Throwable;

class LeadController extends Controller
{
    public function store(StoreLeadRequest $request)
    {
        $validated = $request->validated();

        $property = Property::with('sales')->findOrFail($validated['property_id']);
        $clientUser = $this->resolveClientUser($request, $validated['client_phone']);

        $lead = Lead::create([
            'client_name' => $validated['client_name'],
            'client_phone' => $validated['client_phone'],
            'client_user_id' => $clientUser?->id,
            'client_note' => $validated['client_note'] ?? null,
            'property_id' => $property->id,
            'assigned_to' => $property->sales_id,
            'status' => Lead::STATUS_NEW,
        ]);

        if ($property->sales) {
            try {
                $property->sales->notify(new NewLeadAssignedNotification($lead->loadMissing(['property', 'assignedSales'])));
            } catch (Throwable $exception) {
                Log::warning('Lead notification failed after inquiry creation.', [
                    'lead_id' => $lead->id,
                    'property_id' => $property->id,
                    'sales_id' => $property->sales->id,
                    'message' => $exception->getMessage(),
                ]);
            }
        }

        SalesWorkspaceController::flushDashboardCache();

        return response()->json([
            'message' => 'تم تسجيل الاستفسار بنجاح.',
            'lead' => new LeadResource($lead->load(['property', 'assignedSales'])),
        ], 201);
    }

    public function storeSoldFeedback(StoreSoldLeadFeedbackRequest $request, Property $property)
    {
        $soldLead = $property->leads()
            ->where('status', Lead::STATUS_SOLD)
            ->latest('id')
            ->first();

        if (! $soldLead) {
            return response()->json([
                'message' => 'لا توجد صفقة بيع مكتملة لهذا العقار حتى الآن.',
            ], 422);
        }

        $validated = $request->validated();

        if (! $this->matchesSoldLead($soldLead, $validated['client_name'], $validated['client_phone'])) {
            return response()->json([
                'message' => 'فقط المشتري المرتبط بالصفقة المكتملة يمكنه إرسال هذا التقييم.',
            ], 403);
        }

        if ($soldLead->client_rated_at) {
            return response()->json([
                'message' => 'تم تقييم التواصل الخاص بهذه الصفقة من قبل.',
            ], 409);
        }

        $soldLead->update([
            'client_rating' => $validated['rating'],
            'client_feedback' => $validated['feedback'] ?? null,
            'client_rated_at' => now(),
        ]);

        SalesWorkspaceController::flushDashboardCache();

        return response()->json([
            'message' => 'شكرًا لك، تم حفظ تقييمك بنجاح.',
            'lead' => new LeadResource($soldLead->load(['property', 'assignedSales'])),
        ], 201);
    }

    protected function matchesSoldLead(Lead $lead, string $clientName, string $clientPhone): bool
    {
        return $this->normalizeName($lead->client_name) === $this->normalizeName($clientName)
            && $this->normalizePhone($lead->client_phone) === $this->normalizePhone($clientPhone);
    }

    protected function normalizeName(string $value): string
    {
        return mb_strtolower(trim(preg_replace('/\s+/', ' ', $value) ?? $value));
    }

    protected function normalizePhone(string $value): string
    {
        return preg_replace('/\D+/', '', $value) ?? $value;
    }

    protected function resolveClientUser(Request $request, string $phone): ?User
    {
        $tokenUser = ClientAccountToken::resolveUser($request->bearerToken());

        if ($tokenUser instanceof User) {
            return $tokenUser;
        }

        $exactMatch = User::query()
            ->where('role', 'client')
            ->where('is_active', true)
            ->where('phone', $phone)
            ->first();

        if ($exactMatch instanceof User) {
            return $exactMatch;
        }

        $normalizedPhone = $this->normalizePhone($phone);

        if ($normalizedPhone === '') {
            return null;
        }

        return User::query()
            ->where('role', 'client')
            ->where('is_active', true)
            ->whereNotNull('phone')
            ->get()
            ->first(fn (User $user): bool => $this->normalizePhone($user->phone ?? '') === $normalizedPhone);
    }
}
