<?php

namespace App\Http\Requests;

use App\Models\PropertyActivity;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TrackPropertyActivityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'property_id' => ['required', 'integer', 'exists:properties,id'],
            'event_type' => [
                'required',
                'string',
                Rule::in([
                    PropertyActivity::EVENT_PROPERTY_VIEWED,
                    PropertyActivity::EVENT_INQUIRY_OPENED,
                    PropertyActivity::EVENT_INQUIRY_SUBMITTED,
                    PropertyActivity::EVENT_PROPERTY_LINK_VISITED,
                ]),
            ],
            'visitor_name' => ['nullable', 'string', 'max:255'],
            'visitor_phone' => ['nullable', 'string', 'max:30'],
            'meta' => ['nullable', 'array'],
        ];
    }
}
