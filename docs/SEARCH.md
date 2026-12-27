# How the search works

The code is in `backend/app/Services/SearchService.php`. It uses two extensions that come with PostgreSQL, `pg_trgm` and `fuzzystrmatch`, so no separate search server is needed.

1. **Clean up.** Capitals, accents and punctuation are removed from the title (stored in `products.search_title`) and from the search term. "POKÉMON" and "pokemon" are the same.
2. **Look for parts of words.** Every word must appear somewhere in the title: "craft" finds Minecraft, "elden ring" and "ring elden" both find ELDEN RING.
3. **Only if nothing was found, compare the spelling.** A typed word matches a title word if one of these is true:
   - They share enough groups of three letters (trigrams). "minecrft" and "minecraft" share most groups. The limit is 0.45 on a scale from 0 to 1.
   - At most two letters differ, the word has five letters or more and the first letter is the same. This catches swapped letters such as "mraio".

   The website then says that there was no exact match.
4. **Order.** Titles that start with the term come first, then the most similar ones, then the most popular ones.

A trigram index keeps this fast. The storefront waits 250 ms after the last letter and cancels old requests.

## Limits

- Words of up to three letters must be typed correctly.
- A typing mistake that forms another existing word part is not corrected, because step 2 already found something.
- Only titles are searched. "Racing game" does not find Forza Horizon.
- It knows no synonyms or abbreviations: "GTA" only works if the title contains it.
- It was tried with 46 products. A catalogue of a million products would need new measurements.
