<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class InputMiddleware
{
    /**
     * Mengizinkan user dengan role 'admin' atau 'user' untuk input data.
     * Management (view-only) tidak diizinkan.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || !in_array($user->role, ['admin', 'user'])) {
            return response()->json([
                'message' => 'Akses ditolak. Anda tidak memiliki izin untuk menginput data.'
            ], 403);
        }

        return $next($request);
    }
}
