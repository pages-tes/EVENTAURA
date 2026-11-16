<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreContactMessageRequest;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactMessageController extends Controller
{
    /**
     * Envoyer un message de contact (accès public).
     * POST /api/contact
     */
    public function store(StoreContactMessageRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['status'] = 'new';

        $message = ContactMessage::create($data);

        return response()->json([
            'message' => 'Votre message a été envoyé avec succès. Merci de nous avoir contactés !',
            'contact_message' => $message,
        ], 201);
    }

    /**
     * Liste des messages avec recherche et filtres (admin uniquement).
     * GET /api/admin/contact-messages
     */
    public function index(Request $request): JsonResponse
    {
        $query = ContactMessage::query();

        if ($request->filled('status') && $request->status !== 'all') {
            $status = $request->status;
            if ($status === 'new') {
                $query->whereIn('status', ['new', 'unread']);
            } elseif ($status === 'in_progress') {
                $query->whereIn('status', ['in_progress', 'read']);
            } elseif ($status === 'resolved') {
                $query->whereIn('status', ['resolved', 'replied']);
            } else {
                $query->where('status', $status);
            }
        }

        if ($request->filled('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('category', 'like', "%{$search}%")
                  ->orWhere('subject', 'like', "%{$search}%")
                  ->orWhere('message', 'like', "%{$search}%");
            });
        }

        $perPage = min((int) $request->input('per_page', 20), 100);
        $messages = $query->orderBy('created_at', 'desc')->paginate($perPage);

        return response()->json($messages);
    }

    /**
     * Détail d'un message (admin uniquement).
     * GET /api/admin/contact-messages/{id}
     */
    public function show(int $id): JsonResponse
    {
        $message = ContactMessage::findOrFail($id);

        return response()->json(['contact_message' => $message]);
    }

    /**
     * Mettre à jour le statut d'un message (admin uniquement).
     * PUT /api/admin/contact-messages/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:new,in_progress,resolved,unread,read,replied',
        ]);

        $message = ContactMessage::findOrFail($id);
        $message->update(['status' => $request->status]);

        return response()->json([
            'message'         => 'Statut du message mis à jour avec succès.',
            'contact_message' => $message,
        ]);
    }

    /**
     * Supprimer un message (admin uniquement).
     * DELETE /api/admin/contact-messages/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        $message = ContactMessage::findOrFail($id);
        $message->delete();

        return response()->json([
            'message' => 'Message supprimé avec succès.',
        ]);
    }
}
