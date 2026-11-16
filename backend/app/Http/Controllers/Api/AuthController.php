<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RegisterRequest;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\UpdatePasswordRequest;
use App\Models\User;
use App\Models\StudentProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;

class AuthController extends Controller
{
    /**
     * Inscription d'un nouvel étudiant.
     * POST /api/register
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();

        // Créer l'utilisateur (le mot de passe est hashé automatiquement via le cast 'hashed')
        $user = User::create([
            'name'     => $validated['name'],
            'email'    => $validated['email'],
            'password' => $validated['password'],
            'role'     => 'member',
        ]);

        // Créer le profil étudiant associé
        $profile = $user->studentProfile()->create([
            'student_card_number' => $validated['student_card_number'],
            'specialty'           => $validated['specialty'],
            'study_year'          => $validated['study_year'],
            'phone'               => $validated['phone'] ?? null,
            'membership_status'   => 'pending',
        ]);

        // Générer un token Sanctum
        $token = $user->createToken('eventaura-token')->plainTextToken;

        return response()->json([
            'message' => 'Inscription réussie. Votre demande d\'adhésion est en attente de validation.',
            'user'    => [
                'id'                => $user->id,
                'name'              => $user->name,
                'email'             => $user->email,
                'role'              => $user->role,
                'admin_level'       => $user->admin_level,
                'membership_status' => 'pending',
            ],
            'student_profile' => [
                'student_card_number' => $profile->student_card_number,
                'specialty'           => $profile->specialty,
                'study_year'          => $profile->study_year,
                'phone'               => $profile->phone,
                'membership_status'   => 'pending',
            ],
            'token' => $token,
        ], 201);
    }

    /**
     * Connexion d'un utilisateur.
     * POST /api/login
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = User::where('email', $validated['email'])->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Identifiants incorrects.',
            ], 401);
        }

        // Réinitialiser le compteur de tentatives en cas de connexion réussie
        $throttleKey = strtolower($validated['email']) . '|' . $request->ip();
        RateLimiter::clear('login:' . $throttleKey);
        RateLimiter::clear(md5('login' . $throttleKey));
        RateLimiter::clear($throttleKey);

        $token = $user->createToken('eventaura-token')->plainTextToken;
        $user->load('studentProfile');

        return response()->json([
            'message' => 'Connexion réussie.',
            'user'    => [
                'id'                => $user->id,
                'name'              => $user->name,
                'email'             => $user->email,
                'role'              => $user->role,
                'admin_level'       => $user->admin_level,
                'membership_status' => $user->studentProfile?->membership_status,
            ],
            'student_profile' => $user->studentProfile ? [
                'student_card_number' => $user->studentProfile->student_card_number,
                'specialty'           => $user->studentProfile->specialty,
                'study_year'          => $user->studentProfile->study_year,
                'phone'               => $user->studentProfile->phone,
                'membership_status'   => $user->studentProfile->membership_status,
            ] : null,
            'token' => $token,
        ]);
    }

    /**
     * Déconnexion (révocation du token actuel).
     * POST /api/logout
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Déconnexion réussie.',
        ]);
    }

    /**
     * Récupérer le profil de l'utilisateur authentifié.
     * GET /api/profile
     */
    public function profile(Request $request): JsonResponse
    {
        $user = $request->user()->load('studentProfile');

        return response()->json([
            'user' => [
                'id'                => $user->id,
                'name'              => $user->name,
                'email'             => $user->email,
                'role'              => $user->role,
                'admin_level'       => $user->admin_level,
                'membership_status' => $user->studentProfile?->membership_status,
            ],
            'student_profile' => $user->studentProfile ? [
                'student_card_number' => $user->studentProfile->student_card_number,
                'specialty'           => $user->studentProfile->specialty,
                'study_year'          => $user->studentProfile->study_year,
                'phone'               => $user->studentProfile->phone,
                'membership_status'   => $user->studentProfile->membership_status,
            ] : null,
        ]);
    }

    /**
     * Modifier le mot de passe de l'utilisateur connecté.
     * PUT /api/profile/password
     */
    public function updatePassword(UpdatePasswordRequest $request): JsonResponse
    {
        $user = $request->user();

        // 1. Vérifier le mot de passe actuel
        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'message' => 'Le mot de passe actuel est incorrect.',
                'errors'  => [
                    'current_password' => ['Le mot de passe actuel est incorrect.']
                ]
            ], 422);
        }

        // 2. Mettre à jour avec le nouveau mot de passe (haché automatiquement par le cast 'hashed')
        $user->password = $request->password;
        $user->save();

        return response()->json([
            'message' => 'Votre mot de passe a été modifié avec succès.',
        ]);
    }
}

