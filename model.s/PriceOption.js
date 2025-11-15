const db = require('../config/db');

const PriceOption = {
  async createMany(options = []) {
    if (!options.length) return [];
    const values = [];
    const placeholders = options.map(() => '(?, ?, ?, ?)').join(',');
    for (const opt of options) {
      values.push(opt.service_id, opt.duration, opt.price, opt.type);
    }
    const sql = 'INSERT INTO price_options (service_id, duration, price, type) VALUES ' + placeholders;
    const [res] = await db.execute(sql, values);
    const [rows] = await db.execute('SELECT * FROM price_options WHERE service_id = ? ORDER BY id', [options[0].service_id]);
    return rows;
  },

  async findByService(service_id) {
    const [rows] = await db.execute('SELECT * FROM price_options WHERE service_id = ?', [service_id]);
    return rows;
  },

  async deleteByService(service_id) {
    await db.execute('DELETE FROM price_options WHERE service_id = ?', [service_id]);
    return true;
  }
};

module.exports = PriceOption;
