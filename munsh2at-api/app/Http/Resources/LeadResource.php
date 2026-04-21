<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class LeadResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'client_name' => $this->client_name,
            'client_phone' => $this->client_phone,
            'client_note' => $this->client_note,
            'property_id' => $this->property_id,
            'property_title' => $this->property?->title,
            'assigned_to' => $this->assigned_to,
            'assigned_sales_name' => $this->assignedSales?->name,
            'assigned_sales_phone' => $this->assignedSales?->phone,
            'status' => $this->status,
            'client_rating' => $this->client_rating,
            'client_feedback' => $this->client_feedback,
            'client_rated_at' => $this->client_rated_at?->toISOString(),
            'contacted_at' => $this->contacted_at?->toISOString(),
            'closed_at' => $this->closed_at?->toISOString(),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
