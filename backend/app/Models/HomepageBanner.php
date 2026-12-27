<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['eyebrow', 'title', 'subtitle', 'cta_label', 'cta_url', 'image_path', 'position', 'is_active'])]
class HomepageBanner extends Model
{
    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }
}
