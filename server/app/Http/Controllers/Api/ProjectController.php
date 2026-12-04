<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProjectRequest;
use App\Models\Project;
use Illuminate\Http\JsonResponse;

class ProjectController extends Controller
{
    public function getProjects(): JsonResponse
    {
        $projects = Project::query()
            ->where('user_id', auth('api')->id())
            ->withCount('rabs')
            ->latest()
            ->get();

        return response()->json(['data' => $projects]);
    }

    public function createProject(ProjectRequest $request): JsonResponse
    {
        $project = Project::create([
            ...$request->validated(),
            'user_id' => auth('api')->id(),
            'status' => $request->validated('status') ?? 'draft',
        ]);

        return response()->json([
            'message' => 'Project created.',
            'data' => $project,
        ], 201);
    }

    public function getProject(Project $project): JsonResponse
    {
        $this->authorizeOwner($project);

        $project->load(['rabs' => fn ($q) => $q->latest()]);

        return response()->json(['data' => $project]);
    }

    public function updateProject(ProjectRequest $request, Project $project): JsonResponse
    {
        $this->authorizeOwner($project);
        $project->update($request->validated());

        return response()->json([
            'message' => 'Project updated.',
            'data' => $project->fresh(),
        ]);
    }

    public function deleteProject(Project $project): JsonResponse
    {
        $this->authorizeOwner($project);
        $project->delete();

        return response()->json(['message' => 'Project deleted.']);
    }

    private function authorizeOwner(Project $project): void
    {
        abort_unless($project->user_id === auth('api')->id(), 403, 'Forbidden.');
    }
}
