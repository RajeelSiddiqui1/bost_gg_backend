const mongoose = require('mongoose');
const fs = require('fs');

async function debugCodServices() {
    try {
        const mongoUri = 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUri);

        const Game = mongoose.model('Game', new mongoose.Schema({}, { strict: false }));
        const Category = mongoose.model('Category', new mongoose.Schema({}, { strict: false }));
        const Service = mongoose.model('Service', new mongoose.Schema({}, { strict: false }));

        const result = {
            game: null,
            categories: [],
            services: []
        };

        const cod = await Game.findOne({ name: /Call of Duty/i });
        if (cod) {
            result.game = { id: cod._id.toString(), name: cod.name, slug: cod.slug };

            const cats = await Category.find({ gameId: cod._id });
            result.categories = cats.map(c => ({ id: c._id.toString(), name: c.name, slug: c.slug }));

            const services = await Service.find({ gameId: cod._id });
            result.services = services.map(s => ({
                id: s._id.toString(),
                title: s.title,
                categoryId: s.categoryId?.toString(),
                categorySlug: s.categorySlug,
                status: s.status,
                isActive: s.isActive
            }));
        }

        fs.writeFileSync('tmp/cod-debug.json', JSON.stringify(result, null, 2));
        console.log('Debug data saved to tmp/cod-debug.json');
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

debugCodServices();
