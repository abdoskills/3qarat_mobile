<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\Property;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class LeadLifecycleTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_new_api_lead_is_assigned_to_the_property_sales_user(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);

        $response = $this->postJson('/api/leads', [
            'client_name' => 'Ahmed Ali',
            'client_phone' => '01001234567',
            'client_note' => 'Interested in a viewing.',
            'property_id' => $property->id,
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('lead.status', Lead::STATUS_NEW)
            ->assertJsonPath('lead.assigned_to', $sales->id)
            ->assertJsonPath('lead.property_id', $property->id);

        $this->assertDatabaseHas('leads', [
            'client_name' => 'Ahmed Ali',
            'property_id' => $property->id,
            'assigned_to' => $sales->id,
            'status' => Lead::STATUS_NEW,
        ]);
    }

    public function test_a_lead_can_move_from_new_to_in_progress_to_sold_and_updates_the_property(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);
        $lead = $this->makeLead($property, $sales, Lead::STATUS_NEW);

        $lead->update(['status' => Lead::STATUS_IN_PROGRESS]);
        $lead->refresh();

        $this->assertSame(Lead::STATUS_IN_PROGRESS, $lead->status);
        $this->assertNotNull($lead->contacted_at);

        $lead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 1000000,
            'commission_rate' => 2.5,
        ]);

        $lead->refresh();
        $property->refresh();

        $this->assertSame(Lead::STATUS_SOLD, $lead->status);
        $this->assertSame(Property::STATUS_SOLD_OUT, $property->status);
        $this->assertSame('25000.00', $lead->commission_value);
        $this->assertNotNull($lead->closed_at);
    }

    public function test_a_new_lead_cannot_skip_directly_to_sold(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);
        $lead = $this->makeLead($property, $sales, Lead::STATUS_NEW);

        $this->expectException(ValidationException::class);
        $this->expectExceptionMessage('cannot move');

        $lead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 1000000,
            'commission_rate' => 2.5,
        ]);
    }

    public function test_a_property_cannot_have_more_than_one_sold_lead(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);
        $firstLead = $this->makeLead($property, $sales, Lead::STATUS_IN_PROGRESS);
        $secondLead = $this->makeLead($property, $sales, Lead::STATUS_IN_PROGRESS, 'Omar Hassan');

        $firstLead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 900000,
            'commission_rate' => 3,
        ]);

        $this->expectException(ValidationException::class);
        $this->expectExceptionMessage('cannot be sold twice');

        $secondLead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 950000,
            'commission_rate' => 3,
        ]);
    }

    public function test_a_lost_lead_can_be_reopened_to_in_progress(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);
        $lead = $this->makeLead($property, $sales, Lead::STATUS_NEW);

        $lead->update(['status' => Lead::STATUS_LOST]);
        $lead->refresh();

        $this->assertSame(Lead::STATUS_LOST, $lead->status);
        $this->assertNotNull($lead->closed_at);

        $lead->update(['status' => Lead::STATUS_IN_PROGRESS]);
        $lead->refresh();

        $this->assertSame(Lead::STATUS_IN_PROGRESS, $lead->status);
        $this->assertNull($lead->closed_at);
    }

    protected function makeSalesUser(): User
    {
        return User::factory()->create([
            'role' => 'sales',
            'phone' => '+201111111111',
            'is_active' => true,
        ]);
    }

    protected function makeProperty(User $sales): Property
    {
        return Property::create([
            'title' => 'Test Property',
            'price' => 1500000,
            'location' => 'New Cairo',
            'area' => '150 sqm',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'garage' => 1,
            'description' => 'Test description',
            'status' => Property::STATUS_AVAILABLE,
            'sales_id' => $sales->id,
        ]);
    }

    protected function makeLead(Property $property, User $sales, string $status, string $clientName = 'Mahmoud Ahmed'): Lead
    {
        $lead = Lead::create([
            'client_name' => $clientName,
            'client_phone' => '01000000000',
            'property_id' => $property->id,
            'assigned_to' => $sales->id,
            'status' => Lead::STATUS_NEW,
        ]);

        if ($status !== Lead::STATUS_NEW) {
            $lead->update(['status' => $status]);
            $lead->refresh();
        }

        return $lead;
    }
}
