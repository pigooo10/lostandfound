<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\FoundItem;

class LostItem extends Model
{
    use HasFactory;

    protected $fillable = [
        'item_name',
        'category',
        'description',
        'found_location',
        'cs_input_name',
        'vehicle_number',
        'pelapor_name',
        'nik_pelapor',
        'jabatan',
        'photo'
    ];

    public function foundItem()
    {
        return $this->hasOne(FoundItem::class);
    }
}