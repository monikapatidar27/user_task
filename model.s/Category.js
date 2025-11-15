const db = require('../config/db');

const Category = {
  async create({ name, description }) {
    const [res] = await db.execute(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name, description || null]
    );
    const [rows] = await db.execute('SELECT * FROM categories WHERE id = ?', [res.insertId]);
    return rows[0];
  },

  async findAll() {
    const [rows] = await db.execute('SELECT * FROM categories ORDER BY name');
    return rows;
  },

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM categories WHERE id = ?', [id]);
    return rows[0];
  },

  async findByName(name) {
    const [rows] = await db.execute('SELECT * FROM categories WHERE name = ?', [name]);
    return rows[0];
  },

  async update(id, { name, description }) {
    await db.execute(
      'UPDATE categories SET name = COALESCE(NULLIF(?, \'\'), name), description = ? WHERE id = ?',
      [name || null, description || null, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    await db.execute('DELETE FROM categories WHERE id = ?', [id]);
    return true;
  }
};

module.exports = Category;
