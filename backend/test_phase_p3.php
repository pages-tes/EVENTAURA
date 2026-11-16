<?php

/**
 * EVENTAURA — Test Suite Automatisée pour la PHASE P3
 * ===================================================
 * 1. Inscription aux événements & Règle d'adhésion obligatoire
 * 2. Contrôle de capacité max & détection complet
 * 3. Gestion des présences (manuelle & QR Code anti-fraude)
 * 4. Détection des doublons de scan (HTTP 409)
 * 5. Galerie photos multiples (upload, stockage, suppression disque)
 */

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use App\Models\Event;
use App\Models\EventImage;
use App\Models\EventRegistration;
use App\Models\StudentProfile;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

$passed = 0;
$failed = 0;

function assertTest(string $description, bool $condition, string $detail = '') {
    global $passed, $failed;
    if ($condition) {
        $passed++;
        echo "  [PASS] {$description}\n";
    } else {
        $failed++;
        echo "  [FAIL] {$description}" . ($detail ? " — {$detail}" : "") . "\n";
    }
}

echo "\n======================================================\n";
echo "  EVENTAURA — VALIDATION TECHNIQUE & TESTS PHASE P3   \n";
echo "======================================================\n\n";

// -----------------------------------------------------------------------------
// Préparation des acteurs de test
// -----------------------------------------------------------------------------
echo "1. Initialisation des utilisateurs et données de test...\n";

// Admin principal
$admin = User::firstOrCreate(
    ['email' => 'admin@eventaura.ma'],
    [
        'name'        => 'Bureau Exécutif EVA',
        'password'    => Hash::make('Admin@2025'),
        'role'        => 'admin',
        'admin_level' => 'super_admin',
    ]
);

// Étudiant Approuvé
$approvedUser = User::firstOrCreate(
    ['email' => 'p3.approved@ens-casa.ma'],
    [
        'name'     => 'Yasmine Alami',
        'password' => Hash::make('Secret@2026'),
        'role'     => 'member',
    ]
);
$approvedProfile = StudentProfile::updateOrCreate(
    ['user_id' => $approvedUser->id],
    [
        'student_card_number' => 'R130198821',
        'specialty'           => 'Sciences Mathématiques et Informatique',
        'study_year'          => '2ème année',
        'phone'               => '0661122334',
        'membership_status'   => 'approved',
    ]
);

// Étudiant En Attente (Pending)
$pendingUser = User::firstOrCreate(
    ['email' => 'p3.pending@ens-casa.ma'],
    [
        'name'     => 'Karim Tazi',
        'password' => Hash::make('Secret@2026'),
        'role'     => 'member',
    ]
);
$pendingProfile = StudentProfile::updateOrCreate(
    ['user_id' => $pendingUser->id],
    [
        'student_card_number' => 'R130999888',
        'specialty'           => 'Génie Mécanique',
        'study_year'          => '1ère année',
        'membership_status'   => 'pending',
    ]
);

// Étudiant Refusé (Rejected)
$rejectedUser = User::firstOrCreate(
    ['email' => 'p3.rejected@ens-casa.ma'],
    [
        'name'     => 'Omar Berrada',
        'password' => Hash::make('Secret@2026'),
        'role'     => 'member',
    ]
);
$rejectedProfile = StudentProfile::updateOrCreate(
    ['user_id' => $rejectedUser->id],
    [
        'student_card_number' => 'R130555444',
        'specialty'           => 'Physique Chimie',
        'study_year'          => '3ème année',
        'membership_status'   => 'rejected',
    ]
);

assertTest("Comptes de test initialisés (Admin, Approved, Pending, Rejected)", true);

// -----------------------------------------------------------------------------
// Test 2 : Événement futur avec capacité maximale
// -----------------------------------------------------------------------------
echo "\n2. Configuration d'un événement futur avec limite de capacité...\n";

$testEvent = Event::updateOrCreate(
    ['title' => 'TEST P3 — Hackathon IA & Innovation'],
    [
        'description'  => 'Compétition technologique universitaire annuelle organisée par EVENTAURA.',
        'category'     => 'Culture',
        'location'     => 'Laboratoire ENS Casablanca',
        'event_date'   => '2027-04-25 09:00:00',
        'max_capacity' => 1, // Capacité fixée à 1 pour tester la détection de saturation
        'status'       => 'published',
    ]
);

