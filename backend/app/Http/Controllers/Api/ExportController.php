<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StudentProfile;
use App\Services\ExportService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ExportController extends Controller
{
    protected ExportService $exportService;

    public function __construct(ExportService $exportService)
    {
        $this->exportService = $exportService;
    }

    /**
     * Exporte la liste des adhérents au format Excel (.xlsx) ou CSV (.csv).
     * GET /api/admin/export/members
     *
     * Paramètres :
     * - format : 'xlsx' | 'csv' (défaut 'xlsx')
     * - search : texte libre (nom, email, n° carte, spécialité, tél)
     * - membership_status : 'pending' | 'approved' | 'rejected' | 'all'
     * - specialty : nom de la filière
     * - study_year : année d'études
     */
    public function exportMembers(Request $request): StreamedResponse
    {
        $format = strtolower($request->input('format', 'xlsx'));
        if (!in_array($format, ['xlsx', 'csv'])) {
            $format = 'xlsx';
        }

        $query = StudentProfile::with('user:id,name,email,role');

        // Filtre par statut d'adhésion
        if ($request->filled('membership_status') && $request->membership_status !== 'all') {
            $query->where('membership_status', $request->membership_status);
        }

        // Filtre par spécialité / filière
        if ($request->filled('specialty') && $request->specialty !== 'all') {
            $query->where('specialty', $request->specialty);
        }

        // Filtre par année d'études
        if ($request->filled('study_year') && $request->study_year !== 'all') {
            $query->where('study_year', $request->study_year);
        }

        // Recherche textuelle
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

        $members = $query->orderBy('created_at', 'desc')->get();

        $timestamp = date('Y-m-d_Hi');
        if ($format === 'csv') {
            return $this->exportService->exportCsv($members, "adherents_eventaura_{$timestamp}.csv");
        }

        return $this->exportService->exportXlsx($members, "adherents_eventaura_{$timestamp}.xlsx");
    }
}

