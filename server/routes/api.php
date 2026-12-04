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
    Route::get('projects', [ProjectController::class, 'getProjects']);
    Route::post('projects', [ProjectController::class, 'createProject']);
    Route::get('projects/{project}', [ProjectController::class, 'getProject']);
    Route::put('projects/{project}', [ProjectController::class, 'updateProject']);
    Route::patch('projects/{project}', [ProjectController::class, 'updateProject']);
    Route::delete('projects/{project}', [ProjectController::class, 'deleteProject']);

    Route::get('projects/{project}/rabs', [RabController::class, 'getRabs']);
    Route::post('projects/{project}/rabs', [RabController::class, 'createRab']);
    Route::get('rabs/{rab}', [RabController::class, 'getRab']);
    Route::put('rabs/{rab}', [RabController::class, 'updateRab']);
    Route::patch('rabs/{rab}', [RabController::class, 'updateRab']);
    Route::delete('rabs/{rab}', [RabController::class, 'deleteRab']);

    Route::get('rabs/{rab}/categories', [RabCategoryController::class, 'getCategories']);
    Route::post('rabs/{rab}/categories', [RabCategoryController::class, 'createCategory']);
    Route::get('categories/{category}', [RabCategoryController::class, 'getCategory']);
    Route::put('categories/{category}', [RabCategoryController::class, 'updateCategory']);
    Route::patch('categories/{category}', [RabCategoryController::class, 'updateCategory']);
    Route::delete('categories/{category}', [RabCategoryController::class, 'deleteCategory']);

    Route::get('categories/{category}/items', [RabItemController::class, 'getItems']);
    Route::post('categories/{category}/items', [RabItemController::class, 'createItem']);
    Route::get('items/{item}', [RabItemController::class, 'getItem']);
    Route::put('items/{item}', [RabItemController::class, 'updateItem']);
    Route::patch('items/{item}', [RabItemController::class, 'updateItem']);
    Route::delete('items/{item}', [RabItemController::class, 'deleteItem']);
});
