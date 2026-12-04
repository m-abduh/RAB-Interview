<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RabItemRequest;
use App\Models\RabCategory;
use App\Models\RabItem;
use Illuminate\Http\JsonResponse;

class RabItemController extends Controller
{
    public function getItems(RabCategory $category): JsonResponse
    {
        $this->authorizeCategory($category);
        $items = $category->items()->latest()->get()->map(fn ($item) => $this->withSubtotal($item));

        return response()->json(['data' => $items]);
    }

    public function createItem(RabItemRequest $request, RabCategory $category): JsonResponse
    {
        $this->authorizeCategory($category);
        $item = $category->items()->create($request->validated());

        return response()->json(['message' => 'Item created.', 'data' => $this->withSubtotal($item)], 201);
    }

    public function getItem(RabItem $item): JsonResponse
    {
        $this->authorizeItem($item);

        return response()->json(['data' => $this->withSubtotal($item)]);
    }

    public function updateItem(RabItemRequest $request, RabItem $item): JsonResponse
    {
        $this->authorizeItem($item);
        $item->update($request->validated());

        return response()->json(['message' => 'Item updated.', 'data' => $this->withSubtotal($item->fresh())]);
    }

    public function deleteItem(RabItem $item): JsonResponse
    {
        $this->authorizeItem($item);
        $item->delete();

        return response()->json(['message' => 'Item deleted.']);
    }

    private function authorizeCategory(RabCategory $category): void
    {
        $category->loadMissing('rab.project:id,user_id');
        abort_unless($category->rab->project->user_id === auth('api')->id(), 403, 'Forbidden.');
    }

    private function authorizeItem(RabItem $item): void
    {
        $item->loadMissing('category.rab.project:id,user_id');
        abort_unless($item->category->rab->project->user_id === auth('api')->id(), 403, 'Forbidden.');
    }

    /**
     * @return array<string, mixed>
     */
    private function withSubtotal(RabItem $item): array
    {
        return array_merge($item->toArray(), [
            'subtotal' => (float) $item->volume * (float) $item->unit_price,
        ]);
    }
}
