<?php

use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\ClientAccountController;
use App\Http\Controllers\Api\LeadController;
use App\Http\Controllers\Api\PropertyController;
use App\Http\Controllers\Api\SalesWorkspaceAuthController;
use App\Http\Controllers\Api\SalesWorkspaceController;
use Illuminate\Support\Facades\Route;

Route::get('/properties', [PropertyController::class, 'index']);
Route::get('/properties/{id}', [PropertyController::class, 'show']);
Route::delete('/properties/{id}', [PropertyController::class, 'destroy']);
Route::post('/leads', [LeadController::class, 'store']);
Route::post('/properties/{property}/sold-feedback', [LeadController::class, 'storeSoldFeedback']);

Route::post('/client-auth/register', [ClientAccountController::class, 'register']);
Route::post('/client-auth/login', [ClientAccountController::class, 'login']);
Route::get('/client-auth/profile', [ClientAccountController::class, 'profile']);

Route::post('/sales-auth/login', [SalesWorkspaceAuthController::class, 'login']);
Route::get('/sales-dashboard', [SalesWorkspaceController::class, 'dashboard']);
Route::get('/sales-properties-list', [SalesWorkspaceController::class, 'propertiesList']);
Route::get('/sales-activity-feed', [SalesWorkspaceController::class, 'activityFeed']);
Route::get('/sales-monthly-summary', [SalesWorkspaceController::class, 'monthlySummary']);
Route::post('/sales-properties', [SalesWorkspaceController::class, 'storeProperty']);
Route::post('/sales-property-images', [SalesWorkspaceController::class, 'uploadPropertyImages']);
Route::patch('/sales-deals/{lead}', [SalesWorkspaceController::class, 'updateDeal']);
Route::post('/sales-activity', [SalesWorkspaceController::class, 'trackActivity']);
Route::get('/admin-users', [AdminUserController::class, 'index']);
Route::post('/admin-users', [AdminUserController::class, 'store']);
Route::patch('/admin-users/{user}', [AdminUserController::class, 'update']);
