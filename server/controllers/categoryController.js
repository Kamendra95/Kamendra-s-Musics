const { model } = require('../models');
const { normalize, normalizeMany } = require('../utils/normalize');

const DEFAULT_CATEGORIES = [
  'Bhojpuri',
  'Bollywood',
  'Romantic',
  'Devotional',
  'Sad Songs',
  'Trending',
];

async function ensureDefaultCategories() {
  const Category = model('Category');
  for (const name of DEFAULT_CATEGORIES) {
    const existing = await Category.findOne({ name });
    if (!existing) await Category.create({ name });
  }
}

async function getCategories(req, res, next) {
  try {
    await ensureDefaultCategories();
    const Category = model('Category');
    const Song = model('Song');
    const categories = await Category.find({}).sort({ name: 1 });
    const list = normalizeMany(categories);
    for (const c of list) {
      c.songCount = await Song.countDocuments({ category: c.name });
    }
    res.json({ categories: list });
  } catch (err) {
    next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const Category = model('Category');
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Category name is required.' });
    const existing = await Category.findOne({ name });
    if (existing) return res.status(400).json({ message: 'Category already exists.' });
    const category = await Category.create({
      name,
      description: String(req.body.description || ''),
      color: String(req.body.color || ''),
    });
    res.status(201).json({ category: normalize(category), message: 'Category added successfully.' });
  } catch (err) {
    next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const Category = model('Category');
    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ message: 'Category name is required.' });
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description: String(req.body.description || ''),
        color: String(req.body.color || ''),
      },
      { new: true }
    );
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ category: normalize(category), message: 'Category updated successfully.' });
  } catch (err) {
    next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const Category = model('Category');
    const removed = await Category.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ message: 'Category not found' });
    res.json({ id: req.params.id, message: 'Category deleted successfully.' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  ensureDefaultCategories,
};