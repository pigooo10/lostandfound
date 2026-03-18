<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FoundItemController;
use App\Http\Controllers\AuthController;
use App\Models\LostItem;
use App\Models\FoundItem;
use App\Models\Claim;
use App\Models\ActivityLog;
use App\Http\Controllers\ActivityLogController;

/*
|--------------------------------------------------------------------------
| PUBLIC ROUTES (tidak butuh login)
|--------------------------------------------------------------------------
*/

Route::post('/login',  [AuthController::class, 'login']);
Route::get('/login', function() {
    return response()->json(['message' => 'Unauthenticated.'], 401);
})->name('login');

Route::get('/statistics', function () {
    $total     = FoundItem::count();
    $available = FoundItem::where('status', 'AVAILABLE')->count();
    $claimed   = FoundItem::where('status', 'CLAIMED')->count();

    return response()->json([
        'total_items' => $total,
        'unclaimed'   => $available,
        'claimed'     => $claimed
    ]);
});

/*
|--------------------------------------------------------------------------
| PROTECTED — Semua role (admin, user, management)
| auth.user = admin | user | management
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'auth.user'])->group(function () {

    Route::get('/me',      [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/found-items', [FoundItemController::class, 'apiIndex']);
    
    // LOGS (Admin & Management)
    Route::get('/logs', [ActivityLogController::class, 'index']);
});

/*
|--------------------------------------------------------------------------
| PROTECTED — Input data (admin + user saja, BUKAN management)
| auth.input = admin | user
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'auth.input'])->group(function () {

    Route::post('/claim', [FoundItemController::class, 'storeClaim']);
    Route::get('/invoice-canceled/{id}', [FoundItemController::class, 'exportInvoiceCanceled']);

    Route::post('/lost-items', function (Request $request) {

        $request->validate([
            'item_name'       => 'required',
            'category'        => 'required',
            'found_location'  => 'required',
            'cs_input_name'   => 'nullable|string|max:255',
            'vehicle_number'  => 'nullable',
            'pelapor_name'    => 'nullable',
            'nik_pelapor'     => 'nullable',
            'jabatan'         => 'nullable|string|max:255',
            'photo'           => 'nullable|image|mimes:jpg,jpeg,png|max:2048'
        ]);

        $photoPath = null;

        if ($request->hasFile('photo')) {
            $photoPath = $request->file('photo')->store('lost_items', 'public');
        }

        $lost = LostItem::create([
            'item_name'      => $request->item_name,
            'category'       => $request->category,
            'found_location' => $request->found_location,
            'cs_input_name'  => $request->cs_input_name,
            'vehicle_number' => $request->vehicle_number,
            'pelapor_name'   => $request->pelapor_name,
            'nik_pelapor'    => $request->nik_pelapor,
            'jabatan'        => $request->jabatan,
            'photo'          => $photoPath
        ]);

        FoundItem::create([
            'lost_item_id'   => $lost->id,
            'item_name'      => $request->item_name,
            'category'       => $request->category,
            'found_location' => $request->found_location,
            'cs_input_name'  => $request->cs_input_name,
            'vehicle_number' => $request->vehicle_number,
            'pelapor_name'   => $request->pelapor_name,
            'nik_pelapor'    => $request->nik_pelapor,
            'jabatan'        => $request->jabatan,
            'photo'          => $photoPath,
            'status'         => 'AVAILABLE'
        ]);

        $user = $request->user();
        ActivityLog::create([
            'user_id'     => $user->id,
            'user_name'   => $user->username,
            'action_type' => 'INPUT_BARANG',
            'description' => "Menginput barang lost items '{$request->item_name}' di lokasi '{$request->found_location}'.",
        ]);

        return response()->json([
            'message' => 'Lost item berhasil ditambahkan'
        ]);
    });
});

/*
|--------------------------------------------------------------------------
| PROTECTED — Export (admin + management)
| auth.export = admin | management
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'auth.export'])->group(function () {

    Route::get('/export-excel', [FoundItemController::class, 'exportExcel']);
    Route::get('/export-pdf',   [FoundItemController::class, 'exportPDF']);
});

/*
|--------------------------------------------------------------------------
| PROTECTED — Admin ONLY
|--------------------------------------------------------------------------
*/

Route::middleware(['auth:sanctum', 'admin'])->group(function () {

    Route::post('/found-items/reset', [FoundItemController::class, 'resetItems']);
    Route::delete('/found-items/all', function () {
        Claim::query()->delete();
        FoundItem::query()->delete();

        $user = request()->user();
        ActivityLog::create([
            'user_id'     => $user->id,
            'user_name'   => $user->username,
            'action_type' => 'HAPUS_SEMUA',
            'description' => "Menghapus SEMUA data di Found Items Center beserta Data Claim secara permanen.",
        ]);

        return response()->json(['message' => 'Semua data found items berhasil dihapus']);
    });
});