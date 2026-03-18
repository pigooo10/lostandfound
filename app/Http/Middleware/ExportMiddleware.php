<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ExportMiddleware
{
    /**
     * Mengizinkan user dengan role 'admin' atau 'management' untuk export data.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user || !in_array($user->role, ['admin', 'management'])) {
            return response()->json([
                'message' => 'Akses ditolak. Hanya admin dan management yang dapat mengekspor data.'
            ], 403);
        }

        return $next($request);
    }
}
