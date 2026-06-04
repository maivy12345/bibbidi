<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            StoreDataSeeder::class,   // import dữ liệu mẫu cho admin
        ]);
    }
}
