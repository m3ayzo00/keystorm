<?php

namespace App\Services;

use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;

/**
 * Finds products by name, also when the name is misspelled.
 *
 * Step 1: every word must appear somewhere in the title ("craft" finds "Minecraft").
 * Step 2: only when step 1 finds nothing, compare spelling. PostgreSQL cuts words into
 *         groups of three letters (trigrams) and measures how many groups two words share.
 *         "minecrft" and "minecraft" share most of them, so they match.
 *         Swapped letters break many groups at once ("mraio"), so we also count how many
 *         letters differ and accept up to two if the word starts with the same letter.
 */
class SearchService
{
    /** 0 = nothing in common, 1 = identical. Lower finds more, but also more nonsense. */
    private const MIN_SIMILARITY = 0.45;

    /** Very short words share too few letter groups to compare, so they must match exactly. */
    private const MIN_FUZZY_LENGTH = 4;

    /** From this length on, two different letters still count as a typo. */
    private const MIN_TWO_TYPOS_LENGTH = 5;

    /**
     * Narrows the query to products that match the term.
     * Returns true when the matches are only similar, not exact.
     *
     * @param  Builder<Product>  $query
     */
    public function apply(Builder $query, string $term): bool
    {
        $words = $this->words($term);

        if ($words === []) {
            $query->whereRaw('false');

            return false;
        }

        $exact = Product::query()->where('is_active', true);
        $this->whereContainsWords($exact, $words);

        if ($exact->exists()) {
            $this->whereContainsWords($query, $words);

            return false;
        }

        $this->whereSimilarWords($query, $words);

        return true;
    }

    /**
     * Best match first: titles that start with the term, then by similarity, then by popularity.
     *
     * @param  Builder<Product>  $query
     */
    public function orderByRelevance(Builder $query, string $term): void
    {
        $normalised = implode(' ', $this->words($term));

        $query->orderByRaw('(products.search_title like ?) desc', [$normalised.'%'])
            ->orderByRaw('word_similarity(?, products.search_title) desc', [$normalised])
            ->orderByDesc('products.popularity');
    }

    /** @return list<string> */
    private function words(string $term): array
    {
        return array_values(array_filter(explode(' ', Product::searchable($term)), fn ($word) => $word !== ''));
    }

    /**
     * Words contain only a-z and 0-9 at this point, so they cannot hold a LIKE wildcard.
     *
     * @param  Builder<Product>  $query
     * @param  list<string>  $words
     */
    private function whereContainsWords(Builder $query, array $words): void
    {
        foreach ($words as $word) {
            $query->where('products.search_title', 'like', "%{$word}%");
        }
    }

    /**
     * @param  Builder<Product>  $query
     * @param  list<string>  $words
     */
    private function whereSimilarWords(Builder $query, array $words): void
    {
        foreach ($words as $word) {
            $query->where(function (Builder $either) use ($word) {
                $either->where('products.search_title', 'like', "%{$word}%");

                if (strlen($word) >= self::MIN_FUZZY_LENGTH) {
                    $either->orWhereRaw('word_similarity(?, products.search_title) >= ?', [$word, self::MIN_SIMILARITY]);
                }
                if (strlen($word) >= self::MIN_TWO_TYPOS_LENGTH) {
                    $either->orWhereRaw(
                        "exists (select 1 from unnest(string_to_array(products.search_title, ' ')) as title_word
                            where left(title_word, 1) = left(?, 1) and levenshtein(title_word, ?) <= 2)",
                        [$word, $word],
                    );
                }
            });
        }
    }
}
