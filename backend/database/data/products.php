<?php

/*
 * The demo catalogue. Names are real games, so the shop feels familiar. Descriptions were written
 * for this project. Prices, popularity and stock are invented. Covers are drawn by /artwork.
 *
 * Columns: title, platform, region, type, original price (euro), release date, publisher, popularity, description
 */
return [
    // Steam
    ['Minecraft: Java & Bedrock Edition', 'steam', 'global', 'game', 29.99, '2011-11-18', 'Mojang Studios', 990, 'Mine, craft and build anything you can imagine in an endless world made of blocks. Play alone in survival mode or build a city with friends on a shared server.'],
    ['Cyberpunk 2077', 'steam', 'global', 'game', 59.99, '2020-12-10', 'CD PROJEKT RED', 930, 'Become a mercenary in Night City, where body upgrades are for sale and trust is not. Choose your background, build your style and decide who to work for in this open-world role-playing game.'],
    ['ELDEN RING', 'steam', 'europe', 'game', 59.99, '2022-02-25', 'Bandai Namco', 950, 'Ride across a huge ruined kingdom, explore hidden dungeons and learn from every defeat. A demanding action role-playing game that rewards curiosity.'],
    ['Baldur\'s Gate 3', 'steam', 'global', 'game', 59.99, '2023-08-03', 'Larian Studios', 940, 'Gather a party and shape a fantasy adventure with dice rolls and difficult choices. Fight in turn-based battles alone or with up to three friends.'],
    ['Red Dead Redemption 2', 'steam', 'global', 'game', 59.99, '2019-12-05', 'Rockstar Games', 900, 'Live as an outlaw while the Wild West comes to an end. Hunt, ride and follow the story of a gang on the run through a detailed open world.'],
    ['The Witcher 3: Wild Hunt', 'steam', 'global', 'game', 29.99, '2015-05-19', 'CD PROJEKT RED', 860, 'Track monsters for coin and search for your missing daughter across a war-torn land. Your decisions change villages, friendships and the ending.'],
    ['Stardew Valley', 'steam', 'global', 'game', 13.99, '2016-02-26', 'ConcernedApe', 880, 'Turn an overgrown field into the farm of your dreams. Grow crops, go fishing, explore the mines and make friends in a small town.'],
    ['Hades II', 'steam', 'global', 'game', 28.99, '2025-09-25', 'Supergiant Games', 850, 'Fight your way out of the Underworld with witchcraft and fast combat. Every attempt is different, and every defeat makes you stronger.'],
    ['Clair Obscur: Expedition 33', 'steam', 'global', 'game', 49.99, '2025-04-24', 'Kepler Interactive', 910, 'Join the last expedition against the Paintress in a world inspired by France of the Belle Epoque. Turn-based battles with dodges and parries in real time.'],
    ['Monster Hunter Wilds', 'steam', 'europe', 'game', 69.99, '2025-02-28', 'Capcom', 830, 'Track enormous creatures through storms and shifting landscapes, then turn what you find into better gear. Hunt alone or with three friends.'],
    ['Counter-Strike 2 Prime Status', 'steam', 'global', 'dlc', 14.99, '2023-09-27', 'Valve', 800, 'Upgrade your account to be matched with other Prime players and receive weekly item drops.'],
    ['Steam Gift Card 20 EUR', 'steam', 'europe', 'gift_card', 20.00, '2014-01-01', 'Valve', 870, 'Adds 20 euro to a Steam wallet. Spend it on games, extra content or items on the community market.'],
    ['Steam Gift Card 50 EUR', 'steam', 'europe', 'gift_card', 50.00, '2014-01-01', 'Valve', 760, 'Adds 50 euro to a Steam wallet. An easy present for someone whose wish list you do not know.'],

    // PlayStation
    ['God of War Ragnarok', 'playstation', 'europe', 'game', 79.99, '2022-11-09', 'Sony Interactive Entertainment', 890, 'A father and son travel through nine realms while the end of the world approaches. Heavy, close combat meets a personal story.'],
    ['Marvel\'s Spider-Man 2', 'playstation', 'europe', 'game', 79.99, '2023-10-20', 'Sony Interactive Entertainment', 840, 'Swing and glide across New York as two heroes who share one city. Switch between them and face a new kind of threat.'],
    ['Ghost of Yotei', 'playstation', 'europe', 'game', 79.99, '2025-10-02', 'Sony Interactive Entertainment', 820, 'Follow a lone warrior on a path of revenge around Mount Yotei in northern Japan. Choose your own order in a wide, quiet and dangerous landscape.'],
    ['Gran Turismo 7', 'playstation', 'europe', 'game', 79.99, '2022-03-04', 'Sony Interactive Entertainment', 690, 'Collect, tune and race hundreds of cars on famous circuits. For careful collectors and for drivers who count every tenth of a second.'],
    ['Astro Bot', 'playstation', 'europe', 'game', 69.99, '2024-09-06', 'Sony Interactive Entertainment', 780, 'Fly from planet to planet to find a lost crew of tiny robots. A cheerful platform game full of surprises.'],
    ['PlayStation Plus Essential 12 Months', 'playstation', 'europe', 'subscription', 71.99, '2022-06-22', 'Sony Interactive Entertainment', 850, 'Twelve months of online multiplayer, monthly games and cloud saves for one PlayStation account.'],
    ['PlayStation Store Gift Card 50 EUR', 'playstation', 'europe', 'gift_card', 50.00, '2014-01-01', 'Sony Interactive Entertainment', 770, 'Adds 50 euro to a PlayStation wallet for games, extra content and subscriptions.'],

    // Xbox
    ['Forza Horizon 5', 'xbox', 'global', 'game', 59.99, '2021-11-09', 'Xbox Game Studios', 860, 'Race through deserts, jungles and cities in an open world inspired by Mexico. The seasons change the roads every week.'],
    ['Starfield', 'xbox', 'global', 'game', 69.99, '2023-09-06', 'Bethesda Softworks', 700, 'Build a ship, hire a crew and explore more than a thousand planets. A role-playing game about the last unknown places.'],
    ['Halo Infinite', 'xbox', 'global', 'game', 59.99, '2021-12-08', 'Xbox Game Studios', 660, 'Explore a broken ring world with a grappling hook and a lot of courage in this science-fiction shooter.'],
    ['Sea of Thieves', 'xbox', 'global', 'game', 39.99, '2018-03-20', 'Xbox Game Studios', 720, 'Sail with friends, follow treasure maps and hope that the ship on the horizon is friendly.'],
    ['DOOM: The Dark Ages', 'xbox', 'europe', 'game', 79.99, '2025-05-15', 'Bethesda Softworks', 790, 'A heavy and loud shooter set in a medieval war against demons. You carry a shield with a saw blade.'],
    ['Xbox Game Pass Ultimate 3 Months', 'xbox', 'europe', 'subscription', 80.97, '2019-06-09', 'Microsoft', 920, 'Three months of a large game library on console, PC and in the cloud, with online multiplayer included.'],
    ['Xbox Gift Card 25 EUR', 'xbox', 'europe', 'gift_card', 25.00, '2014-01-01', 'Microsoft', 650, 'Adds 25 euro to a Microsoft account for games, extra content and apps.'],

    // Nintendo
    ['The Legend of Zelda: Tears of the Kingdom', 'nintendo', 'europe', 'game', 69.99, '2023-05-12', 'Nintendo', 920, 'Explore a kingdom on land, underground and in the sky. Combine almost any objects to build your own vehicles and solutions.'],
    ['Mario Kart 8 Deluxe', 'nintendo', 'europe', 'game', 59.99, '2017-04-28', 'Nintendo', 900, 'Colourful races for up to four players on one console, with upside-down tracks and unfair last-second overtakes.'],
    ['Animal Crossing: New Horizons', 'nintendo', 'europe', 'game', 59.99, '2020-03-20', 'Nintendo', 760, 'Settle on a quiet island and arrange it exactly the way you like. The game follows the real time and the real seasons.'],
    ['Donkey Kong Bananza', 'nintendo', 'europe', 'game', 79.99, '2025-07-17', 'Nintendo', 810, 'Smash through walls, floors and mountains to find what is hidden underground. Almost everything can be broken.'],
    ['Nintendo Switch Online 12 Months', 'nintendo', 'europe', 'subscription', 19.99, '2018-09-18', 'Nintendo', 740, 'One year of online play, cloud saves and a library of classic games for one account.'],
    ['Nintendo eShop Card 25 EUR', 'nintendo', 'north-america', 'gift_card', 25.00, '2014-01-01', 'Nintendo', 580, 'Adds credit to a Nintendo account for digital games and extra content.'],

    // Epic Games
    ['Alan Wake 2', 'epic-games', 'global', 'game', 49.99, '2023-10-27', 'Epic Games Publishing', 710, 'A writer is trapped in his own horror story while a detective investigates murders in a small town. Play both sides.'],
    ['Hollow Knight: Silksong', 'epic-games', 'global', 'game', 19.99, '2025-09-04', 'Team Cherry', 890, 'Climb to the top of a kingdom of silk and song as a quick hunter with a needle. Precise, difficult and beautifully drawn.'],
    ['Kingdom Come: Deliverance II', 'epic-games', 'europe', 'game', 59.99, '2025-02-04', 'Deep Silver', 800, 'A realistic role-playing game set in 15th-century Bohemia. There is no magic, only swords, mud and consequences.'],
    ['Fortnite 2800 V-Bucks', 'epic-games', 'global', 'gift_card', 22.99, '2018-01-01', 'Epic Games', 880, 'Adds 2,800 V-Bucks to an Epic account for outfits, emotes and the Battle Pass.'],
    ['Red Dead Online', 'epic-games', 'north-america', 'game', 19.99, '2020-12-01', 'Rockstar Games', 520, 'Create your own character and choose a role: bounty hunter, trader or collector, together with other players.'],

    // EA App
    ['EA SPORTS FC 26', 'ea-app', 'global', 'game', 69.99, '2025-09-26', 'Electronic Arts', 910, 'Build your dream squad, manage a club or play online with friends in the new football season.'],
    ['Battlefield 6', 'ea-app', 'global', 'game', 69.99, '2025-10-10', 'Electronic Arts', 870, 'Large battles with tanks, aircraft and buildings that collapse. Work with your squad to hold the front line.'],
    ['Split Fiction', 'ea-app', 'europe', 'game', 49.99, '2025-03-06', 'Electronic Arts', 750, 'Two writers are trapped in their own science-fiction and fantasy stories. Made for exactly two players.'],
    ['The Sims 4 Seasons', 'ea-app', 'global', 'dlc', 39.99, '2018-06-22', 'Electronic Arts', 610, 'Adds weather, holidays and a gardening career to The Sims 4. The base game is required.'],

    // Ubisoft Connect
    ['Assassin\'s Creed Shadows', 'ubisoft-connect', 'europe', 'game', 69.99, '2025-03-20', 'Ubisoft', 790, 'Two heroes in feudal Japan: a silent shinobi and a powerful samurai. Choose for each mission whether to hide or to fight.'],
    ['Anno 117: Pax Romana', 'ubisoft-connect', 'europe', 'game', 59.99, '2025-11-13', 'Ubisoft', 640, 'Build a flourishing city as a governor in the Roman Empire and keep trade, taxes and citizens in balance.'],
    ['Far Cry 6', 'ubisoft-connect', 'global', 'game', 59.99, '2021-10-07', 'Ubisoft', 560, 'Join a revolution on a tropical island with home-made weapons and a very determined rooster.'],
    ['Rainbow Six Siege Operator Edition', 'ubisoft-connect', 'north-america', 'game', 39.99, '2015-12-01', 'Ubisoft', 680, 'Plan, listen and break through walls in tactical matches of five against five.'],
];
