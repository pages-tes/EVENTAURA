<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SuperAdminMiddleware
{
    /**
     * Vérifie que l'utilisateur authentifié est un Super Administrateur.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || !$user->isSuperAdmin()) {
            return response()->json([
                'message' => 'Accès interdit. Privilèges de Super Administrateur requis.',
            ], 403);
        }

        return $next($request);
    }
}

