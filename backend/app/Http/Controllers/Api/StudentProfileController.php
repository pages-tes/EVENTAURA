<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateStudentProfileRequest;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentProfileController extends Controller
{
    /**
     * Liste de tous les adhérents avec recherche et filtres (admin uniquement).
     * GET /api/admin/members
     */
    public function index(Request $request): JsonResponse
    {
        $query = StudentProfile::with('user:id,name,email,role');

        if ($request->filled('membership_status') && $request->membership_status !== 'all') {
            $query->where('membership_status', $request->membership_status);
        }

        if ($request->filled('specialty') && $request->specialty !== 'all') {
            $query->where('specialty', $request->specialty);
        }

        if ($request->filled('study_year') && $request->study_year !== 'all') {
            $query->where('study_year', $request->study_year);
        }

        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->whereHas('user', function ($uq) use ($search) {
                    $uq->where('name', 'like', "%{$search}%")
                       ->orWhere('email', 'like', "%{$search}%");
                })->orWhere('student_card_number', 'like', "%{$search}%")
                  ->orWhere('specialty', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $perPage = min((int) $request->input('per_page', 15), 100);
        $members = $query->orderBy('created_at', 'desc')->paginate($perPage);

        return response()->json($members);
    }

    /**
     * Détail d'un profil étudiant (admin uniquement).
     * GET /api/admin/members/{id}
     */
    public function show(int $id): JsonResponse
    {
        $profile = StudentProfile::with('user:id,name,email,role')->findOrFail($id);

        return response()->json(['member' => $profile]);
    }

    /**
     * Mettre à jour le statut d'adhésion (admin uniquement).
     * PUT /api/admin/members/{id}/status
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'membership_status' => 'required|in:pending,approved,rejected',
        ]);

        $profile = StudentProfile::findOrFail($id);
        $profile->update(['membership_status' => $request->membership_status]);

        return response()->json([
            'message' => 'Statut d\'adhésion mis à jour avec succès.',
            'member'  => $profile->load('user:id,name,email,role'),
        ]);
    }

    /**
     * Mettre à jour son propre profil étudiant (membre authentifié).
     * PUT /api/profile/student
     */
    public function updateOwnProfile(UpdateStudentProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $profile = $user->studentProfile;

        if (!$profile) {
            return response()->json([
                'message' => 'Profil étudiant introuvable.',
            ], 404);
        }

        $profile->update($request->validated());

        return response()->json([
            'message'         => 'Profil mis à jour avec succès.',
            'student_profile' => $profile,
        ]);
    }

    /**
     * Supprimer un membre (admin uniquement).
     * DELETE /api/admin/members/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        $profile = StudentProfile::findOrFail($id);
        $user = $profile->user;

        // Supprimer le profil et l'utilisateur associé (si ce n'est pas un admin)
        $profile->delete();
        if ($user && !$user->isAdmin()) {
            $user->tokens()->delete();
            $user->delete();
        }

        return response()->json([
            'message' => 'Membre supprimé avec succès.',
        ]);
    }
}
