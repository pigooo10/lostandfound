<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\FoundItem;

class Claim extends Model
{
    use HasFactory;

    protected $fillable = [
        'found_item_id',
        'cs_name',
        'customer_name',
        'customer_phone',
        'claim_date',
        'proof_photo'
    ];

    public function foundItem()
    {
        return $this->belongsTo(FoundItem::class,'found_item_id');
    }
}