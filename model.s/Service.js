const db = require('../config/db');

const Service = {
  async create({ category_id, name, type }) {
    const [res] = await db.execute(
      'INSERT INTO services (category_id, name, type) VALUES (?, ?, ?)',
      [category_id, name, type || 'Normal']
    );
    const [rows] = await db.execute('SELECT * FROM services WHERE id = ?', [res.insertId]);
    return rows[0];
  },

  async findById(id) {
    const [rows] = await db.execute('SELECT * FROM services WHERE id = ?', [id]);
    return rows[0];
  },

  async findByCategory(category_id) {
    const [rows] = await db.execute('SELECT * FROM services WHERE category_id = ?', [category_id]);
    return rows;
  },

  async update(id, { name, type }) {
    await db.execute(
      'UPDATE services SET name = COALESCE(NULLIF(?, \'\'), name), type = COALESCE(NULLIF(?, \'\'), type) WHERE id = ?',
      [name || null, type || null, id]
    );
    return this.findById(id);
  },

  async delete(id) {
    await db.execute('DELETE FROM services WHERE id = ?', [id]);
    return true;
  },

  async countByCategory(category_id) {
    const [rows] = await db.execute('SELECT COUNT(*) as cnt FROM services WHERE category_id = ?', [category_id]);
    return rows[0].cnt;
  }
};

module.exports = Service;
