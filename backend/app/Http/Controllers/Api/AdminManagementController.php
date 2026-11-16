<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AdminManagementController extends Controller
{
    /**
     * Liste des comptes administrateurs avec filtres et recherche.
     * GET /api/admin/administrators
     * Accessible aux administrateurs (vue) et super admins.
     */
    public function index(Request $request): JsonResponse
    {
        $query = User::where('role', 'admin')
            ->select(['id', 'name', 'email', 'role', 'admin_level', 'created_at']);

        // Recherche par nom ou email
        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Filtre par niveau d'administration (super_admin ou admin)
        if ($request->filled('admin_level') && $request->admin_level !== 'all') {
            $query->where('admin_level', $request->admin_level);
        }

        $admins = $query->orderBy('created_at', 'asc')->get();

        return response()->json([
            'admins'             => $admins,
            'total'              => $admins->count(),
            'current_user_level' => $request->user()->admin_level,
            'is_super_admin'     => $request->user()->isSuperAdmin(),
        ]);
    }

    /**
     * Création d'un nouveau compte administrateur (Super Admin uniquement).
     * POST /api/admin/administrators
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'                  => 'required|string|max:255',
            'email'                 => 'required|string|email|max:255|unique:users,email',
            'password'              => 'required|string|min:8|confirmed',
            'admin_level'           => 'required|in:super_admin,admin',
        ], [
            'name.required'         => 'Le nom complet est obligatoire.',
            'email.required'        => 'L\'adresse email est obligatoire.',
            'email.email'           => 'L\'adresse email doit être valide.',
            'email.unique'          => 'Cette adresse email est déjà utilisée.',
            'password.required'     => 'Le mot de passe temporaire est obligatoire.',
            'password.min'          => 'Le mot de passe doit comporter au moins 8 caractères.',
            'password.confirmed'    => 'La confirmation du mot de passe ne correspond pas.',
            'admin_level.required'  => 'Le niveau d\'accès est obligatoire.',
            'admin_level.in'        => 'Le niveau doit être Super Admin ou Admin.',
        ]);

        $admin = User::create([
            'name'        => $validated['name'],
            'email'       => $validated['email'],
            'password'    => $validated['password'], // hashé automatiquement via le cast 'hashed'
            'role'        => 'admin',
            'admin_level' => $validated['admin_level'],
        ]);

        return response()->json([
            'message' => 'Administrateur créé avec succès.',
            'admin'   => [
                'id'          => $admin->id,
                'name'        => $admin->name,
                'email'       => $admin->email,
                'role'        => $admin->role,
                'admin_level' => $admin->admin_level,
                'created_at'  => $admin->created_at,
            ],
        ], 201);
    }

    /**
     * Modification d'un compte administrateur (Super Admin uniquement).
     * PUT /api/admin/administrators/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $target = User::where('role', 'admin')->findOrFail($id);

        $validated = $request->validate([
            'name'        => 'sometimes|required|string|max:255',
            'email'       => ['sometimes', 'required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($id)],
            'admin_level' => 'sometimes|required|in:super_admin,admin',
        ], [
            'name.required'        => 'Le nom ne peut pas être vide.',
            'email.required'       => 'L\'email ne peut pas être vide.',
            'email.unique'         => 'Cette adresse email est déjà attribuée.',
            'admin_level.in'       => 'Le niveau doit être Super Admin ou Admin.',
        ]);

        // Protection : si on tente de rétrograder le dernier Super Admin
        if (isset($validated['admin_level']) && $validated['admin_level'] === 'admin' && $target->isSuperAdmin()) {
            $superAdminsCount = User::where('role', 'admin')->where('admin_level', 'super_admin')->count();
            if ($superAdminsCount <= 1) {
                return response()->json([
                    'message' => 'Impossible de rétrograder le dernier Super Administrateur de la plateforme.',
                ], 422);
            }
        }

        $target->update($validated);

        return response()->json([
            'message' => 'Informations de l\'administrateur mises à jour avec succès.',
            'admin'   => [
                'id'          => $target->id,
                'name'        => $target->name,
                'email'       => $target->email,
                'role'        => $target->role,
                'admin_level' => $target->admin_level,
                'created_at'  => $target->created_at,
            ],
        ]);
    }

    /**
     * Réinitialisation du mot de passe d'un administrateur (Super Admin uniquement).
     * PUT /api/admin/administrators/{id}/reset-password
     */
    public function resetPassword(Request $request, int $id): JsonResponse
    {
        $target = User::where('role', 'admin')->findOrFail($id);

        $validated = $request->validate([
            'password'           => 'required|string|min:8|confirmed',
        ], [
            'password.required'  => 'Le nouveau mot de passe est obligatoire.',
            'password.min'       => 'Le mot de passe doit comporter au moins 8 caractères.',
            'password.confirmed' => 'La confirmation ne correspond pas au mot de passe.',
        ]);

        $target->password = $validated['password'];
        $target->save();

        // Révoquer les tokens existants pour forcer une reconnexion
        $target->tokens()->delete();

        return response()->json([
            'message' => "Le mot de passe de l'administrateur « {$target->name} » a été réinitialisé avec succès.",
        ]);
    }

    /**
     * Suppression d'un compte administrateur (Super Admin uniquement).
     * DELETE /api/admin/administrators/{id}
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $target = User::where('role', 'admin')->findOrFail($id);

        // 1. Protection contre la suppression de son propre compte
        if ($request->user()->id === $id) {
            return response()->json([
                'message' => 'Vous ne pouvez pas supprimer votre propre compte administrateur en cours d\'utilisation.',
            ], 422);
        }

        // 2. Protection contre la suppression du dernier administrateur
        $totalAdmins = User::where('role', 'admin')->count();
        if ($totalAdmins <= 1) {
            return response()->json([
                'message' => 'Action impossible : la plateforme doit conserver au moins un administrateur actif.',
            ], 422);
        }

        // 3. Protection contre la suppression du dernier Super Administrateur
        if ($target->isSuperAdmin()) {
            $superAdminsCount = User::where('role', 'admin')->where('admin_level', 'super_admin')->count();
            if ($superAdminsCount <= 1) {
                return response()->json([
                    'message' => 'Impossible de supprimer le dernier Super Administrateur actif de la plateforme.',
                ], 422);
            }
        }

        $targetName = $target->name;

        // Révoquer tous les tokens de l'admin supprimé
        $target->tokens()->delete();
        $target->delete();

        return response()->json([
            'message' => "L'administrateur « {$targetName} » a été supprimé avec succès.",
        ]);
    }
}

