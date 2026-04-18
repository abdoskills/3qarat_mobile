<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\PropertyController;

// The Property Routes (For Next.js to fetch data)
Route::get('/properties', [PropertyController::class, 'index']);
Route::get('/properties/{id}', [PropertyController::class, 'show']);

// The Lead Route (For the "استفسر" form)
Route::post('/leads', [LeadController::class, 'store']);