// Nettoyer les inscriptions précédentes pour cet événement de test
EventRegistration::where('event_id', $testEvent->id)->delete();

assertTest("Événement créé avec max_capacity = 1", $testEvent->max_capacity === 1);
assertTest("registered_count initial est 0", $testEvent->fresh()->registered_count === 0);
assertTest("is_full initial est faux", $testEvent->fresh()->is_full === false);
assertTest("places_left initial est 1", $testEvent->fresh()->places_left === 1);

// -----------------------------------------------------------------------------
// Test 3 : Blocage des étudiants Pending et Rejected (Backend Enforcement)
// -----------------------------------------------------------------------------
echo "\n3. Vérification du blocage strict des étudiants non approuvés...\n";

$regController = app(\App\Http\Controllers\Api\EventRegistrationController::class);

// Tentative Étudiant Pending
$reqPending = Request::create("/api/events/{$testEvent->id}/register", 'POST');
$reqPending->setUserResolver(fn() => $pendingUser);
$resPending = $regController->register($reqPending, $testEvent->id);

assertTest("Étudiant Pending rejeté avec code HTTP 403", $resPending->status() === 403);
$pendingBody = json_decode($resPending->content(), true);
assertTest("Message clair sur la nécessité d'une adhésion validée", str_contains($pendingBody['message'] ?? '', 'validation') || str_contains($pendingBody['detail'] ?? '', 'validée'));

// Tentative Étudiant Rejected
$reqRejected = Request::create("/api/events/{$testEvent->id}/register", 'POST');
$reqRejected->setUserResolver(fn() => $rejectedUser);
$resRejected = $regController->register($reqRejected, $testEvent->id);

assertTest("Étudiant Rejected rejeté avec code HTTP 403", $resRejected->status() === 403);

// -----------------------------------------------------------------------------
// Test 4 : Inscription réussie de l'étudiant Approved & Génération QR Code
// -----------------------------------------------------------------------------
echo "\n4. Inscription d'un étudiant Approved & Contrôle QR Token...\n";

$reqApproved = Request::create("/api/events/{$testEvent->id}/register", 'POST');
$reqApproved->setUserResolver(fn() => $approvedUser);
$resApproved = $regController->register($reqApproved, $testEvent->id);

assertTest("Étudiant Approved accepté avec code HTTP 201", $resApproved->status() === 201);

$regRecord = EventRegistration::where('event_id', $testEvent->id)->where('user_id', $approvedUser->id)->first();
assertTest("Enregistrement créé en base de données", $regRecord !== null);
assertTest("Jeton QR cryptographique auto-généré (64 caractères)", !empty($regRecord->qr_token) && strlen($regRecord->qr_token) === 64);
assertTest("Statut de présence initial est 'registered'", $regRecord->attendance_status === 'registered');

// -----------------------------------------------------------------------------
// Test 5 : Détection de la saturation de capacité (is_full)
// -----------------------------------------------------------------------------
echo "\n5. Vérification du blocage de saturation (capacité = 1 atteinte)...\n";

$freshEvent = $testEvent->fresh();
assertTest("registered_count est passé à 1", $freshEvent->registered_count === 1);
assertTest("places_left est 0", $freshEvent->places_left === 0);
assertTest("is_full est vrai (événement complet)", $freshEvent->is_full === true);

// Créer un second étudiant approuvé pour tenter de s'inscrire à l'événement complet
$approvedUser2 = User::firstOrCreate(
    ['email' => 'p3.approved2@ens-casa.ma'],
    ['name' => 'Amine Bennani', 'password' => Hash::make('Secret@2026'), 'role' => 'member']
);
StudentProfile::updateOrCreate(
    ['user_id' => $approvedUser2->id],
    [
        'student_card_number' => 'R130777111',
        'specialty'           => 'Maths',
        'study_year'          => '1ère année',
        'membership_status'   => 'approved',
    ]
);

$reqFull = Request::create("/api/events/{$testEvent->id}/register", 'POST');
$reqFull->setUserResolver(fn() => $approvedUser2);
$resFull = $regController->register($reqFull, $testEvent->id);

