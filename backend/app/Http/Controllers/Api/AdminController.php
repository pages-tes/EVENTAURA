<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\StudentProfile;
use App\Models\Event;
use App\Models\ContactMessage;
use App\Models\Announcement;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    /**
     * Statistiques globales du tableau de bord d'administration.
     * GET /api/admin/stats
     */
    public function stats(): JsonResponse
    {
        // 1. Statistiques des adhérents
        $totalMembers = StudentProfile::count();
        $approvedMembers = StudentProfile::where('membership_status', 'approved')->count();
        $pendingMembers = StudentProfile::where('membership_status', 'pending')->count();
        $rejectedMembers = StudentProfile::where('membership_status', 'rejected')->count();

        // Répartition par spécialité (pour graphiques)
        $membersBySpecialty = StudentProfile::select('specialty', DB::raw('count(*) as count'))
            ->groupBy('specialty')
            ->orderBy('count', 'desc')
            ->take(6)
            ->get();

        // Répartition par année d'études
        $membersByYear = StudentProfile::select('study_year', DB::raw('count(*) as count'))
            ->groupBy('study_year')
            ->orderBy('count', 'desc')
            ->get();

        // 2. Statistiques des événements
        $totalEvents = Event::count();
        $publishedEvents = Event::where('status', 'published')->count();
        $draftEvents = Event::where('status', 'draft')->count();
        $cancelledEvents = Event::where('status', 'cancelled')->count();

        // Événements par catégorie
        $eventsByCategory = Event::select('category', DB::raw('count(*) as count'))
            ->groupBy('category')
            ->get();

        // 3. Statistiques des annonces
        $totalAnnouncements = Announcement::count();
        $publishedAnnouncements = Announcement::where('status', 'published')->count();

        // 4. Statistiques des messages de contact
        $totalMessages = ContactMessage::count();
        $newMessages = ContactMessage::whereIn('status', ['new', 'unread'])->count();
        $inProgressMessages = ContactMessage::whereIn('status', ['in_progress', 'read'])->count();
        $resolvedMessages = ContactMessage::whereIn('status', ['resolved', 'replied'])->count();

        // 5. Dernières inscriptions récentes (5 dernières)
        $recentMembers = StudentProfile::with('user:id,name,email,role')
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        // 6. Derniers messages reçus (5 derniers)
        $recentMessages = ContactMessage::orderBy('created_at', 'desc')
            ->take(5)
            ->get();

        // 7. Administrateurs
        $totalAdmins = User::where('role', 'admin')->count();
        $superAdminsCount = User::where('role', 'admin')->where('admin_level', 'super_admin')->count();
        $standardAdminsCount = User::where('role', 'admin')->where(function ($q) {
            $q->whereNull('admin_level')->orWhere('admin_level', 'admin');
        })->count();

        return response()->json([
            'members' => [
                'total'        => $totalMembers,
                'approved'     => $approvedMembers,
                'pending'      => $pendingMembers,
                'rejected'     => $rejectedMembers,
                'by_specialty' => $membersBySpecialty,
                'by_year'      => $membersByYear,
            ],
            'events' => [
                'total'        => $totalEvents,
                'published'    => $publishedEvents,
                'draft'        => $draftEvents,
                'cancelled'    => $cancelledEvents,
                'by_category'  => $eventsByCategory,
            ],
            'announcements' => [
                'total'     => $totalAnnouncements,
                'published' => $publishedAnnouncements,
            ],
            'messages' => [
                'total'       => $totalMessages,
                'new'         => $newMessages,
                'in_progress' => $inProgressMessages,
                'resolved'    => $resolvedMessages,
            ],
            'administrators' => [
                'total'       => $totalAdmins,
                'super_admin' => $superAdminsCount,
                'standard'    => $standardAdminsCount,
            ],
            'recent_members'  => $recentMembers,
            'recent_messages' => $recentMessages,
        ]);
    }
}
