const mongoose = require('mongoose');
const Game = require('./models/Game');
require('dotenv').config();

const fixGames = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        const games = await Game.find({});
        let updatedCount = 0;

        for (const game of games) {
            let modified = false;

            // Fix bgImage
            if (game.bgImage && !game.bgImage.startsWith('/uploads/') && !game.bgImage.startsWith('http')) {
                game.bgImage = `/uploads/games/${game.bgImage}`;
                modified = true;
            }

            // Fix characterImage
            if (game.characterImage && !game.characterImage.startsWith('/uploads/') && !game.characterImage.startsWith('http')) {
                game.characterImage = `/uploads/games/${game.characterImage}`;
                modified = true;
            }

            // Fix legacy image
            if (game.image && !game.image.startsWith('/uploads/') && !game.image.startsWith('http')) {
                game.image = `/uploads/games/${game.image}`;
                modified = true;
            }

            if (modified) {
                await game.save();
                console.log(`Fixed game: ${game.title}`);
                updatedCount++;
            }
        }

        console.log(`Process complete. Fixed and updated ${updatedCount} games.`);
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

fixGames();
