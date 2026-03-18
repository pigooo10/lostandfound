<?php

namespace App\Http\Controllers;

use App\Models\FoundItem;
use App\Models\Claim;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use App\Exports\FoundItemsExport;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;

class FoundItemController extends Controller
{
    public function index()
    {
        return view('found_items.index');
    }

    public function apiIndex(Request $request)
    {
        // Auto cancel barang yang belum di claim > 90 hari
        FoundItem::where('status', 'Available')
            ->where('created_at', '<=', now()->subDays(90))
            ->update(['status' => 'Canceled']);

        $search   = $request->search;
        $category = $request->category;
        $date     = $request->date;
        $status   = $request->status;

        $items = FoundItem::with('claim')

            ->when($search, function ($query) use ($search) {
                $query->where('item_name', 'like', "%$search%")
                      ->orWhere('vehicle_number', 'like', "%$search%");
            })

            ->when($category, function ($query) use ($category) {
                $query->where('category', $category);
            })

            ->when($date, function ($query) use ($date) {
                $query->whereDate('created_at', $date);
            })

            ->when($status, function ($query) use ($status) {
                $query->where('status', $status);
            })

            ->orderBy('created_at', 'desc')
            ->paginate(5);

        return response()->json($items);
    }

    public function storeClaim(Request $request)
    {
        $itemStatus = FoundItem::where('id', $request->found_item_id)->value('status');

        $rules = [
            'found_item_id'   => 'required',
            'cs_name'         => 'required',
            'customer_name'   => 'required',
            'customer_phone'  => 'required',
            'claim_date'      => 'required|date',
        ];

        if ($itemStatus !== 'Canceled') {
            $rules['proof_photo'] = 'required|image|mimes:jpg,jpeg,png|max:2048';
        } else {
            $rules['proof_photo'] = 'nullable|image|mimes:jpg,jpeg,png|max:2048';
        }

        $request->validate($rules);

        $photoPath = null;
        if ($request->hasFile('proof_photo')) {
            $photoPath = $request->file('proof_photo')->store('claim_proofs', 'public');
        }

        $claim = Claim::create([
            'found_item_id'   => $request->found_item_id,
            'cs_name'         => $request->cs_name,
            'customer_name'   => $request->customer_name,
            'customer_phone'  => $request->customer_phone,
            'claim_date'      => $request->claim_date,
            'proof_photo'     => $photoPath
        ]);

        $item = FoundItem::findOrFail($request->found_item_id);

        if ($item->status !== "Canceled") {
            $item->status = "Claimed";
            $item->save();
        }

        $user = $request->user();
        if ($user) {
            if ($item->status === "Canceled") {
                ActivityLog::create([
                    'user_id'     => $user->id,
                    'user_name'   => $user->username,
                    'action_type' => 'CLAIM_BARANG',
                    'description' => "Menyimpan data penerima/pemroses untuk barang Canceled '{$item->item_name}'.",
                ]);
            } else {
                ActivityLog::create([
                    'user_id'     => $user->id,
                    'user_name'   => $user->username,
                    'action_type' => 'CLAIM_BARANG',
                    'description' => "Melakukan claim untuk barang '{$item->item_name}' atas nama customer '{$request->customer_name}'.",
                ]);
            }
        }

        return response()->json([
            "message" => "Barang berhasil di claim",
            "claim"   => $claim
        ]);
    }

    // ====================== EXPORT EXCEL (HANYA FILTERED) ======================
    public function exportExcel(Request $request)
    {
        // Auto cancel barang yang belum di claim > 90 hari
        FoundItem::where('status', 'Available')
            ->where('created_at', '<=', now()->subDays(90))
            ->update(['status' => 'Canceled']);

        $search   = $request->search;
        $category = $request->category;
        $date     = $request->date;
        $status   = $request->status;

        $items = FoundItem::with('claim')

            ->when($search, function ($query) use ($search) {
                $query->where('item_name', 'like', "%$search%")
                      ->orWhere('vehicle_number', 'like', "%$search%");
            })

            ->when($category, function ($query) use ($category) {
                $query->where('category', $category);
            })

            ->when($date, function ($query) use ($date) {
                $query->whereDate('created_at', $date);
            })

            ->when($status, function ($query) use ($status) {
                $query->where('status', $status);
            })

            ->orderBy('created_at', 'desc')
            ->get();   // ambil SEMUA data yang match filter

        $user = $request->user();
        if ($user) {
            ActivityLog::create([
                'user_id'     => $user->id,
                'user_name'   => $user->username,
                'action_type' => 'EXPORT_EXCEL',
                'description' => "Melakukan export data Found Items (filtered) ke format Excel.",
            ]);
        }

        return Excel::download(
            new FoundItemsExport($items),   // kirim data filtered
            'laporan_found_items_' . now()->format('Ymd_His') . '.xlsx'
        );
    }

