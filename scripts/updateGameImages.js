/**
 * Script: updateGameImages.js
 * Updates game characterImage, bgImage, and icon paths in the DB
 * to point to the existing local upload files.
 * 
 * Usage: node server/scripts/updateGameImages.js
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Game = require('../models/Game');

// Map: game slug (or name keywords) → local file names
const IMAGE_MAP = [
    { match: ['apex', 'apex legends'], char: 'apex-char.png', bg: 'apex-bg.jpg', icon: 'apex.png' },
    { match: ['call of duty', 'callofduty', 'cod'], char: 'callofduty-char.png', bg: 'callofduty-bg.jpg', icon: 'callofduty.png' },
    { match: ['cs2', 'counter-strike', 'csgo'], char: 'cs2-char.png', bg: 'cs2-bg.jpg', icon: 'cs2.png' },
    { match: ['dead by daylight', 'deadbydaylight'], char: 'deadbydaylight-char.png', bg: 'deadbydaylight-bg.jpg', icon: 'deadbydaylight.png' },
    { match: ['destiny', 'destiny2'], char: 'destiny2-char.png', bg: 'destiny2-bg.jpg', icon: 'destiny2.png' },
    { match: ['dota', 'dota2'], char: 'dota2-char.png', bg: 'dota2-bg.jpg', icon: 'dota2.png' },
    { match: ['fortnite'], char: 'fortnite-char.png', bg: 'fortnite-bg.jpg', icon: 'fortnite.png' },
    { match: ['genshin', 'genshin impact'], char: 'genshin-char.png', bg: 'genshin-bg.jpg', icon: 'genshin.png' },
    { match: ['gta', 'grand theft', 'gtav'], char: 'gtav-char.png', bg: 'gtav-bg.jpg', icon: 'gtav.png' },
    { match: ['helldivers', 'helldivers2'], char: 'helldivers2-char.png', bg: 'helldivers2-bg.jpg', icon: 'helldivers2.png' },
    { match: ['honkai', 'honkai star'], char: 'honkai-char.png', bg: 'honkai-bg.jpg', icon: 'honkai.png' },
    { match: ['last epoch', 'lastepoch'], char: 'lastepoch-char.png', bg: 'lastepoch-bg.jpg', icon: 'lastepoch.png' },
    { match: ['league', 'lol', 'league of legends'], char: 'lol-char.png', bg: 'lol-bg.jpg', icon: 'lol.png' },
    { match: ['lost ark', 'lostark'], char: 'lostark-char.png', bg: 'lostark-bg.jpg', icon: 'lostark.png' },
    { match: ['minecraft'], char: 'minecraft-char.png', bg: 'minecraft-bg.jpg', icon: 'minecraft.png' },
    { match: ['once human', 'oncehuman'], char: 'oncehuman-char.png', bg: 'oncehuman-bg.jpg', icon: 'oncehuman.png' },
    { match: ['overwatch', 'overwatch2'], char: 'overwatch2-char.png', bg: 'overwatch2-bg.jpg', icon: 'overwatch2.png' },
    { match: ['palworld'], char: 'palworld-char.png', bg: 'palworld-bg.jpg', icon: 'palworld.png' },
    { match: ['path of exile', 'pathofexile', 'poe'], char: 'pathofexile-char.png', bg: 'pathofexile-bg.jpg', icon: 'pathofexile.png' },
    { match: ['pubg', 'playerunknown'], char: 'pubg-char.png', bg: 'pubg-bg.jpg', icon: 'pubg.png' },
    { match: ['rainbow', 'rainbow six', 'r6'], char: 'rainbow6-char.png', bg: 'rainbow6-bg.jpg', icon: 'rainbow6.png' },
    { match: ['tarkov', 'escape from tarkov'], char: 'tarkov-char.png', bg: 'tarkov-bg.jpg', icon: 'tarkov.png' },
    { match: ['the finals', 'thefinals'], char: 'thefinals-char.png', bg: 'thefinals-bg.jpg', icon: 'thefinals.png' },
    { match: ['valorant'], char: 'valorant-char.png', bg: 'valorant-bg.jpg', icon: 'valorant.png' },
    { match: ['warframe'], char: 'warframe-char.png', bg: 'warframe-bg.jpg', icon: 'warframe.png' },
    {
        match: ['world of warcraft', 'wow'],
        char: 'imgi_63_mythic-2-20-dungeons-boost1757934221_picture_item_small.png',
        bg: 'imgi_64_mythic-0-10-dungeons1712324284_picture_bg.png',
        icon: 'imgi_64_mythic-0-10-dungeons1712324284_picture_bg.png'
    },
    {
        match: ['fc 24', 'fc24', 'fifa'],
        char: 'imgi_57_rebrand_cb28eb08ee-700.png',
        bg: 'imgi_56_rebrand_88b275c917-750.jpg',
        icon: 'imgi_56_rebrand_88b275c917-750.jpg'
    }
];

const DEFAULT_FALLBACKS = {
    char: 'apex-char.png',
    bg: 'apex-bg.jpg',
    icon: 'apex.png'
};

const findImageEntry = (gameName) => {
    const name = (gameName || '').toLowerCase();
    return IMAGE_MAP.find(entry =>
        entry.match.some(keyword => name.includes(keyword))
    );
};

// Improved getUrl to handle cross-folder files (some icons are in bg folder)
const getFinalUrl = (val, type) => {
    if (!val) val = DEFAULT_FALLBACKS[type];

    // Check if it's an imgi_... file, they might be in bg folder or characters folder
    if (val.startsWith('imgi_')) {
        if (val.includes('bg') || val.includes('picture_bg')) return `/uploads/bg/${val}`;
        if (val.includes('item_small') || val.includes('picture_item')) return `/uploads/characters/${val}`;
    }

    if (type === 'char') return `/uploads/characters/${val}`;
    if (type === 'bg') return `/uploads/bg/${val}`;
    if (type === 'icon' || type === 'image' || type === 'banner') return `/uploads/games/${val}`;
    return `/uploads/games/${val}`;
};

async function updateGameImages() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        const games = await Game.find({});
        console.log(`📋 Found ${games.length} games\n`);

        let updated = 0;

        for (const game of games) {
            const gameName = game.name || game.title || '';
            const entry = findImageEntry(gameName);

            const updates = {};

            updates.characterImage = getFinalUrl(entry?.char, 'char');
            updates.bgImage = getFinalUrl(entry?.bg, 'bg');
            updates.icon = getFinalUrl(entry?.icon, 'icon');
            updates.image = updates.icon;

            // Set banner to bgImage if empty or Unsplash
            if (!game.banner || game.banner === '' || game.banner.includes('unsplash') || game.banner.includes('http')) {
                updates.banner = updates.bgImage;
            }

            // Also check if any existing field is Unsplash/external and overwrite it
            if (game.bgImage && (game.bgImage.includes('unsplash') || game.bgImage.includes('http'))) {
                updates.bgImage = getFinalUrl(entry?.bg, 'bg');
            }
            if (game.characterImage && (game.characterImage.includes('unsplash') || game.characterImage.includes('http'))) {
                updates.characterImage = getFinalUrl(entry?.char, 'char');
            }
            if (game.icon && (game.icon.includes('unsplash') || game.icon.includes('http'))) {
                updates.icon = getFinalUrl(entry?.icon, 'icon');
                updates.image = updates.icon;
            }

            await Game.findByIdAndUpdate(game._id, updates);
            console.log(`✅ Updated: ${gameName}`);
            console.log(`   characterImage: ${updates.characterImage}`);
            console.log(`   bgImage:        ${updates.bgImage}`);
            console.log(`   icon:           ${updates.icon}`);
            console.log(`   banner:         ${updates.banner}\n`);
            updated++;
        }

        console.log(`\n🎉 Done! Updated: ${updated} games`);
    } catch (err) {
        console.error('❌ Error:', err.message);
    } finally {
        await mongoose.disconnect();
        console.log('🔌 Disconnected from MongoDB');
    }
}

updateGameImages();