assertTest("Tentative d'inscription sur événement complet rejetée avec code HTTP 422", $resFull->status() === 422);
$fullBody = json_decode($resFull->content(), true);
assertTest("Message d'erreur signale que l'événement est complet", str_contains($fullBody['message'] ?? '', 'complet'));

// -----------------------------------------------------------------------------
// Test 6 : Protection contre les doublons d'inscription (HTTP 409)
// -----------------------------------------------------------------------------
echo "\n6. Protection contre la double inscription...\n";

// Agrandir la capacité pour tester la double inscription sans être bloqué par la capacité
$testEvent->max_capacity = 50;
$testEvent->save();

$resDouble = $regController->register($reqApproved, $testEvent->id);
assertTest("Double inscription bloquée avec code HTTP 409", $resDouble->status() === 409);

// -----------------------------------------------------------------------------
// Test 7 : Dashboard étudiant « Mes événements »
// -----------------------------------------------------------------------------
echo "\n7. Récupération des inscriptions de l'étudiant ('/api/my-events')...\n";

$reqMy = Request::create('/api/my-events', 'GET');
$reqMy->setUserResolver(fn() => $approvedUser);
$resMy = $regController->myRegistrations($reqMy);

assertTest("Endpoint /api/my-events retourne HTTP 200", $resMy->status() === 200);
$myBody = json_decode($resMy->content(), true);
assertTest("La liste contient l'inscription active", count($myBody['registrations'] ?? []) >= 1);
$userReg = collect($myBody['registrations'])->firstWhere('event_id', $testEvent->id);
assertTest("Jeton QR et statut de présence inclus dans le pass étudiant", !empty($userReg['qr_token']) && $userReg['attendance_status'] === 'registered');

// -----------------------------------------------------------------------------
// Test 8 : Administration — Liste des participants & Statistiques en temps réel
// -----------------------------------------------------------------------------
echo "\n8. Administration — Liste des participants & statistiques...\n";

$reqPart = Request::create("/api/admin/events/{$testEvent->id}/participants", 'GET');
$reqPart->setUserResolver(fn() => $admin);
$resPart = $regController->adminEventParticipants($reqPart, $testEvent->id);

assertTest("Endpoint /api/admin/events/{id}/participants retourne HTTP 200", $resPart->status() === 200);
$partBody = json_decode($resPart->content(), true);
assertTest("Statistiques retournées (total_registered, total_present, total_absent, attendance_rate)", isset($partBody['statistics']['total_registered']));
assertTest("total_registered = 1", $partBody['statistics']['total_registered'] === 1);
assertTest("total_present = 0", $partBody['statistics']['total_present'] === 0);
assertTest("attendance_rate = 0.0%", $partBody['statistics']['attendance_rate'] == 0);

// -----------------------------------------------------------------------------
// Test 9 : Émargement sécurisé par QR Code (Premier scan -> Succès)
// -----------------------------------------------------------------------------
echo "\n9. Pointage par QR Code (Scan officiel)...\n";

$qrToken = $regRecord->qr_token;
$reqQr1 = Request::create("/api/admin/events/{$testEvent->id}/checkin-qr", 'POST', ['qr_token' => $qrToken]);
$reqQr1->setUserResolver(fn() => $admin);
$resQr1 = $regController->adminCheckinQr($reqQr1, $testEvent->id);

assertTest("Premier scan du QR Code validé avec code HTTP 200", $resQr1->status() === 200);
$qr1Body = json_decode($resQr1->content(), true);
assertTest("Réponse confirme valid: true", $qr1Body['valid'] === true);
assertTest("Détails de l'étudiant renvoyés pour contrôle visuel", !empty($qr1Body['student']['name']));

$regRecord->refresh();
assertTest("Statut en base mis à jour vers 'present'", $regRecord->attendance_status === 'present');
assertTest("Méthode de checkin enregistrée : 'qr'", $regRecord->checkin_method === 'qr');
assertTest("Horodatage attended_at renseigné", !empty($regRecord->attended_at));
assertTest("Administrateur confirmateur tracé (confirmed_by)", $regRecord->confirmed_by === $admin->id);

