<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\LostItem;
use App\Models\Claim;

class FoundItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'lost_item_id',
        'item_name',
        'category',
        'description',
        'found_location',
        'cs_input_name',
        'vehicle_number',
        'pelapor_name',
        'nik_pelapor',
        'jabatan',
        'photo',
        'status'
    ];

    public function lostItem()
    {
        return $this->belongsTo(LostItem::class);
    }

    public function claim()
    {
        return $this->hasOne(Claim::class, 'found_item_id');
    }
}