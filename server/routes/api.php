<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\RabCategoryController;
use App\Http\Controllers\Api\RabController;
use App\Http\Controllers\Api\RabItemController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
        Route::post('refresh', [AuthController::class, 'refresh']);
    });
});

Route::middleware('auth:api')->group(function () {
    Route::apiResource('projects', ProjectController::class);

    Route::get('projects/{project}/rabs', [RabController::class, 'index']);
    Route::post('projects/{project}/rabs', [RabController::class, 'store']);
    Route::apiResource('rabs', RabController::class)->only(['show', 'update', 'destroy']);

    Route::get('rabs/{rab}/categories', [RabCategoryController::class, 'index']);
    Route::post('rabs/{rab}/categories', [RabCategoryController::class, 'store']);
    Route::apiResource('categories', RabCategoryController::class)->only(['show', 'update', 'destroy']);

    Route::get('categories/{category}/items', [RabItemController::class, 'index']);
    Route::post('categories/{category}/items', [RabItemController::class, 'store']);
    Route::apiResource('items', RabItemController::class)->only(['show', 'update', 'destroy']);
});
