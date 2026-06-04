<?php

use App\Http\Controllers\ApiController;
use Illuminate\Support\Facades\Route;

// All API routes require web session auth (same cookie-based auth as web routes).
// We attach the 'auth' middleware here via the web guard.
Route::middleware(['web', 'auth'])->group(function () {

    // ─── Full state sync ─────────────────────────────────────────────────────
    Route::get('/state',  [ApiController::class, 'getState']);
    Route::post('/state', [ApiController::class, 'saveState']);

    // ─── Products ────────────────────────────────────────────────────────────
    Route::get('/products',          [ApiController::class, 'getProducts']);
    Route::post('/products',         [ApiController::class, 'createProduct']);
    Route::put('/products/{id}',     [ApiController::class, 'updateProduct']);
    Route::delete('/products/{id}',  [ApiController::class, 'deleteProduct']);

    // ─── Customers ───────────────────────────────────────────────────────────
    Route::get('/customers',         [ApiController::class, 'getCustomers']);
    Route::post('/customers',        [ApiController::class, 'createCustomer']);
    Route::put('/customers/{id}',    [ApiController::class, 'updateCustomer']);
    Route::delete('/customers/{id}', [ApiController::class, 'deleteCustomer']);

    // ─── Orders ──────────────────────────────────────────────────────────────
    Route::get('/orders',            [ApiController::class, 'getOrders']);
    Route::post('/orders',           [ApiController::class, 'createOrder']);
    Route::put('/orders/{id}',       [ApiController::class, 'updateOrder']);
    Route::delete('/orders/{id}',    [ApiController::class, 'deleteOrder']);

    // ─── Batches / Inventory ─────────────────────────────────────────────────
    Route::get('/batches',           [ApiController::class, 'getBatches']);
    Route::post('/batches',          [ApiController::class, 'createBatch']);
    Route::put('/batches/{id}',      [ApiController::class, 'updateBatch']);
    Route::delete('/batches/{id}',   [ApiController::class, 'deleteBatch']);

    // ─── Promotions ──────────────────────────────────────────────────────────
    Route::get('/promotions',        [ApiController::class, 'getPromotions']);
    Route::post('/promotions',       [ApiController::class, 'createPromotion']);
    Route::put('/promotions/{id}',   [ApiController::class, 'updatePromotion']);
    Route::delete('/promotions/{id}',[ApiController::class, 'deletePromotion']);
});
