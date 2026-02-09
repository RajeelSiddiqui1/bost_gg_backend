const mongoose = require('mongoose');
const Game = require('./models/Game');
require('dotenv').config();

const checkGame = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const game = await Game.findOne({ title: /Warcraft/i });
        if (game) {
            console.log(JSON.stringify({
                title: game.title,
                bgImage: game.bgImage,
                characterImage: game.characterImage,
                image: game.image
            }, null, 2));
        } else {
            console.log(JSON.stringify({ error: 'Game not found' }));
        }
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkGame();
