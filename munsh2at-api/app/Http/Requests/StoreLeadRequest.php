<?php

namespace App\Http\Requests;

use App\Models\Property;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class StoreLeadRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'client_name' => ['required', 'string', 'max:255'],
            'client_phone' => ['required', 'string', 'max:20'],
            'client_note' => ['nullable', 'string', 'max:1000'],
            'property_id' => ['required', 'integer', 'exists:properties,id'],
        ];
    }

    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $propertyId = $this->integer('property_id');

                if (! $propertyId) {
                    return;
                }

                $property = Property::find($propertyId);

                if ($property?->status === Property::STATUS_SOLD_OUT) {
                    $validator->errors()->add('property_id', 'This property is already sold out.');
                }
            },
        ];
    }
}
