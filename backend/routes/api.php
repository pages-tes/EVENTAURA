<?php
/**
 * EVENTAURA — API Routes
 * =======================
 * Routes API REST pour la plateforme EVENTAURA.
 */

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\ContactMessageController;
use App\Http\Controllers\Api\AnnouncementController;
use App\Http\Controllers\Api\StudentProfileController;
use App\Http\Controllers\Api\EventRegistrationController;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\ExportController;
use App\Http\Controllers\Api\AdminManagementController;

/*
|--------------------------------------------------------------------------
| Routes Publiques (sans authentification)
|--------------------------------------------------------------------------
*/

// Santé de l'API
Route::get('/health', function () {
    return response()->json([
        'status'    => 'ok',
        'app'       => 'EVENTAURA',
        'version'   => '1.0.0',
        'timestamp' => now()->toISOString(),
    ]);
});

// Authentification
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

// Événements publics (lecture seule)
Route::get('/events', [EventController::class, 'index']);
Route::get('/events/{id}', [EventController::class, 'show']);

// Annonces publiques (lecture seule)
Route::get('/announcements', [AnnouncementController::class, 'index']);
Route::get('/announcements/{id}', [AnnouncementController::class, 'show']);

// Formulaire de contact (accès public)
Route::post('/contact', [ContactMessageController::class, 'store']);

/*
|--------------------------------------------------------------------------
| Routes Protégées (authentification requise via Sanctum)
|--------------------------------------------------------------------------
*/

Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::put('/profile/password', [AuthController::class, 'updatePassword']);

    // Profil étudiant (le membre modifie son propre profil)
    Route::put('/profile/student', [StudentProfileController::class, 'updateOwnProfile']);

    // Inscriptions aux événements (règle de sécurité : réservé aux membres approuvés)
    Route::get('/my-events', [EventRegistrationController::class, 'myRegistrations']);
    Route::post('/events/{id}/register', [EventRegistrationController::class, 'register']);
    Route::delete('/events/{id}/register', [EventRegistrationController::class, 'cancel']);

    /*
    |--------------------------------------------------------------------------
    | Routes Admin (authentification + rôle admin)
    |--------------------------------------------------------------------------
    */

    Route::middleware('admin')->prefix('admin')->group(function () {

        // Statistiques du tableau de bord
        Route::get('/stats', [AdminController::class, 'stats']);

        // Gestion des événements
        Route::get('/events', [EventController::class, 'adminIndex']);
        Route::post('/events', [EventController::class, 'store']);
        Route::put('/events/{id}', [EventController::class, 'update']);
        Route::post('/events/{id}', [EventController::class, 'update']);
        Route::delete('/events/{id}', [EventController::class, 'destroy']);
        Route::delete('/events/{eventId}/gallery/{imageId}', [EventController::class, 'deleteGalleryImage']);

        // Gestion des participants, présences et QR Code
        Route::get('/events/{id}/participants', [EventRegistrationController::class, 'adminEventParticipants']);
        Route::put('/events/{eventId}/participants/{registrationId}/attendance', [EventRegistrationController::class, 'adminUpdateAttendance']);
        Route::post('/events/{eventId}/checkin-qr', [EventRegistrationController::class, 'adminCheckinQr']);
        Route::delete('/events/{eventId}/participants/{registrationId}', [EventRegistrationController::class, 'adminCancelParticipant']);

        // Gestion des annonces
        Route::get('/announcements', [AnnouncementController::class, 'adminIndex']);
        Route::post('/announcements', [AnnouncementController::class, 'store']);
        Route::put('/announcements/{id}', [AnnouncementController::class, 'update']);
        Route::post('/announcements/{id}', [AnnouncementController::class, 'update']);
        Route::delete('/announcements/{id}', [AnnouncementController::class, 'destroy']);

        // Gestion des adhérents & Exportation
        Route::get('/members', [StudentProfileController::class, 'index']);
        Route::get('/members/{id}', [StudentProfileController::class, 'show']);
        Route::put('/members/{id}/status', [StudentProfileController::class, 'updateStatus']);
        Route::delete('/members/{id}', [StudentProfileController::class, 'destroy']);
        Route::get('/export/members', [ExportController::class, 'exportMembers']);

        // Gestion des messages de contact
        Route::get('/contact-messages', [ContactMessageController::class, 'index']);
        Route::get('/contact-messages/{id}', [ContactMessageController::class, 'show']);
        Route::put('/contact-messages/{id}', [ContactMessageController::class, 'update']);
        Route::delete('/contact-messages/{id}', [ContactMessageController::class, 'destroy']);

        // Gestion des Administrateurs & Permissions
        Route::get('/administrators', [AdminManagementController::class, 'index']);
        Route::middleware('super_admin')->group(function () {
            Route::post('/administrators', [AdminManagementController::class, 'store']);
            Route::put('/administrators/{id}', [AdminManagementController::class, 'update']);
            Route::put('/administrators/{id}/reset-password', [AdminManagementController::class, 'resetPassword']);
            Route::delete('/administrators/{id}', [AdminManagementController::class, 'destroy']);
        });
    });
});