    // ====================== EXPORT PDF (HANYA FILTERED) ======================
    public function exportPDF(Request $request)
    {
        // Auto cancel barang yang belum di claim > 90 hari
        FoundItem::where('status', 'Available')
            ->where('created_at', '<=', now()->subDays(90))
            ->update(['status' => 'Canceled']);

        $search   = $request->search;
        $category = $request->category;
        $date     = $request->date;
        $status   = $request->status;

        $items = FoundItem::with('claim')

            ->when($search, function ($query) use ($search) {
                $query->where('item_name', 'like', "%$search%")
                      ->orWhere('vehicle_number', 'like', "%$search%");
            })

            ->when($category, function ($query) use ($category) {
                $query->where('category', $category);
            })

            ->when($date, function ($query) use ($date) {
                $query->whereDate('created_at', $date);
            })
            
            ->when($status, function ($query) use ($status) {
                $query->where('status', $status);
            })

            ->orderBy('created_at', 'desc')
            ->get();

        $user = $request->user();
        if ($user) {
            ActivityLog::create([
                'user_id'     => $user->id,
                'user_name'   => $user->username,
                'action_type' => 'EXPORT_PDF',
                'description' => "Melakukan export data Found Items (filtered) ke format PDF.",
            ]);
        }

        $pdf = Pdf::loadView('found_items_pdf', compact('items'))->setPaper('a4', 'landscape');

        return $pdf->download('laporan_found_items_' . now()->format('Ymd_His') . '.pdf');
    }

    // ====================== EXPORT INVOICE CANCELED ======================
    public function exportInvoiceCanceled(Request $request, $id)
    {
        $item = FoundItem::findOrFail($id);

        $cs_claim_name = $request->query('cs_claim_name', '-');
        $hp_pelapor = $request->query('hp_pelapor', '-');

        $user = $request->user();
        if ($user) {
            ActivityLog::create([
                'user_id'     => $user->id,
                'user_name'   => $user->username,
                'action_type' => 'EXPORT_PDF',
                'description' => "Mencetak Invoice Canceled untuk barang '{$item->item_name}'.",
            ]);
        }

        $pdf = Pdf::loadView('invoice_canceled_pdf', compact('item', 'cs_claim_name', 'hp_pelapor'))
            ->setPaper('a4', 'portrait');

        // Clean filename: remove special chars and spaces
        $sanitizedName = preg_replace('/[^A-Za-z0-9\-]/', '_', $hp_pelapor);
        if(empty($sanitizedName)) {
            $sanitizedName = "Umum";
        }
        $filename = "INVOICE Pemberian Barang Hilang_" . $sanitizedName . ".pdf";

        return $pdf->download($filename);
    }

    public function resetItems(Request $request)
    {
        $request->validate([
            'item_ids'   => 'required|array',
            'item_ids.*' => 'exists:found_items,id'
        ]);

        $items = FoundItem::whereIn('id', $request->item_ids)->get();

        foreach ($items as $item) {
            if ($item->status !== 'Available') {
                Claim::where('found_item_id', $item->id)->delete();
                $item->status = 'Available';
                $item->save();

                $user = $request->user();
                if ($user) {
                    ActivityLog::create([
                        'user_id'     => $user->id,
                        'user_name'   => $user->username,
                        'action_type' => 'RESET_BARANG',
                        'description' => "Melakukan reset status barang '{$item->item_name}' kembali menjadi Available.",
                    ]);
                }
            }
        }

        return response()->json(['message' => 'Barang berhasil direset']);
    }
}