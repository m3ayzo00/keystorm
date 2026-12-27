<?php

namespace Tests\Feature;

use App\Models\Offer;
use App\Models\Product;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class SearchTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        $games = [
            'Minecraft: Java & Bedrock Edition' => 990, 'Cyberpunk 2077' => 930, 'The Witcher 3: Wild Hunt' => 860, 'Mario Kart 8 Deluxe' => 900,
            'The Legend of Zelda: Tears of the Kingdom' => 920, 'God of War Ragnarök' => 890, 'Marvel\'s Spider-Man 2' => 840, 'Halo Infinite' => 660,
        ];
        foreach ($games as $title => $popularity) {
            Offer::factory()->for(Product::factory()->state(['title' => $title, 'popularity' => $popularity]))->stocked(1)->create();
        }
    }

    #[DataProvider('searches')]
    public function test_search_finds(string $term, string $title, bool $corrected): void
    {
        $this->getJson('/api/search?q='.urlencode($term))
            ->assertOk()
            ->assertJsonPath('data.0.title', $title)
            ->assertJsonPath('meta.corrected', $corrected);
    }

    /** @return array<string, array{string, string, bool}> */
    public static function searches(): array
    {
        return [
            'typo from the assignment' => ['Minecrft', 'Minecraft: Java & Bedrock Edition', true],
            'swapped letters' => ['cybrepunk', 'Cyberpunk 2077', true],
            'missing letter' => ['wicher', 'The Witcher 3: Wild Hunt', true],
            'typo plus correct word' => ['mraio kart', 'Mario Kart 8 Deluxe', true],
            'part of a word' => ['craft', 'Minecraft: Java & Bedrock Edition', false],
            'capitals' => ['CYBERPUNK', 'Cyberpunk 2077', false],
            'words in another order' => ['zelda legend', 'The Legend of Zelda: Tears of the Kingdom', false],
            'without the accent' => ['ragnarok', 'God of War Ragnarök', false],
            'with the accent' => ['Ragnarök', 'God of War Ragnarök', false],
            'without apostrophe and dash' => ['marvels spider man', 'Marvel\'s Spider-Man 2', false],
        ];
    }

    #[DataProvider('hopelessSearches')]
    public function test_nonsense_finds_nothing(string $term): void
    {
        $this->getJson('/api/search?q='.urlencode($term))->assertOk()->assertJsonCount(0, 'data');
        $this->getJson('/api/products?q='.urlencode($term))->assertOk()->assertJsonPath('meta.total', 0);
    }

    /** @return array<string, array{string}> */
    public static function hopelessSearches(): array
    {
        return ['random letters' => ['qwxzvkj'], 'wildcards' => ['%%%'], 'only symbols' => ['!!!'], 'sql' => ["' or 1=1 --"]];
    }

    public function test_the_results_page_supports_search_with_filters(): void
    {
        $this->getJson('/api/products?q=minecrft&in_stock=1')
            ->assertJsonPath('meta.total', 1)->assertJsonPath('meta.corrected', true);
    }

    public function test_the_number_of_suggestions_is_limited_and_a_term_is_required(): void
    {
        $this->getJson('/api/search?q=e&limit=3')->assertJsonCount(3, 'data');
        $this->getJson('/api/search')->assertUnprocessable()->assertJsonValidationErrors('q');
        $this->getJson('/api/search?q='.str_repeat('a', 101))->assertUnprocessable();
    }
}
