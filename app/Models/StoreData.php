<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StoreData extends Model
{
    protected $table = 'store_data';

    protected $fillable = ['user_id', 'data'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function getStateAttribute(): array
    {
        $raw = json_decode($this->data ?: '{}', true);
        return array_merge([
            'products'   => [],
            'customers'  => [],
            'orders'     => [],
            'batches'    => [],
            'promotions' => [],
        ], is_array($raw) ? $raw : []);
    }
}
