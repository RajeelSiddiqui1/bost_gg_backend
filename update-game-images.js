/**
 * Update all games with real image URLs from Unsplash
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Game = require('./models/Game');

const gameImages = {
    'apex-legends': {
        icon: 'https://images.unsplash.com/photo-1552820728-8b83bb6b2b0f?w=400',
        banner: 'https://images.unsplash.com/photo-1552820728-8b83bb6b2b0f?w=800',
        bgImage: 'https://images.unsplash.com/photo-1552820728-8b83bb6b2b0f?w=1920'
    },
    'valorant': {
        icon: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400',
        banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800',
        bgImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1920'
    },
    'league-of-legends': {
        icon: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400',
        banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800',
        bgImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1920'
    },
    'counter-strike-2': {
        icon: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400',
        banner: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800',
        bgImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1920'
    },
    'fortnite': {
        icon: 'https://images.unsplash.com/photo-1589241062272-c0a000072dfa?w=400',
        banner: 'https://images.unsplash.com/photo-1589241062272-c0a000072dfa?w=800',
        bgImage: 'https://images.unsplash.com/photo-1589241062272-c0a000072dfa?w=1920'
    },
    'call-of-duty': {
        icon: 'https://images.unsplash.com/photo-1534423861386-85a16f5d13fd?w=400',
        banner: 'https://images.unsplash.com/photo-1534423861386-85a16f5d13fd?w=800',
        bgImage: 'https://images.unsplash.com/photo-1534423861386-85a16f5d13fd?w=1920'
    },
    'overwatch-2': {
        icon: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=400',
        banner: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800',
        bgImage: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=1920'
    },
    'genshin-impact': {
        icon: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400',
        banner: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800',
        bgImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1920'
    },
    'gta-v': {
        icon: 'https://images.unsplash.com/photo-1605901309584-818e25960b8f?w=400',
        banner: 'https://images.unsplash.com/photo-1605901309584-818e25960b8f?w=800',
        bgImage: 'https://images.unsplash.com/photo-1605901309584-818e25960b8f?w=1920'
    },
    'minecraft': {
        icon: 'https://images.unsplash.com/photo-1587573089734-09cb69c0f2b4?w=400',
        banner: 'https://images.unsplash.com/photo-1587573089734-09cb69c0f2b4?w=800',
        bgImage: 'https://images.unsplash.com/photo-1587573089734-09cb69c0f2b4?w=1920'
    },
    'world-of-warcraft': {
        icon: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400',
        banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800',
        bgImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1920'
    },
    // Default for other games
    'default': {
        icon: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400',
        banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800',
        bgImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1920'
    }
};

async function updateImages() {
    try {
        const mongoUrl = process.env.MONGO_URI || 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUrl);
        console.log('✓ Connected to MongoDB');

        const games = await Game.find({});
        console.log(`Found ${games.length} games`);

        for (const game of games) {
            const slug = game.slug;
            const images = gameImages[slug] || gameImages['default'];
            
            game.icon = images.icon;
            game.banner = images.banner;
            game.bgImage = images.bgImage;
            
            await game.save();
            console.log(`✓ Updated: ${game.name} (${slug})`);
        }

        console.log('\n🎉 All game images updated!');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

updateImages();
