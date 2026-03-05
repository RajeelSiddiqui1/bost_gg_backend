const mongoose = require('mongoose');

async function debugCodServices() {
    try {
        const mongoUri = 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        const Game = mongoose.model('Game', new mongoose.Schema({}, { strict: false }));
        const Category = mongoose.model('Category', new mongoose.Schema({}, { strict: false }));
        const Service = mongoose.model('Service', new mongoose.Schema({}, { strict: false }));

        // 1. Find COD Game
        const cod = await Game.findOne({ name: /Call of Duty/i });
        if (!cod) {
            console.log('COD Game not found');
            return;
        }
        console.log('COD Game ID:', cod._id);

        // 2. Find Categories for COD
        const categories = await Category.find({ gameId: cod._id });
        console.log('COD Categories:', categories.map(c => ({ id: c._id, name: c.name, slug: c.slug })));

        // 3. Find Services for COD
        const services = await Service.find({ gameId: cod._id });
        console.log('COD Services Count:', services.length);
        services.forEach((s, i) => {
            console.log(`Service ${i + 1}:`, {
                id: s._id,
                title: s.title,
                categoryId: s.categoryId,
                categorySlug: s.categorySlug,
                status: s.status,
                isActive: s.isActive
            });
        });

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

debugCodServices();
