<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Claim;
use App\Models\FoundItem;

class ClaimController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'found_item_id' => 'required',
            'cs_name' => 'required',
            'customer_name' => 'required',
            'customer_phone' => 'required',
            'claim_date' => 'required|date',
            'proof_photo' => 'image|mimes:jpg,png,jpeg|max:2048'
        ]);

        $photoPath = null;

        if ($request->hasFile('proof_photo')) {
            $photoPath = $request->file('proof_photo')->store('claims','public');
        }

        Claim::create([
            'found_item_id' => $request->found_item_id,
            'cs_name' => $request->cs_name,
            'customer_name' => $request->customer_name,
            'customer_phone' => $request->customer_phone,
            'claim_date' => $request->claim_date,
            'proof_photo' => $photoPath
        ]);

        $item = FoundItem::find($request->found_item_id);
        $item->status = 'CLAIMED';
        $item->save();

        return redirect()->back()->with('success','Barang berhasil di claim');
    }
}