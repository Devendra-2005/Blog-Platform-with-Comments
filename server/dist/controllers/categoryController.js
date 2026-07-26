import { mockStore } from '../services/mockStore.js';
import { Category } from '../models/Category.js';
export const getCategories = async (req, res) => {
    try {
        if (mockStore.isUsingMock) {
            res.json({ success: true, categories: mockStore.categories });
            return;
        }
        const categories = await Category.find().sort({ name: 1 });
        res.json({ success: true, categories });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const createCategory = async (req, res) => {
    try {
        const { name, description, color, icon } = req.body;
        if (!name) {
            res.status(400).json({ success: false, message: 'Category name is required.' });
            return;
        }
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        if (mockStore.isUsingMock) {
            const exists = mockStore.categories.find(c => c.slug === slug);
            if (exists) {
                res.status(400).json({ success: false, message: 'Category already exists.' });
                return;
            }
            const newCat = {
                _id: 'cat_' + Date.now(),
                name,
                slug,
                description: description || '',
                color: color || '#0284c7',
                icon: icon || 'Tag',
                createdAt: new Date().toISOString(),
            };
            mockStore.categories.push(newCat);
            res.status(201).json({ success: true, category: newCat });
            return;
        }
        const category = await Category.create({ name, slug, description, color, icon });
        res.status(201).json({ success: true, category });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, color, icon } = req.body;
        if (mockStore.isUsingMock) {
            const catIndex = mockStore.categories.findIndex(c => c._id === id);
            if (catIndex === -1) {
                res.status(404).json({ success: false, message: 'Category not found.' });
                return;
            }
            const cat = mockStore.categories[catIndex];
            if (name) {
                cat.name = name;
                cat.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
            }
            if (description !== undefined)
                cat.description = description;
            if (color)
                cat.color = color;
            if (icon)
                cat.icon = icon;
            res.json({ success: true, category: cat });
            return;
        }
        const category = await Category.findByIdAndUpdate(id, req.body, { new: true });
        if (!category) {
            res.status(404).json({ success: false, message: 'Category not found.' });
            return;
        }
        res.json({ success: true, category });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        if (mockStore.isUsingMock) {
            const index = mockStore.categories.findIndex(c => c._id === id);
            if (index === -1) {
                res.status(404).json({ success: false, message: 'Category not found.' });
                return;
            }
            mockStore.categories.splice(index, 1);
            res.json({ success: true, message: 'Category deleted successfully.' });
            return;
        }
        const category = await Category.findByIdAndDelete(id);
        if (!category) {
            res.status(404).json({ success: false, message: 'Category not found.' });
            return;
        }
        res.json({ success: true, message: 'Category deleted successfully.' });
    }
    catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
