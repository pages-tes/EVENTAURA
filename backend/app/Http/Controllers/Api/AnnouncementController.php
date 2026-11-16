<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAnnouncementRequest;
use App\Models\Announcement;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class AnnouncementController extends Controller
{
    /**
     * Liste des annonces publiées (accès public).
     * GET /api/announcements
     */
    public function index(Request $request): JsonResponse
    {
        $query = Announcement::query()->where('status', 'published');

        $perPage = min((int) $request->input('per_page', 10), 50);
        $announcements = $query->orderBy('publication_date', 'desc')->paginate($perPage);

        return response()->json($announcements);
    }

    /**
     * Liste de toutes les annonces pour l'administration (avec brouillons, filtres, recherche).
     * GET /api/admin/announcements
     */
    public function adminIndex(Request $request): JsonResponse
    {
        $query = Announcement::query();

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('content', 'like', "%{$search}%");
            });
        }

        $perPage = min((int) $request->input('per_page', 20), 100);
        $announcements = $query->orderBy('publication_date', 'desc')->paginate($perPage);

        return response()->json($announcements);
    }

    /**
     * Détail d'une annonce.
     * GET /api/announcements/{id}
     */
    public function show(int $id): JsonResponse
    {
        $announcement = Announcement::findOrFail($id);

        return response()->json(['announcement' => $announcement]);
    }

    /**
     * Créer une annonce (admin uniquement).
     * POST /api/admin/announcements
     */
    public function store(StoreAnnouncementRequest $request): JsonResponse
    {
        $data = $request->validated();
        if (!isset($data['status'])) {
            $data['status'] = 'published';
        }
        if (!isset($data['publication_date'])) {
            $data['publication_date'] = now();
        }

        // Téléversement d'image locale (image_file ou image)
        $file = $request->file('image_file') ?? ($request->hasFile('image') ? $request->file('image') : null);
        if ($file && $file->isValid()) {
            $extension = $file->getClientOriginalExtension() ?: 'jpg';
            $safeName = 'announcement_' . time() . '_' . Str::random(12) . '.' . strtolower($extension);
            $file->storeAs('announcements', $safeName, 'public');
            $data['image'] = 'announcements/' . $safeName;
        }

        unset($data['image_file'], $data['remove_image']);

        $announcement = Announcement::create($data);

        return response()->json([
            'message'      => 'Annonce créée avec succès.',
            'announcement' => $announcement,
        ], 201);
    }

    /**
     * Mettre à jour une annonce (admin uniquement).
     * PUT|POST /api/admin/announcements/{id}
     */
    public function update(StoreAnnouncementRequest $request, int $id): JsonResponse
    {
        $announcement = Announcement::findOrFail($id);
        $data = $request->validated();

        $file = $request->file('image_file') ?? ($request->hasFile('image') ? $request->file('image') : null);
        if ($file && $file->isValid()) {
            if ($announcement->image && !str_starts_with($announcement->image, 'http://') && !str_starts_with($announcement->image, 'https://')) {
                Storage::disk('public')->delete($announcement->image);
            }

            $extension = $file->getClientOriginalExtension() ?: 'jpg';
            $safeName = 'announcement_' . time() . '_' . Str::random(12) . '.' . strtolower($extension);
            $file->storeAs('announcements', $safeName, 'public');
            $data['image'] = 'announcements/' . $safeName;
        } elseif ($request->boolean('remove_image')) {
            if ($announcement->image && !str_starts_with($announcement->image, 'http://') && !str_starts_with($announcement->image, 'https://')) {
                Storage::disk('public')->delete($announcement->image);
            }
            $data['image'] = null;
        }

        unset($data['image_file'], $data['remove_image']);

        $announcement->update($data);

        return response()->json([
            'message'      => 'Annonce mise à jour avec succès.',
            'announcement' => $announcement,
        ]);
    }

    /**
     * Supprimer une annonce (admin uniquement).
     * DELETE /api/admin/announcements/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        $announcement = Announcement::findOrFail($id);

        if ($announcement->image && !str_starts_with($announcement->image, 'http://') && !str_starts_with($announcement->image, 'https://')) {
            Storage::disk('public')->delete($announcement->image);
        }

        $announcement->delete();

        return response()->json([
            'message' => 'Annonce supprimée avec succès.',
        ]);
    }
}
