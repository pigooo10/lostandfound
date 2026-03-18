<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FoundItem;
use Illuminate\Http\Request;

class FoundItemApiController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->search;

        $items = FoundItem::when($search, function ($query) use ($search) {
            $query->where('item_name','like',"%$search%")
                  ->orWhere('vehicle_number','like',"%$search%");
        })
        ->latest()
        ->paginate(5);

        return response()->json($items);
    }
}