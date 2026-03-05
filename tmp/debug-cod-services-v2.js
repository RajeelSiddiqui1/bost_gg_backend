const mongoose = require('mongoose');

async function debugCodServices() {
    try {
        const mongoUri = 'mongodb://localhost:27017/boostgg';
        await mongoose.connect(mongoUri);
        console.log('--- DB INFO ---');

        const Game = mongoose.model('Game', new mongoose.Schema({}, { strict: false }));
        const Category = mongoose.model('Category', new mongoose.Schema({}, { strict: false }));
        const Service = mongoose.model('Service', new mongoose.Schema({}, { strict: false }));

        const cod = await Game.findOne({ name: /Call of Duty/i });
        if (!cod) {
            console.log('COD Game not found');
            return;
        }
        console.log('COD GAME:', { id: cod._id.toString(), name: cod.name, slug: cod.slug });

        const categories = await Category.find({ gameId: cod._id });
        console.log('COD CATEGORIES:', categories.map(c => ({ id: c._id.toString(), name: c.name, slug: c.slug })));

        const services = await Service.find({ gameId: cod._id });
        console.log('COD SERVICES:', services.map(s => ({
            id: s._id.toString(),
            title: s.title,
            categoryId: s.categoryId?.toString(),
            categorySlug: s.categorySlug,
            status: s.status,
            isActive: s.isActive
        })));

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

debugCodServices();
