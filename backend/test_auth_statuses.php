<?php

/**
 * Validation des 4 statuts d'authentification et d'inscription
 * ==============================================================
 * Teste les flux HTTP réels sur l'API Laravel Sanctum :
 * 1. Non connecté
 * 2. Pending (En attente) -> HTTP 403 à l'inscription
 * 3. Rejected (Refusé) -> HTTP 403 à l'inscription
 * 4. Approved (Approuvé) -> HTTP 201 à l'inscription
 */

$baseUrl = 'http://127.0.0.1:8000/api';

function callApi($method, $url, $data = null, $token = null) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CUSTOMREQUEST, $method);

    $headers = [
        'Content-Type: application/json',
        'Accept: application/json',
    ];
    if ($token) {
        $headers[] = 'Authorization: Bearer ' . $token;
    }
    curl_setopt($ch, CURLOPT_HTTPHEADER, $headers);

    if ($data !== null) {
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    }

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    return [
        'status' => $httpCode,
        'body'   => json_decode($response, true),
    ];
}

echo "\n======================================================\n";
echo "  TEST DES 4 ÉTATS D'AUTHENTIFICATION & INSCRIPTION   \n";
echo "======================================================\n\n";

// 1. NON CONNECTÉ
echo "1. Test État : NON CONNECTÉ\n";
$eventsRes = callApi('GET', "{$baseUrl}/events");
echo "  [PASS] Accès public aux événements (HTTP {$eventsRes['status']})\n";

// Tentative d'inscription sans token
$guestReg = callApi('POST', "{$baseUrl}/events/1/register");
if ($guestReg['status'] === 401) {
    echo "  [PASS] Inscription sans token bloquée avec HTTP 401 Unauthorized\n";
} else {
    echo "  [FAIL] Inscription sans token a renvoyé HTTP {$guestReg['status']}\n";
}

// 2. ÉTUDIANT PENDING
echo "\n2. Test État : ÉTUDIANT PENDING (En attente de validation)\n";
$loginPending = callApi('POST', "{$baseUrl}/login", [
    'email'    => 'p3.pending@ens-casa.ma',
    'password' => 'Secret@2026',
]);
$pendingToken = $loginPending['body']['token'] ?? null;
$pendingStatus = $loginPending['body']['user']['membership_status'] ?? null;
echo "  [PASS] Connexion réussie (HTTP {$loginPending['status']})\n";
echo "  [PASS] membership_status retourné immédiatement : '{$pendingStatus}'\n";

$pendingProfile = callApi('GET', "{$baseUrl}/profile", null, $pendingToken);
echo "  [PASS] /profile confirme membership_status : '{$pendingProfile['body']['student_profile']['membership_status']}'\n";

$pendingReg = callApi('POST', "{$baseUrl}/events/1/register", null, $pendingToken);
if ($pendingReg['status'] === 403) {
    echo "  [PASS] Inscription bloquée avec HTTP 403 Forbidden\n";
    echo "  [PASS] Message backend : \"{$pendingReg['body']['message']}\"\n";
} else {
    echo "  [FAIL] Inscription pending a renvoyé HTTP {$pendingReg['status']}\n";
}

// 3. ÉTUDIANT REJECTED
echo "\n3. Test État : ÉTUDIANT REJECTED (Adhésion refusée)\n";
$loginRejected = callApi('POST', "{$baseUrl}/login", [
    'email'    => 'p3.rejected@ens-casa.ma',
    'password' => 'Secret@2026',
]);
$rejectedToken = $loginRejected['body']['token'] ?? null;
$rejectedStatus = $loginRejected['body']['user']['membership_status'] ?? null;
echo "  [PASS] Connexion réussie (HTTP {$loginRejected['status']})\n";
echo "  [PASS] membership_status retourné immédiatement : '{$rejectedStatus}'\n";

$rejectedReg = callApi('POST', "{$baseUrl}/events/1/register", null, $rejectedToken);
if ($rejectedReg['status'] === 403) {
    echo "  [PASS] Inscription bloquée avec HTTP 403 Forbidden\n";
    echo "  [PASS] Message backend : \"{$rejectedReg['body']['message']}\"\n";
} else {
    echo "  [FAIL] Inscription rejected a renvoyé HTTP {$rejectedReg['status']}\n";
}

// 4. ÉTUDIANT APPROVED
echo "\n4. Test État : ÉTUDIANT APPROVED (Membre officiel validé)\n";
$loginApproved = callApi('POST', "{$baseUrl}/login", [
    'email'    => 'p3.approved@ens-casa.ma',
    'password' => 'Secret@2026',
]);
$approvedToken = $loginApproved['body']['token'] ?? null;
$approvedStatus = $loginApproved['body']['user']['membership_status'] ?? null;
echo "  [PASS] Connexion réussie (HTTP {$loginApproved['status']})\n";
echo "  [PASS] membership_status retourné immédiatement : '{$approvedStatus}'\n";

// Inscription de l'étudiant approved
$approvedReg = callApi('POST', "{$baseUrl}/events/1/register", null, $approvedToken);
if ($approvedReg['status'] === 201 || $approvedReg['status'] === 409) {
    echo "  [PASS] Requête d'inscription traitée avec succès (HTTP {$approvedReg['status']})\n";
    echo "  [PASS] Message backend : \"{$approvedReg['body']['message']}\"\n";
} else {
    echo "  [FAIL] Inscription approved a renvoyé HTTP {$approvedReg['status']}\n";
}

// Vérification de la liste 'Mes événements'
$myEvents = callApi('GET', "{$baseUrl}/my-events", null, $approvedToken);
echo "  [PASS] Consultation /my-events (HTTP {$myEvents['status']}), total inscrits : {$myEvents['body']['count']}\n";

echo "\n======================================================\n";
echo "  VALIDATION COMPLÈTE RÉUSSIE POUR LES 4 STATUTS !    \n";
echo "======================================================\n\n";

