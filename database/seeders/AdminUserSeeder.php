<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AdminUserSeeder extends Seeder
{
    /**
     * Buat akun admin default.
     */
    public function run(): void
    {
        // Cek apakah admin sudah ada, jika belum baru buat
        User::updateOrCreate(
        ['username' => 'admin'],
        [
            'name' => 'Administrator',
            'username' => 'admin',
            'email' => 'admin@lostfound.com',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
        ]
        );

        // Buat akun petugas default
        User::updateOrCreate(
        ['username' => 'petugas'],
        [
            'name' => 'Petugas',
            'username' => 'petugas',
            'email' => 'petugas@lostfound.com',
            'password' => Hash::make('petugas123'),
            'role' => 'user',
        ]
        );

        // Buat akun manajer default
        User::updateOrCreate(
        ['username' => 'manajer'],
        [
            'name' => 'Manajer',
            'username' => 'manajer',
            'email' => 'manajer@lostfound.com',
            'password' => Hash::make('manajer123'),
            'role' => 'management',
        ]
        );

        // Buat akun viego (admin)
        User::updateOrCreate(
        ['username' => 'viego'],
        [
            'name' => 'Viego',
            'username' => 'viego',
            'email' => 'viego@lostfound.com',
            'password' => Hash::make('viego123'),
            'role' => 'admin',
        ]
        );

        // Buat akun fajar (user)
        User::updateOrCreate(
        ['username' => 'fajar'],
        [
            'name' => 'Fajar',
            'username' => 'fajar',
            'email' => 'fajar@lostfound.com',
            'password' => Hash::make('fajar123'),
            'role' => 'user',
        ]
        );
    }
}
