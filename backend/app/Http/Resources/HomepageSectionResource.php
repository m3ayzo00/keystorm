<?php

namespace App\Http\Resources;

use App\Models\HomepageSection;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin HomepageSection */
class HomepageSectionResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'block' => $this->block->value,
            'title' => $this->title,
            'subtitle' => $this->subtitle,
        ];
    }
}
