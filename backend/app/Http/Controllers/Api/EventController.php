<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreEventRequest;
use App\Models\Event;
use App\Models\EventImage;
use App\Models\EventRegistration;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class EventController extends Controller
{
    /**
     * Liste des événements publiés (accès public).
     * GET /api/events
     */
    public function index(Request $request): JsonResponse
    {
        $query = Event::with('galleryImages');

        // Filtre par catégorie
        if ($request->has('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        // Filtre par statut (public = uniquement published)
        $query->where('status', 'published');

        $perPage = min((int) $request->input('per_page', 12), 50);
        $events = $query->orderBy('event_date', 'desc')->paginate($perPage);

        // Injecter le statut d'inscription si l'utilisateur est connecté via Sanctum
        $user = auth('sanctum')->user();
        if ($user) {
            $registeredIds = EventRegistration::where('user_id', $user->id)
                ->where('status', 'registered')
                ->pluck('event_id')
                ->toArray();

            $events->getCollection()->transform(function ($ev) use ($registeredIds) {
                $ev->is_registered = in_array($ev->id, $registeredIds);
                return $ev;
            });
        }

        return response()->json($events);
    }

    /**
     * Liste de tous les événements pour l'administration (avec brouillons, filtres, recherche).
     * GET /api/admin/events
     */
    public function adminIndex(Request $request): JsonResponse
    {
        $query = Event::with('galleryImages');

        if ($request->filled('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('location', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $perPage = min((int) $request->input('per_page', 20), 100);
        $events = $query->orderBy('event_date', 'desc')->paginate($perPage);

        return response()->json($events);
    }

    /**
     * Détail d'un événement.
     * GET /api/events/{id}
     */
    public function show(int $id): JsonResponse
    {
        $event = Event::with('galleryImages')->findOrFail($id);

        $user = auth('sanctum')->user();
        if ($user) {
            $event->is_registered = EventRegistration::where('event_id', $id)
                ->where('user_id', $user->id)
                ->where('status', 'registered')
                ->exists();
        }

        return response()->json(['event' => $event]);
    }

    /**
     * Créer un événement (admin uniquement).
     * POST /api/admin/events
     */
    public function store(StoreEventRequest $request): JsonResponse
    {
        $data = $request->validated();
        if (!isset($data['status'])) {
            $data['status'] = 'published';
        }

        // Téléversement d'image principale locale (image_file ou image)
        $file = $request->file('image_file') ?? ($request->hasFile('image') ? $request->file('image') : null);
        if ($file && $file->isValid()) {
            $extension = $file->getClientOriginalExtension() ?: 'jpg';
            $safeName = 'event_' . time() . '_' . Str::random(12) . '.' . strtolower($extension);
            $file->storeAs('events', $safeName, 'public');
            $data['image'] = 'events/' . $safeName;
        }

        unset($data['image_file'], $data['remove_image'], $data['gallery_files']);

        $event = Event::create($data);

        // Téléversement des photos de galerie
        if ($request->hasFile('gallery_files')) {
            $galleryFiles = $request->file('gallery_files');
            if (!is_array($galleryFiles)) {
                $galleryFiles = [$galleryFiles];
            }
            $currentOrder = 0;
            foreach ($galleryFiles as $galleryFile) {
                if ($galleryFile && $galleryFile->isValid()) {
                    $ext = strtolower($galleryFile->getClientOriginalExtension() ?: 'jpg');
                    if (in_array($ext, ['jpg', 'jpeg', 'png', 'webp'])) {
                        $safeGalleryName = 'gallery_' . $event->id . '_' . time() . '_' . Str::random(10) . '.' . $ext;
                        $galleryFile->storeAs('events/gallery', $safeGalleryName, 'public');
                        $event->galleryImages()->create([
                            'image_path'    => 'events/gallery/' . $safeGalleryName,
                            'display_order' => ++$currentOrder,
                        ]);
                    }
                }
            }
        }

        return response()->json([
            'message' => 'Événement créé avec succès.',
            'event'   => $event->load('galleryImages'),
        ], 201);
    }

    /**
     * Mettre à jour un événement (admin uniquement).
     * PUT|POST /api/admin/events/{id}
     */
    public function update(StoreEventRequest $request, int $id): JsonResponse
    {
        $event = Event::findOrFail($id);
        $data = $request->validated();

        $file = $request->file('image_file') ?? ($request->hasFile('image') ? $request->file('image') : null);
        if ($file && $file->isValid()) {
            // Suppression de l'ancien fichier local si existant (hors URL externe)
            if ($event->image && !str_starts_with($event->image, 'http://') && !str_starts_with($event->image, 'https://')) {
                Storage::disk('public')->delete($event->image);
            }

            $extension = $file->getClientOriginalExtension() ?: 'jpg';
            $safeName = 'event_' . time() . '_' . Str::random(12) . '.' . strtolower($extension);
            $file->storeAs('events', $safeName, 'public');
            $data['image'] = 'events/' . $safeName;
        } elseif ($request->boolean('remove_image')) {
            if ($event->image && !str_starts_with($event->image, 'http://') && !str_starts_with($event->image, 'https://')) {
                Storage::disk('public')->delete($event->image);
            }
            $data['image'] = null;
        }

        unset($data['image_file'], $data['remove_image'], $data['gallery_files']);

        $event->update($data);

        // Téléversement additionnel de photos de galerie
        if ($request->hasFile('gallery_files')) {
            $galleryFiles = $request->file('gallery_files');
            if (!is_array($galleryFiles)) {
                $galleryFiles = [$galleryFiles];
            }
            $currentOrder = $event->galleryImages()->count();
            foreach ($galleryFiles as $galleryFile) {
                if ($galleryFile && $galleryFile->isValid()) {
                    $ext = strtolower($galleryFile->getClientOriginalExtension() ?: 'jpg');
                    if (in_array($ext, ['jpg', 'jpeg', 'png', 'webp'])) {
                        $safeGalleryName = 'gallery_' . $event->id . '_' . time() . '_' . Str::random(10) . '.' . $ext;
                        $galleryFile->storeAs('events/gallery', $safeGalleryName, 'public');
                        $event->galleryImages()->create([
                            'image_path'    => 'events/gallery/' . $safeGalleryName,
                            'display_order' => ++$currentOrder,
                        ]);
                    }
                }
            }
        }

        return response()->json([
            'message' => 'Événement mis à jour avec succès.',
            'event'   => $event->fresh()->load('galleryImages'),
        ]);
    }

    /**
     * Supprimer une photo de la galerie d'un événement.
     * DELETE /api/admin/events/{eventId}/gallery/{imageId}
     */
    public function deleteGalleryImage(Request $request, int $eventId, int $imageId): JsonResponse
    {
        $image = EventImage::where('event_id', $eventId)->findOrFail($imageId);

        if ($image->image_path && !str_starts_with($image->image_path, 'http://') && !str_starts_with($image->image_path, 'https://')) {
            Storage::disk('public')->delete($image->image_path);
        }

        $image->delete();

        return response()->json([
            'message' => 'Photo supprimée de la galerie avec succès.',
        ]);
    }

    /**
     * Supprimer un événement (admin uniquement).
     * DELETE /api/admin/events/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        $event = Event::findOrFail($id);

        if ($event->image && !str_starts_with($event->image, 'http://') && !str_starts_with($event->image, 'https://')) {
            Storage::disk('public')->delete($event->image);
        }

        // Supprimer toutes les photos de galerie physiques associées
        foreach ($event->galleryImages as $galleryImage) {
            if ($galleryImage->image_path && !str_starts_with($galleryImage->image_path, 'http://') && !str_starts_with($galleryImage->image_path, 'https://')) {
                Storage::disk('public')->delete($galleryImage->image_path);
            }
        }

        $event->delete();

        return response()->json([
            'message' => 'Événement supprimé avec succès.',
        ]);
    }
}
