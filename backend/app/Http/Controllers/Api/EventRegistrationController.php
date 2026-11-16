<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventRegistration;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class EventRegistrationController extends Controller
{
    /**
     * Inscription d'un membre à un événement.
     * POST /api/events/{id}/register
     *
     * RÈGLE FONDAMENTALE DE SÉCURITÉ :
     * Réservé exclusivement aux étudiants dont le statut d'adhésion est 'approved'.
     */
    public function register(Request $request, int $id): JsonResponse
    {
        $user = $request->user();

        // Si l'utilisateur est admin, il n'a pas de profil étudiant
        if ($user->isAdmin()) {
            return response()->json([
                'message' => 'L\'inscription aux événements est réservée aux étudiants membres du club.',
            ], 403);
        }

        $profile = $user->studentProfile;

        // 1. Vérification de l'existence du profil étudiant
        if (!$profile) {
            return response()->json([
                'message' => 'Profil étudiant introuvable. Veuillez compléter votre profil avant de vous inscrire.',
            ], 403);
        }

        // 2. VÉRIFICATION STRICTE DU STATUT D'ADHÉSION CÔTÉ LARAVEL
        if ($profile->membership_status === 'pending') {
            return response()->json([
                'message'           => 'Votre demande d\'adhésion est en cours de validation.',
                'detail'            => 'L\'inscription aux événements est réservée exclusivement aux membres dont l\'adhésion a été acceptée par un administrateur.',
                'membership_status' => 'pending',
            ], 403);
        }

        if ($profile->membership_status === 'rejected') {
            return response()->json([
                'message'           => 'Votre demande d\'adhésion a été refusée.',
                'detail'            => 'Vous ne pouvez pas vous inscrire aux événements du club EVENTAURA.',
                'membership_status' => 'rejected',
            ], 403);
        }

        if ($profile->membership_status !== 'approved') {
            return response()->json([
                'message'           => 'Votre statut d\'adhésion ne vous autorise pas à vous inscrire aux événements.',
                'membership_status' => $profile->membership_status,
            ], 403);
        }

        // 3. Vérification de l'existence et du statut de l'événement
        $event = Event::findOrFail($id);

        if ($event->status === 'cancelled') {
            return response()->json([
                'message' => 'Cet événement a été annulé et n\'accepte plus aucune inscription.',
            ], 422);
        }

        if ($event->status !== 'published') {
            return response()->json([
                'message' => 'Cet événement n\'est pas ouvert aux inscriptions.',
            ], 422);
        }

        // 4. Vérification de la date de l'événement (période d'inscription)
        if ($event->event_date && $event->event_date->isPast()) {
            return response()->json([
                'message' => 'La date de cet événement est déjà passée. Les inscriptions sont closes.',
            ], 422);
        }

        // 5. Vérification de la capacité maximale si définie
        if ($event->is_full) {
            return response()->json([
                'message'      => "Cet événement est complet. La capacité maximale autorisée ({$event->max_capacity} participants) a été atteinte.",
                'max_capacity' => $event->max_capacity,
            ], 422);
        }

        // 6. Vérification d'une inscription existante
        $existing = EventRegistration::where('event_id', $id)
            ->where('user_id', $user->id)
            ->first();

        if ($existing && $existing->status === 'registered') {
            return response()->json([
                'message'      => 'Vous êtes déjà inscrit à cet événement.',
                'registration' => $existing,
            ], 409);
        }

        if ($existing) {
            // Réactivation d'une inscription précédemment annulée
            $existing->update([
                'status'            => 'registered',
                'attendance_status' => 'registered',
                'registered_at'     => now(),
                'cancelled_at'      => null,
                'qr_token'          => $existing->qr_token ?: bin2hex(random_bytes(32)),
            ]);
            $registration = $existing;
        } else {
            // Nouvelle inscription
            $registration = EventRegistration::create([
                'event_id'          => $id,
                'user_id'           => $user->id,
                'status'            => 'registered',
                'attendance_status' => 'registered',
                'registered_at'     => now(),
            ]);
        }

        return response()->json([
            'message'      => 'Votre inscription à l\'événement a été confirmée avec succès.',
            'event'        => $event->fresh(),
            'registration' => $registration,
        ], 201);
    }

    /**
     * Annulation d'une inscription par l'étudiant.
     * DELETE /api/events/{id}/register
     */
    public function cancel(Request $request, int $id): JsonResponse
    {
        $user = $request->user();

        $registration = EventRegistration::where('event_id', $id)
            ->where('user_id', $user->id)
            ->where('status', 'registered')
            ->first();

        if (!$registration) {
            return response()->json([
                'message' => 'Aucune inscription active trouvée pour cet événement.',
            ], 404);
        }

        $registration->update([
            'status'       => 'cancelled',
            'cancelled_at' => now(),
        ]);

        return response()->json([
            'message'  => 'Votre inscription à l\'événement a bien été annulée.',
            'event_id' => $id,
        ]);
    }

    /**
     * Liste des inscriptions de l'étudiant connecté (« Mes événements »).
     * GET /api/my-events
     */
    public function myRegistrations(Request $request): JsonResponse
    {
        $user = $request->user();

        $registrations = EventRegistration::with(['event', 'event.galleryImages'])
            ->where('user_id', $user->id)
            ->where('status', 'registered')
            ->whereHas('event', function ($q) {
                $q->where('status', 'published');
            })
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'registrations' => $registrations,
            'count'         => $registrations->count(),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Administration : Gestion des participants et des présences
    |--------------------------------------------------------------------------
    */

    /**
     * Liste des participants d'un événement pour l'administration.
     * GET /api/admin/events/{id}/participants
     */
    public function adminEventParticipants(Request $request, int $id): JsonResponse
    {
        $event = Event::findOrFail($id);

        $query = EventRegistration::with([
            'user:id,name,email',
            'user.studentProfile',
            'confirmedByUser:id,name',
        ])->where('event_id', $id);

        // Filtre par statut d'inscription (registered, cancelled, ou all)
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        } else {
            // Par défaut, afficher les inscriptions actives
            $query->where('status', 'registered');
        }

        // Filtre par statut de présence (registered, present, absent)
        if ($request->filled('attendance_status') && $request->attendance_status !== 'all') {
            $query->where('attendance_status', $request->attendance_status);
        }

        // Recherche textuelle (nom, email, n° de carte étudiant)
        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->whereHas('user', function ($uq) use ($search) {
                $uq->where('name', 'like', "%{$search}%")
                   ->orWhere('email', 'like', "%{$search}%")
                   ->orWhereHas('studentProfile', function ($sq) use ($search) {
                       $sq->where('student_card_number', 'like', "%{$search}%")
                          ->orWhere('specialty', 'like', "%{$search}%");
                   });
            });
        }

        $participants = $query->orderBy('registered_at', 'asc')->get();

        // Calcul des compteurs statistiques en temps réel
        $baseQuery = EventRegistration::where('event_id', $id)->where('status', 'registered');
        $totalRegistered = (clone $baseQuery)->count();
        $totalPresent = (clone $baseQuery)->where('attendance_status', 'present')->count();
        $totalAbsent = (clone $baseQuery)->where('attendance_status', 'absent')->count();
        $attendanceRate = $totalRegistered > 0 ? round(($totalPresent / $totalRegistered) * 100, 1) : 0;

        return response()->json([
            'event' => [
                'id'               => $event->id,
                'title'            => $event->title,
                'event_date'       => $event->event_date,
                'location'         => $event->location,
                'status'           => $event->status,
                'max_capacity'     => $event->max_capacity,
                'places_left'      => $event->places_left,
                'is_full'          => $event->is_full,
            ],
            'participants' => $participants,
            'statistics'   => [
                'total_registered' => $totalRegistered,
                'total_present'    => $totalPresent,
                'total_absent'     => $totalAbsent,
                'attendance_rate'  => $attendanceRate,
            ],
        ]);
    }

    /**
     * Modification manuelle de la présence d'un participant.
     * PUT /api/admin/events/{eventId}/participants/{registrationId}/attendance
     */
    public function adminUpdateAttendance(Request $request, int $eventId, int $registrationId): JsonResponse
    {
        $validated = $request->validate([
            'attendance_status' => 'required|in:registered,present,absent',
            'method'            => 'nullable|in:manual,qr',
        ]);

        $registration = EventRegistration::where('event_id', $eventId)
            ->where('id', $registrationId)
            ->with(['user', 'user.studentProfile'])
            ->firstOrFail();

        $updateData = [
            'attendance_status' => $validated['attendance_status'],
        ];

        if ($validated['attendance_status'] === 'present') {
            $updateData['attended_at']     = now();
            $updateData['confirmed_by']    = $request->user()->id;
            $updateData['checkin_method']  = $validated['method'] ?? 'manual';
        } else {
            // En cas d'annulation ou d'absence, réinitialiser l'horodatage
            $updateData['attended_at']    = null;
            $updateData['confirmed_by']   = null;
            $updateData['checkin_method'] = null;
        }

        $registration->update($updateData);

        return response()->json([
            'message'      => "Statut de présence mis à jour : {$validated['attendance_status']}.",
            'registration' => $registration->load(['user:id,name,email', 'user.studentProfile', 'confirmedByUser:id,name']),
        ]);
    }

    /**
     * Pointage par Scan de QR Code sécurisé.
     * POST /api/admin/events/{eventId}/checkin-qr
     */
    public function adminCheckinQr(Request $request, int $eventId): JsonResponse
    {
        $validated = $request->validate([
            'qr_token' => 'required|string',
        ], [
            'qr_token.required' => 'Le code du billet / QR Token est requis.',
        ]);

        $event = Event::findOrFail($eventId);

        $registration = EventRegistration::where('event_id', $eventId)
            ->where('qr_token', trim($validated['qr_token']))
            ->with(['user', 'user.studentProfile', 'confirmedByUser'])
            ->first();

        // 1. Vérification de l'existence du billet
        if (!$registration) {
            return response()->json([
                'valid'   => false,
                'message' => 'Billet invalide ou introuvable pour cet événement.',
            ], 404);
        }

        // 2. Vérification que l'adhésion est approuvée
        $profile = $registration->user->studentProfile;
        if (!$profile || $profile->membership_status !== 'approved') {
            return response()->json([
                'valid'   => false,
                'message' => 'Accès refusé : l\'adhésion de cet étudiant n\'est pas au statut Validé.',
                'student' => $registration->user->name,
                'status'  => $profile?->membership_status ?? 'non_membre',
            ], 403);
        }

        // 3. Vérification de l'état de l'inscription
        if ($registration->status !== 'registered') {
            return response()->json([
                'valid'   => false,
                'message' => 'Accès refusé : cette inscription a été annulée.',
            ], 422);
        }

        // 4. Protection contre la réutilisation du QR Code (déjà présent)
        if ($registration->attendance_status === 'present') {
            $formattedDate = $registration->attended_at ? $registration->attended_at->format('d/m/Y à H:i') : 'précédemment';
            $confirmedBy = $registration->confirmedByUser?->name ?? 'un administrateur';

            return response()->json([
                'valid'         => false,
                'already_used'  => true,
                'message'       => "Ce billet a déjà été validé le {$formattedDate} par {$confirmedBy}.",
                'registration'  => $registration,
                'student'       => [
                    'name'                => $registration->user->name,
                    'email'               => $registration->user->email,
                    'student_card_number' => $profile->student_card_number,
                    'specialty'           => $profile->specialty,
                ],
            ], 409);
        }

        // 5. Validation de la présence
        $registration->update([
            'attendance_status' => 'present',
            'attended_at'       => now(),
            'confirmed_by'      => $request->user()->id,
            'checkin_method'    => 'qr',
        ]);

        return response()->json([
            'valid'        => true,
            'message'      => "Présence confirmée avec succès pour {$registration->user->name} !",
            'registration' => $registration->load('confirmedByUser:id,name'),
            'student'      => [
                'name'                => $registration->user->name,
                'email'               => $registration->user->email,
                'student_card_number' => $profile->student_card_number,
                'specialty'           => $profile->specialty,
                'study_year'          => $profile->study_year,
            ],
            'attended_at' => now()->format('d/m/Y H:i:s'),
        ]);
    }

    /**
     * Annulation administrative d'un participant à un événement.
     * DELETE /api/admin/events/{eventId}/participants/{registrationId}
     */
    public function adminCancelParticipant(Request $request, int $eventId, int $registrationId): JsonResponse
    {
        $registration = EventRegistration::where('event_id', $eventId)
            ->where('id', $registrationId)
            ->firstOrFail();

        $registration->update([
            'status'       => 'cancelled',
            'cancelled_at' => now(),
        ]);

        return response()->json([
            'message' => 'L\'inscription du participant a été annulée par l\'administration.',
        ]);
    }
}
