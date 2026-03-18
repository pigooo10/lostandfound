<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use Illuminate\Http\Request;

class ActivityLogController extends Controller
{
    public function index(Request $request)
    {
        // Allowed for admin and management only (auth.user level)
        // Since auth.user is admin, user, management, we must check further
        $user = auth()->user();
        
        if (!in_array($user->role, ['admin', 'management'])) {
            return response()->json(['message' => 'Unauthorized. Admin and Management only.'], 403);
        }

        $query = ActivityLog::query();

        if ($request->action_type) {
            $query->where('action_type', $request->action_type);
        }

        // Return latest logs first
        $logs = $query->orderBy('created_at', 'desc')->paginate(10);

        return response()->json($logs);
    }
}
