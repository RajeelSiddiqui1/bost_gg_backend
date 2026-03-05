const Joi = require('joi');
const { create } = require('./utils/validationSchemas').serviceSchemas;
const mongoose = require('mongoose');

const formData = {
    name: 'test', title: 'test',
    description: '', shortDescription: '',
    categoryId: new mongoose.Types.ObjectId().toString(),
    gameId: new mongoose.Types.ObjectId().toString(),
    serviceType: 'boosting',
    pricing: { type: 'fixed', basePrice: 0, pricePerUnit: 0, minPrice: 0, maxPrice: 0, discountPercent: 0, tiers: [], dynamicConfig: { enabled: false, formula: '', variables: {} } },
    faqs: [],
    features: [],
    requirements: [],
    tags: [],
    platforms: [],
    regions: [],
    serviceOptions: [],
    isActive: true,
    isFeatured: false,
    status: 'active',
    displayOrder: 0,
    meta: {
        title: '',
        description: '',
        keywords: []
    },
    estimatedStartTime: '',
    estimatedCompletionTime: '',
    showVAT: true,
    cashbackPercent: 5,
    dynamicFields: [],
};

const reqBodyRaw = {};
Object.keys(formData).forEach(key => {
    if (['pricing', 'features', 'requirements', 'tags', 'platforms', 'regions', 'serviceOptions', 'faqs', 'dynamicFields'].includes(key)) {
        reqBodyRaw[key] = JSON.stringify(formData[key]);
    } else if (key !== 'icon') {
        reqBodyRaw[key] = String(formData[key]);
    }
});

// Simulation of createService parsing logic
const fieldsToParse = ['pricing', 'features', 'requirements', 'tags', 'platforms', 'regions', 'serviceOptions', 'sidebarSections', 'speedOptions', 'faqs', 'dynamicFields', 'sampleReviews'];
fieldsToParse.forEach(field => {
    if (typeof reqBodyRaw[field] === 'string' && reqBodyRaw[field].trim() !== '') {
        try {
            reqBodyRaw[field] = JSON.parse(reqBodyRaw[field]);
        } catch (e) {
            if (['features', 'requirements', 'tags', 'platforms', 'regions'].includes(field)) {
                reqBodyRaw[field] = reqBodyRaw[field]
                    .split(',')
                    .map(item => item.trim())
                    .filter(item => item !== '');
            }
        }
    } else if (typeof reqBodyRaw[field] === 'string' && reqBodyRaw[field].trim() === '') {
        if (['features', 'requirements', 'tags', 'platforms', 'regions', 'serviceOptions'].includes(field)) {
            reqBodyRaw[field] = [];
        } else if (field === 'pricing') {
            reqBodyRaw[field] = undefined;
        }
    }
});

const { error, value } = create.validate(reqBodyRaw, { abortEarly: false, stripUnknown: true });
if (error) {
    console.error("VALIDATION ERRORS:");
    error.details.forEach(d => console.error("-", d.message));
} else {
    console.log("VALIDATION SUCCESS");
}
