<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Admin account
        User::updateOrCreate(
            ['email' => 'admin@bibbidi.com'],
            [
                'name'     => 'Admin',
                'password' => Hash::make('password123'),
                'role'     => 'admin',
            ]
        );

        // Staff account
        User::updateOrCreate(
            ['email' => 'staff@bibbidi.com'],
            [
                'name'     => 'Nhân viên',
                'password' => Hash::make('password123'),
                'role'     => 'staff',
            ]
        );

        $this->command->info('✓ Đã tạo 2 tài khoản:');
        $this->command->info('  admin@bibbidi.com  / password123  (Admin)');
        $this->command->info('  staff@bibbidi.com  / password123  (Staff)');
    }
}
