<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreLeadRequest;
use App\Http\Resources\LeadResource;
use App\Models\Lead;
use App\Models\Property;
use App\Notifications\NewLeadAssignedNotification;
use Illuminate\Support\Facades\Log;
use Throwable;

class LeadController extends Controller
{
    public function store(StoreLeadRequest $request)
    {
        $validated = $request->validated();

        $property = Property::with('sales')->findOrFail($validated['property_id']);

        $lead = Lead::create([
            'client_name' => $validated['client_name'],
            'client_phone' => $validated['client_phone'],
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
            'message' => 'Massive W! Lead captured successfully.',
            'lead' => new LeadResource($lead->load(['property', 'assignedSales'])),
        ], 201);
    }
}
