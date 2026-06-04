<?php

namespace App\Http\Controllers;

use App\Models\StoreData;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ApiController extends Controller
{
    public function __construct()
    {
        $this->middleware('auth');
    }

    /**
     * GET /api/state
     * Returns the full store state for the logged-in user.
     */
    public function getState(): JsonResponse
    {
        $store = StoreData::firstOrCreate(
            ['user_id' => Auth::id()],
            ['data' => json_encode($this->emptyState())]
        );

        return response()->json($store->state);
    }

    /**
     * POST /api/state
     * Saves the full store state for the logged-in user.
     */
    public function saveState(Request $request): JsonResponse
    {
        $data = $request->json()->all();

        // Sanitise: only allow known keys
        $allowed = ['products', 'customers', 'orders', 'batches', 'promotions'];
        $sanitised = array_intersect_key($data, array_flip($allowed));

        // Merge with existing state so partial saves don't wipe everything
        $store = StoreData::firstOrCreate(
            ['user_id' => Auth::id()],
            ['data' => json_encode($this->emptyState())]
        );
        $current = $store->state;
        $merged  = array_merge($current, $sanitised);

        $store->data = json_encode($merged);
        $store->save();

        return response()->json(['ok' => true]);
    }

    // ─── Individual resource endpoints ───────────────────────────────────────

    /** GET /api/products */
    public function getProducts(): JsonResponse
    {
        $state = $this->getUserState();
        return response()->json($state['products'] ?? []);
    }

    /** POST /api/products */
    public function createProduct(Request $request): JsonResponse
    {
        $item = $request->json()->all();
        $this->appendToCollection('products', $item);
        return response()->json(['ok' => true, 'item' => $item], 201);
    }

    /** PUT /api/products/{id} */
    public function updateProduct(Request $request, string $id): JsonResponse
    {
        $updates = $request->json()->all();
        $this->updateInCollection('products', $id, $updates);
        return response()->json(['ok' => true]);
    }

    /** DELETE /api/products/{id} */
    public function deleteProduct(string $id): JsonResponse
    {
        $this->deleteFromCollection('products', $id);
        return response()->json(['ok' => true]);
    }

    /** GET /api/customers */
    public function getCustomers(): JsonResponse
    {
        $state = $this->getUserState();
        return response()->json($state['customers'] ?? []);
    }

    /** POST /api/customers */
    public function createCustomer(Request $request): JsonResponse
    {
        $item = $request->json()->all();
        $this->appendToCollection('customers', $item);
        return response()->json(['ok' => true, 'item' => $item], 201);
    }

    /** PUT /api/customers/{id} */
    public function updateCustomer(Request $request, string $id): JsonResponse
    {
        $updates = $request->json()->all();
        $this->updateInCollection('customers', $id, $updates);
        return response()->json(['ok' => true]);
    }

    /** DELETE /api/customers/{id} */
    public function deleteCustomer(string $id): JsonResponse
    {
        $this->deleteFromCollection('customers', $id);
        return response()->json(['ok' => true]);
    }

    /** GET /api/orders */
    public function getOrders(): JsonResponse
    {
        $state = $this->getUserState();
        return response()->json($state['orders'] ?? []);
    }

    /** POST /api/orders */
    public function createOrder(Request $request): JsonResponse
    {
        $item = $request->json()->all();
        $this->appendToCollection('orders', $item);
        return response()->json(['ok' => true, 'item' => $item], 201);
    }

    /** PUT /api/orders/{id} */
    public function updateOrder(Request $request, string $id): JsonResponse
    {
        $updates = $request->json()->all();
        $this->updateInCollection('orders', $id, $updates);
        return response()->json(['ok' => true]);
    }

    /** DELETE /api/orders/{id} */
    public function deleteOrder(string $id): JsonResponse
    {
        $this->deleteFromCollection('orders', $id);
        return response()->json(['ok' => true]);
    }

    /** GET /api/batches */
    public function getBatches(): JsonResponse
    {
        $state = $this->getUserState();
        return response()->json($state['batches'] ?? []);
    }

    /** POST /api/batches */
    public function createBatch(Request $request): JsonResponse
    {
        $item = $request->json()->all();
        $this->appendToCollection('batches', $item);
        return response()->json(['ok' => true, 'item' => $item], 201);
    }

    /** PUT /api/batches/{id} */
    public function updateBatch(Request $request, string $id): JsonResponse
    {
        $updates = $request->json()->all();
        $this->updateInCollection('batches', $id, $updates);
        return response()->json(['ok' => true]);
    }

    /** DELETE /api/batches/{id} */
    public function deleteBatch(string $id): JsonResponse
    {
        $this->deleteFromCollection('batches', $id);
        return response()->json(['ok' => true]);
    }

    /** GET /api/promotions */
    public function getPromotions(): JsonResponse
    {
        $state = $this->getUserState();
        return response()->json($state['promotions'] ?? []);
    }

    /** POST /api/promotions */
    public function createPromotion(Request $request): JsonResponse
    {
        $item = $request->json()->all();
        $this->appendToCollection('promotions', $item);
        return response()->json(['ok' => true, 'item' => $item], 201);
    }

    /** PUT /api/promotions/{id} */
    public function updatePromotion(Request $request, string $id): JsonResponse
    {
        $updates = $request->json()->all();
        $this->updateInCollection('promotions', $id, $updates);
        return response()->json(['ok' => true]);
    }

    /** DELETE /api/promotions/{id} */
    public function deletePromotion(string $id): JsonResponse
    {
        $this->deleteFromCollection('promotions', $id);
        return response()->json(['ok' => true]);
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private function emptyState(): array
    {
        return [
            'products'   => [],
            'customers'  => [],
            'orders'     => [],
            'batches'    => [],
            'promotions' => [],
        ];
    }

    private function getUserState(): array
    {
        $store = StoreData::firstOrCreate(
            ['user_id' => Auth::id()],
            ['data' => json_encode($this->emptyState())]
        );
        return $store->state;
    }

    private function saveUserState(array $state): void
    {
        StoreData::updateOrCreate(
            ['user_id' => Auth::id()],
            ['data' => json_encode($state)]
        );
    }

    private function appendToCollection(string $key, array $item): void
    {
        $state = $this->getUserState();
        $state[$key][] = $item;
        $this->saveUserState($state);
    }

    private function updateInCollection(string $key, string $id, array $updates): void
    {
        $state = $this->getUserState();
        $state[$key] = array_map(function ($item) use ($id, $updates) {
            return ($item['id'] ?? '') === $id ? array_merge($item, $updates) : $item;
        }, $state[$key] ?? []);
        $this->saveUserState($state);
    }

    private function deleteFromCollection(string $key, string $id): void
    {
        $state = $this->getUserState();
        $state[$key] = array_values(array_filter(
            $state[$key] ?? [],
            fn($item) => ($item['id'] ?? '') !== $id
        ));
        $this->saveUserState($state);
    }
}
