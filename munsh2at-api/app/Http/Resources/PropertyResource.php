<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PropertyResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $imageUrls = $this->images->pluck('image_path')->values()->all();
        $soldLead = $this->relationLoaded('soldLead') ? $this->soldLead : null;

        return [
            'id' => $this->id,
            'title' => $this->title,
            'price' => (float) $this->price,
            'location' => $this->location,
            'area' => $this->area,
            'bedrooms' => $this->bedrooms,
            'bathrooms' => $this->bathrooms,
            'garage' => $this->garage,
            'description' => $this->description,
            'status' => $this->status,
            'cover_image' => $imageUrls[0] ?? null,
            'image_urls' => $imageUrls,
            'sales_contact' => $this->sales ? [
                'id' => $this->sales->id,
                'name' => $this->sales->name,
                'phone' => $this->sales->phone,
                'email' => $this->sales->email,
            ] : null,
            'sold_feedback' => $soldLead ? [
                'buyer_name' => $soldLead->client_name,
                'rating' => $soldLead->client_rating,
                'comment' => $soldLead->client_feedback,
                'rated_at' => $soldLead->client_rated_at?->toISOString(),
            ] : null,
        ];
    }
}
