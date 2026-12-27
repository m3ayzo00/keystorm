<?php

namespace App\Models;

use App\Enums\HomepageBlock;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/** @property HomepageBlock $block */
#[Fillable(['block', 'title', 'subtitle', 'item_limit', 'position', 'is_active'])]
class HomepageSection extends Model
{
    protected function casts(): array
    {
        return ['block' => HomepageBlock::class, 'is_active' => 'boolean'];
    }
}
