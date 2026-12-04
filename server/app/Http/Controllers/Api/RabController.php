<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RabRequest;
use App\Models\Project;
use App\Models\Rab;
use Illuminate\Http\JsonResponse;

class RabController extends Controller
{
    public function getRabs(Project $project): JsonResponse
    {
        $this->authorizeProject($project);
        $rabs = $project->rabs()->withCount('categories')->latest()->get();

        return response()->json(['data' => $rabs]);
    }

    public function createRab(RabRequest $request, Project $project): JsonResponse
    {
        $this->authorizeProject($project);
        $rab = $project->rabs()->create([
            ...$request->validated(),
            'status' => $request->validated('status') ?? 'draft',
        ]);

        return response()->json(['message' => 'RAB created.', 'data' => $rab], 201);
    }

    public function getRab(Rab $rab): JsonResponse
    {
        $this->authorizeRab($rab);
        $rab->load(['categories.items', 'project:id,name']);

        return response()->json(['data' => $this->withTotals($rab)]);
    }

    public function updateRab(RabRequest $request, Rab $rab): JsonResponse
    {
        $this->authorizeRab($rab);
        $rab->update($request->validated());

        return response()->json(['message' => 'RAB updated.', 'data' => $rab->fresh()]);
    }

    public function deleteRab(Rab $rab): JsonResponse
    {
        $this->authorizeRab($rab);
        $rab->delete();

        return response()->json(['message' => 'RAB deleted.']);
    }

    private function authorizeProject(Project $project): void
    {
        abort_unless($project->user_id === auth('api')->id(), 403, 'Forbidden.');
    }

    private function authorizeRab(Rab $rab): void
    {
        $rab->loadMissing('project:id,user_id');
        abort_unless($rab->project->user_id === auth('api')->id(), 403, 'Forbidden.');
    }

    /**
     * @return array<string, mixed>
     */
    private function withTotals(Rab $rab): array
    {
        $categories = $rab->categories->map(function ($category) {
            $items = $category->items->map(function ($item) {
                $subtotal = (float) $item->volume * (float) $item->unit_price;
                return array_merge($item->toArray(), ['subtotal' => $subtotal]);
            });
            $categoryTotal = $items->sum('subtotal');
            return array_merge($category->toArray(), [
                'items' => $items->values(),
                'total' => $categoryTotal,
            ]);
        });

        return array_merge($rab->toArray(), [
            'categories' => $categories->values(),
            'total' => $categories->sum('total'),
        ]);
    }
}
