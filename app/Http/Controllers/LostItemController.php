<?php

namespace App\Http\Controllers;

use App\Models\LostItem;
use App\Models\FoundItem;
use Illuminate\Http\Request;

class LostItemController extends Controller
{
    /**
     * Menampilkan halaman form input Lost Item
     */
    public function index()
    {
        $items = LostItem::latest()->get();
        return view('lost_items.index', compact('items'));
    }

    /**
     * Menyimpan data Lost Item lalu otomatis membuat Found Item
     */
    public function store(Request $request)
{
    $request->validate([
        'item_name' => 'required|string|max:255',
        'photo' => 'nullable|image|mimes:jpg,jpeg,png|max:2048'
    ]);

    $photoPath = null;

    if($request->hasFile('photo')){
        $photoPath = $request->file('photo')->store('lost_items','public');
    }

    $lostItem = LostItem::create([
        'item_name' => $request->item_name,
        'category' => $request->category,
        'description' => $request->description,
        'found_location' => $request->found_location,
        'vehicle_number' => $request->vehicle_number,
        'pelapor_name' => $request->pelapor_name,
        'photo' => $photoPath
    ]);

    FoundItem::create([
        'lost_item_id' => $lostItem->id,
        'item_name' => $lostItem->item_name,
        'category' => $lostItem->category,
        'description' => $lostItem->description,
        'found_location' => $lostItem->found_location,
        'vehicle_number' => $lostItem->vehicle_number,
        'pelapor_name' => $lostItem->pelapor_name,
        'photo' => $photoPath,
        'status' => 'Available'
    ]);

    return redirect()->back()->with('success','Item recorded successfully');
}
}