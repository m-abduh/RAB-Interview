<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RabCategoryRequest;
use App\Models\Rab;
use App\Models\RabCategory;
use Illuminate\Http\JsonResponse;

class RabCategoryController extends Controller
{
    public function getCategories(Rab $rab): JsonResponse
    {
        $this->authorizeRab($rab);
        $categories = $rab->categories()->withCount('items')->orderBy('sort_order')->get();

        return response()->json(['data' => $categories]);
    }

    public function createCategory(RabCategoryRequest $request, Rab $rab): JsonResponse
    {
        $this->authorizeRab($rab);
        $category = $rab->categories()->create([
            ...$request->validated(),
            'sort_order' => $request->validated('sort_order') ?? 0,
        ]);

        return response()->json(['message' => 'Category created.', 'data' => $category], 201);
    }

    public function getCategory(RabCategory $category): JsonResponse
    {
        $this->authorizeCategory($category);
        $category->load('items');

        return response()->json(['data' => $category]);
    }

    public function updateCategory(RabCategoryRequest $request, RabCategory $category): JsonResponse
    {
        $this->authorizeCategory($category);
        $category->update($request->validated());

        return response()->json(['message' => 'Category updated.', 'data' => $category->fresh()]);
    }

    public function deleteCategory(RabCategory $category): JsonResponse
    {
        $this->authorizeCategory($category);
        $category->delete();

        return response()->json(['message' => 'Category deleted.']);
    }

    private function authorizeRab(Rab $rab): void
    {
        $rab->loadMissing('project:id,user_id');
        abort_unless($rab->project->user_id === auth('api')->id(), 403, 'Forbidden.');
    }

    private function authorizeCategory(RabCategory $category): void
    {
        $category->loadMissing('rab.project:id,user_id');
        abort_unless($category->rab->project->user_id === auth('api')->id(), 403, 'Forbidden.');
    }
}
