<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\Property;
use App\Models\User;
use App\Notifications\NewLeadAssignedNotification;
use App\Notifications\PropertySoldNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class LeadGovernanceTest extends TestCase
{
    use RefreshDatabase;

    public function test_sales_and_admin_policies_match_expected_access(): void
    {
        $admin = $this->makeAdminUser();
        $ownerSales = $this->makeSalesUser('owner@example.com');
        $otherSales = $this->makeSalesUser('other@example.com');
        $property = $this->makeProperty($ownerSales);
        $lead = $this->makeLead($property, $ownerSales);

        $this->assertTrue(Gate::forUser($admin)->allows('view', $lead));
        $this->assertTrue(Gate::forUser($admin)->allows('update', $property));

        $this->assertTrue(Gate::forUser($ownerSales)->allows('view', $lead));
        $this->assertTrue(Gate::forUser($ownerSales)->allows('update', $lead));
        $this->assertTrue(Gate::forUser($ownerSales)->allows('view', $property));

        $this->assertFalse(Gate::forUser($otherSales)->allows('view', $lead));
        $this->assertFalse(Gate::forUser($otherSales)->allows('update', $lead));
        $this->assertFalse(Gate::forUser($otherSales)->allows('view', $property));
        $this->assertFalse(Gate::forUser($otherSales)->allows('create', $property));
    }

    public function test_notifications_are_sent_for_new_leads_and_sold_deals(): void
    {
        Notification::fake();

        $admin = $this->makeAdminUser();
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);

        $this->postJson('/api/leads', [
            'client_name' => 'Youssef Adel',
            'client_phone' => '01001112223',
            'property_id' => $property->id,
        ])->assertCreated();

        Notification::assertSentTo($sales, NewLeadAssignedNotification::class);

        $lead = Lead::query()->firstOrFail();
        $lead->update(['status' => Lead::STATUS_IN_PROGRESS]);
        $lead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 1200000,
            'commission_rate' => 2,
        ]);

        Notification::assertSentTo($admin, PropertySoldNotification::class);
    }

    public function test_audit_entries_are_recorded_for_creation_and_status_changes(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);

        $lead = $this->makeLead($property, $sales);

        $this->assertDatabaseHas('lead_audits', [
            'lead_id' => $lead->id,
            'event' => 'created',
            'to_status' => Lead::STATUS_NEW,
        ]);

        $lead->update(['status' => Lead::STATUS_IN_PROGRESS]);
        $lead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 1500000,
            'commission_rate' => 2.5,
        ]);

        $this->assertDatabaseHas('lead_audits', [
            'lead_id' => $lead->id,
            'event' => 'status_changed',
            'from_status' => Lead::STATUS_NEW,
            'to_status' => Lead::STATUS_IN_PROGRESS,
        ]);

        $this->assertDatabaseHas('lead_audits', [
            'lead_id' => $lead->id,
            'event' => 'status_changed',
            'from_status' => Lead::STATUS_IN_PROGRESS,
            'to_status' => Lead::STATUS_SOLD,
        ]);
    }

    public function test_financial_values_are_recalculated_when_deal_data_changes(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);
        $lead = $this->makeLead($property, $sales);

        $lead->update(['status' => Lead::STATUS_IN_PROGRESS]);
        $lead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 2000000,
            'commission_rate' => 1.5,
        ]);

        $lead->update([
            'sale_amount' => 1800000,
            'commission_rate' => 2,
        ]);

        $lead->refresh();

        $this->assertSame('36000.00', $lead->commission_value);
    }

    protected function makeAdminUser(): User
    {
        return User::factory()->create([
            'role' => 'admin',
            'phone' => '+201000000000',
            'is_active' => true,
        ]);
    }

    protected function makeSalesUser(string $email = 'sales@example.com'): User
    {
        return User::factory()->create([
            'email' => $email,
            'role' => 'sales',
            'phone' => '+201111111111',
            'is_active' => true,
        ]);
    }

    protected function makeProperty(User $sales): Property
    {
        return Property::create([
            'title' => 'Governance Property',
            'price' => 1800000,
            'location' => 'New Cairo',
            'area' => '180 sqm',
            'bedrooms' => 3,
            'bathrooms' => 2,
            'garage' => 1,
            'description' => 'Governance test property',
            'status' => Property::STATUS_AVAILABLE,
            'sales_id' => $sales->id,
        ]);
    }

    protected function makeLead(Property $property, User $sales): Lead
    {
        return Lead::create([
            'client_name' => 'Mina Nabil',
            'client_phone' => '01000000000',
            'property_id' => $property->id,
            'assigned_to' => $sales->id,
            'status' => Lead::STATUS_NEW,
        ]);
    }
}
