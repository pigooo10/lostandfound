<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\LostItemController;
use App\Http\Controllers\FoundItemController;

Route::get('/lost-items',[LostItemController::class,'index']);
Route::get('/found-items',[FoundItemController::class,'index']);
Route::get('/{any}', function () {
    return view('app');
})->where('any', '.*');