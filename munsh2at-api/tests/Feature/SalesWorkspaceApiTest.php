<?php

namespace Tests\Feature;

use App\Models\Lead;
use App\Models\Property;
use App\Models\PropertyActivity;
use App\Models\User;
use App\Support\SalesWorkspaceToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SalesWorkspaceApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_sales_login_returns_a_workspace_token_for_staff(): void
    {
        $sales = User::factory()->create([
            'email' => 'sales@example.com',
            'password' => 'password',
            'role' => 'sales',
            'is_active' => true,
        ]);

        $response = $this->postJson('/api/sales-auth/login', [
            'email' => $sales->email,
            'password' => 'password',
        ]);

        $response
            ->assertOk()
            ->assertJsonPath('user.id', $sales->id)
            ->assertJsonPath('user.role', 'sales');

        $this->assertIsString($response->json('token'));
        $this->assertNotNull(SalesWorkspaceToken::resolveUser($response->json('token')));
    }

    public function test_sales_dashboard_route_returns_workspace_data(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);
        $lead = $this->makeLead($property, $sales, Lead::STATUS_NEW);

        PropertyActivity::create([
            'property_id' => $property->id,
            'event_type' => PropertyActivity::EVENT_PROPERTY_VIEWED,
            'visitor_name' => 'Guest',
            'meta' => ['source' => 'test'],
        ]);

        $response = $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($sales))
            ->getJson('/api/sales-dashboard');

        $response
            ->assertOk()
            ->assertJsonPath('summary.new_leads', 1)
            ->assertJsonPath('grouped_deals.new.0.id', $lead->id)
            ->assertJsonPath('properties.0.id', $property->id)
            ->assertJsonPath('property_activity.0.event_type', PropertyActivity::EVENT_PROPERTY_VIEWED);
    }

    public function test_sales_deal_route_marks_a_deal_sold_and_calculates_commission_automatically(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);
        $lead = $this->makeLead($property, $sales, Lead::STATUS_NEW);

        $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($sales))
            ->patchJson("/api/sales-deals/{$lead->id}", [
                'status' => Lead::STATUS_IN_PROGRESS,
            ])
            ->assertOk();

        $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($sales))
            ->patchJson("/api/sales-deals/{$lead->id}", [
                'status' => Lead::STATUS_SOLD,
                'sale_amount' => 7800000,
                'commission_rate' => 3,
            ])
            ->assertOk()
            ->assertJsonStructure(['message']);

        $lead->refresh();
        $property->refresh();

        $this->assertSame(Lead::STATUS_SOLD, $lead->status);
        $this->assertSame('234000.00', $lead->commission_value);
        $this->assertNotNull($lead->closed_at);
        $this->assertSame(Property::STATUS_SOLD_OUT, $property->status);
    }

    public function test_sales_property_route_creates_a_new_apartment(): void
    {
        $sales = $this->makeSalesUser();

        $response = $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($sales))
            ->postJson('/api/sales-properties', [
                'title' => '3qar Tower Apartment',
                'price' => 2500000,
                'location' => 'New Cairo',
                'area' => '180 sqm',
                'bedrooms' => 3,
                'bathrooms' => 2,
                'garage' => 1,
                'description' => 'Created from sales workspace.',
                'broker_name' => 'Ahmed Samir',
                'image_urls' => ['https://example.com/apartment.jpg'],
            ]);

        $response
            ->assertCreated()
            ->assertJsonStructure(['message'])
            ->assertJsonPath('property.title', '3qar Tower Apartment');

        $this->assertDatabaseHas('properties', [
            'title' => '3qar Tower Apartment',
            'price' => 2500000,
            'status' => Property::STATUS_AVAILABLE,
        ]);
        $this->assertDatabaseHas('brokers', [
            'name' => 'Ahmed Samir',
        ]);
        $this->assertDatabaseHas('properties', [
            'title' => '3qar Tower Apartment',
            'broker_id' => \App\Models\Broker::query()->where('name', 'Ahmed Samir')->value('id'),
        ]);
    }

    public function test_sales_property_images_route_uploads_images(): void
    {
        Storage::fake('public');

        $sales = $this->makeSalesUser();

        $response = $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($sales))
            ->post('/api/sales-property-images', [
                'images' => [
                    $this->makePngUpload('living-room.png'),
                    $this->makePngUpload('bedroom.png'),
                ],
            ]);

        $response
            ->assertCreated()
            ->assertJsonCount(2, 'image_urls');

        foreach ($response->json('image_urls') as $url) {
            $path = str_replace('/storage/', '', parse_url($url, PHP_URL_PATH) ?? '');
            Storage::disk('public')->assertExists($path);
        }
    }

    public function test_buyer_can_rate_communication_for_a_sold_property(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);
        $lead = $this->makeLead($property, $sales, Lead::STATUS_NEW);

        $lead->update([
            'status' => Lead::STATUS_IN_PROGRESS,
        ]);

        $lead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 1500000,
            'commission_rate' => 2.5,
        ]);

        $response = $this->postJson("/api/properties/{$property->id}/sold-feedback", [
            'client_name' => $lead->client_name,
            'client_phone' => $lead->client_phone,
            'rating' => 5,
            'feedback' => 'Very smooth and professional communication.',
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('lead.client_rating', 5)
            ->assertJsonPath('lead.client_feedback', 'Very smooth and professional communication.');

        $lead->refresh();

        $this->assertSame(5, $lead->client_rating);
        $this->assertSame('Very smooth and professional communication.', $lead->client_feedback);
        $this->assertNotNull($lead->client_rated_at);
    }

    public function test_only_the_actual_buyer_can_rate_a_sold_property(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);
        $lead = $this->makeLead($property, $sales, Lead::STATUS_NEW);

        $lead->update([
            'status' => Lead::STATUS_IN_PROGRESS,
        ]);

        $lead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 1500000,
            'commission_rate' => 2.5,
        ]);

        $this->postJson("/api/properties/{$property->id}/sold-feedback", [
            'client_name' => 'Someone Else',
            'client_phone' => '01099999999',
            'rating' => 2,
            'feedback' => 'Trying to rate a sale that is not mine.',
        ])
            ->assertForbidden()
            ->assertJsonPath('message', 'فقط المشتري المرتبط بالصفقة المكتملة يمكنه إرسال هذا التقييم.');

        $lead->refresh();

        $this->assertNull($lead->client_rating);
        $this->assertNull($lead->client_feedback);
        $this->assertNull($lead->client_rated_at);
    }

    public function test_property_details_include_saved_buyer_feedback_for_sold_property(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);
        $lead = $this->makeLead($property, $sales, Lead::STATUS_NEW);

        $lead->update([
            'status' => Lead::STATUS_IN_PROGRESS,
        ]);

        $lead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 1500000,
            'commission_rate' => 2.5,
            'client_rating' => 4,
            'client_feedback' => 'Communication was clear and respectful.',
            'client_rated_at' => now(),
        ]);

        $this->getJson("/api/properties/{$property->id}")
            ->assertOk()
            ->assertJsonPath('sold_feedback.buyer_name', $lead->client_name)
            ->assertJsonPath('sold_feedback.rating', 4)
            ->assertJsonPath('sold_feedback.comment', 'Communication was clear and respectful.');
    }

    public function test_sales_activity_route_tracks_property_events(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);

        $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($sales))
            ->postJson('/api/sales-activity', [
                'property_id' => $property->id,
                'event_type' => PropertyActivity::EVENT_INQUIRY_SUBMITTED,
                'visitor_name' => 'Ahmed',
                'visitor_phone' => '01001234567',
                'meta' => ['source' => 'lead-form'],
            ])
            ->assertCreated()
            ->assertJsonPath('message', 'Activity tracked.');

        $this->assertDatabaseHas('property_activities', [
            'property_id' => $property->id,
            'event_type' => PropertyActivity::EVENT_INQUIRY_SUBMITTED,
            'visitor_name' => 'Ahmed',
            'visitor_phone' => '01001234567',
        ]);
    }

    public function test_sales_monthly_summary_route_returns_report_sections(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);
        $lead = $this->makeLead($property, $sales, Lead::STATUS_NEW);

        $lead->update(['status' => Lead::STATUS_IN_PROGRESS]);
        $lead->update([
            'status' => Lead::STATUS_SOLD,
            'sale_amount' => 1200000,
            'commission_rate' => 2.5,
        ]);

        PropertyActivity::create([
            'property_id' => $property->id,
            'event_type' => PropertyActivity::EVENT_PROPERTY_LINK_VISITED,
            'visitor_name' => 'Guest',
            'meta' => ['source' => 'property-card'],
        ]);

        $month = now()->format('Y-m');

        $response = $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($sales))
            ->getJson("/api/sales-monthly-summary?month={$month}");

        $response
            ->assertOk()
            ->assertJsonPath('period.month', $month)
            ->assertJsonPath('summary.sold_count', 1)
            ->assertJsonPath('summary.sold_value', 1200000)
            ->assertJsonPath('activity_breakdown.property_link_visited', 1);

        $this->assertNotEmpty($response->json('highlights'));
        $this->assertNotEmpty($response->json('closings'));
    }

    public function test_creating_a_lead_flushes_dashboard_cache_and_puts_newest_inquiry_first(): void
    {
        $sales = $this->makeSalesUser();
        $property = $this->makeProperty($sales);

        Carbon::setTestNow(now()->subMinutes(5));
        $olderLead = Lead::create([
            'client_name' => 'Mahmoud Ahmed',
            'client_phone' => '01000000000',
            'property_id' => $property->id,
            'assigned_to' => $sales->id,
            'status' => Lead::STATUS_NEW,
        ]);

        $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($sales))
            ->getJson('/api/sales-dashboard')
            ->assertOk()
            ->assertJsonPath('inquiries.0.id', $olderLead->id);

        Carbon::setTestNow(now()->addMinutes(5));

        $response = $this->postJson('/api/leads', [
            'client_name' => 'Real Submitted Lead',
            'client_phone' => '01009998877',
            'client_note' => 'Fresh inquiry',
            'property_id' => $property->id,
        ]);

        $response
            ->assertCreated()
            ->assertJsonPath('lead.client_name', 'Real Submitted Lead')
            ->assertJsonPath('lead.client_phone', '01009998877');

        $this
            ->withHeader('Authorization', 'Bearer '.$this->issueTokenFor($sales))
            ->getJson('/api/sales-dashboard')
            ->assertOk()
            ->assertJsonPath('inquiries.0.client_name', 'Real Submitted Lead')
            ->assertJsonPath('inquiries.0.client_phone', '01009998877');

        Carbon::setTestNow();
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
            'title' => 'Workspace Property',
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

    protected function makeLead(Property $property, User $sales, string $status): Lead
    {
        $lead = Lead::create([
            'client_name' => 'Mahmoud Ahmed',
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

    protected function issueTokenFor(User $user): string
    {
        return SalesWorkspaceToken::issue($user);
    }

    protected function makePngUpload(string $name): UploadedFile
    {
        $path = tempnam(sys_get_temp_dir(), 'sales-image-');

        file_put_contents(
            $path,
            base64_decode(
                'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jx6kAAAAASUVORK5CYII=',
                true
            )
        );

        return new UploadedFile(
            $path,
            $name,
            'image/png',
            null,
            true
        );
    }
}