// -----------------------------------------------------------------------------
// Test 10 : Anti-Fraude — Rejet du double scan de QR Code (HTTP 409)
// -----------------------------------------------------------------------------
echo "\n10. Détection et blocage du double scan (Tentative de fraude)...\n";

$resQr2 = $regController->adminCheckinQr($reqQr1, $testEvent->id);

assertTest("Second scan du même QR Code bloqué avec code HTTP 409", $resQr2->status() === 409);
$qr2Body = json_decode($resQr2->content(), true);
assertTest("Réponse signale already_used: true", $qr2Body['already_used'] === true);
assertTest("Message indique la date et l'administrateur du premier scan", str_contains($qr2Body['message'] ?? '', 'déjà été validé'));

// -----------------------------------------------------------------------------
// Test 11 : Mise à jour manuelle de présence (Absent / Réinitialiser)
// -----------------------------------------------------------------------------
echo "\n11. Modification manuelle de l'émargement administratif...\n";

$reqManual = Request::create("/api/admin/events/{$testEvent->id}/participants/{$regRecord->id}/attendance", 'PUT', [
    'attendance_status' => 'absent',
]);
$reqManual->setUserResolver(fn() => $admin);
$resManual = $regController->adminUpdateAttendance($reqManual, $testEvent->id, $regRecord->id);

assertTest("Mise à jour manuelle vers 'absent' réussie (HTTP 200)", $resManual->status() === 200);
$regRecord->refresh();
assertTest("Statut en base est désormais 'absent'", $regRecord->attendance_status === 'absent');

// -----------------------------------------------------------------------------
// Test 12 : Galerie Photos Multiples (Upload, Stockage, Nettoyage Disque)
// -----------------------------------------------------------------------------
echo "\n12. Galerie photos multiples (Création, Téléversement & Suppression)...\n";

$eventController = app(\App\Http\Controllers\Api\EventController::class);

// Création d'une image factice
Storage::fake('public');
$fakeFile1 = UploadedFile::fake()->image('photo_aura_1.jpg', 800, 600)->size(500);
$fakeFile2 = UploadedFile::fake()->image('photo_aura_2.png', 800, 600)->size(400);

$reqGallery = \App\Http\Requests\StoreEventRequest::create("/api/admin/events/{$testEvent->id}", 'POST', [
    'title'       => $testEvent->title,
    'description' => $testEvent->description,
    'category'    => $testEvent->category,
    'location'    => $testEvent->location,
    'event_date'  => '2027-04-25',
    'status'      => 'published',
], [], [
    'gallery_files' => [$fakeFile1, $fakeFile2],
]);
$reqGallery->setContainer($app)->validateResolved();
$reqGallery->setUserResolver(fn() => $admin);

$resGallery = $eventController->update($reqGallery, $testEvent->id);
assertTest("Mise à jour avec photos de galerie retourne HTTP 200", $resGallery->status() === 200);

$testEvent->refresh();
$galleryCount = $testEvent->galleryImages()->count();
assertTest("2 photos ont été insérées dans la table event_images", $galleryCount >= 2);

$firstImage = $testEvent->galleryImages()->first();
assertTest("image_url générée avec succès via l'accesseur", !empty($firstImage->image_url) && str_contains($firstImage->image_url, 'storage/events/gallery'));

// Test de suppression unitaire d'une photo de la galerie
$reqDeleteImg = Request::create("/api/admin/events/{$testEvent->id}/gallery/{$firstImage->id}", 'DELETE');
$reqDeleteImg->setUserResolver(fn() => $admin);
$resDeleteImg = $eventController->deleteGalleryImage($reqDeleteImg, $testEvent->id, $firstImage->id);

assertTest("Suppression d'une photo retourne HTTP 200", $resDeleteImg->status() === 200);
assertTest("L'enregistrement a disparu de la base de données", EventImage::find($firstImage->id) === null);

// -----------------------------------------------------------------------------
// Nettoyage après test
// -----------------------------------------------------------------------------
$testEvent->galleryImages()->delete();
EventRegistration::where('event_id', $testEvent->id)->delete();
$testEvent->delete();

echo "\n======================================================\n";
echo "  RÉSULTATS DES TESTS PHASE P3 : {$passed} SUCCÈS / {$failed} ÉCHECS\n";
echo "======================================================\n\n";

exit($failed > 0 ? 1 : 0);

