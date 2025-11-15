const Category = require('../models/Category');
const Service = require('../models/Service');

exports.createCategory = async (req, res) => {
  try {
    const { name, description } = req.body || {};
    if (!name) return res.status(400).json({ message: 'Category name is required' });

    const existing = await Category.findByName(name);
    if (existing) return res.status(409).json({ message: 'Category already exists' });

    const cat = await Category.create({ name, description });
    res.status(201).json(cat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.listCategories = async (req, res) => {
  try {
    const cats = await Category.findAll();
    res.json(cats);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { name, description } = req.body || {};
    const cat = await Category.findById(categoryId);
    if (!cat) return res.status(404).json({ message: 'Category not found' });

    const updated = await Category.update(categoryId, { name, description });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const cat = await Category.findById(categoryId);
    if (!cat) return res.status(404).json({ message: 'Category not found' });

    const count = await Service.countByCategory(categoryId);
    if (count > 0) {
      return res.status(400).json({ message: 'Category is not empty. Remove services first.' });
    }

    await Category.delete(categoryId);
    res.json({ message: 'Category deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
