const db = require('../config/db');
const Service = require('../models/Service');
const PriceOption = require('../models/PriceOption');
const Category = require('../models/Category');

exports.createService = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const { categoryId } = req.params;
    const { name, type, priceOptions } = req.body || {};

    if (!name || !type) {
      await connection.rollback();
      return res.status(400).json({ message: 'name and type are required' });
    }
    if (!['Normal', 'VIP'].includes(type)) {
      await connection.rollback();
      return res.status(400).json({ message: 'Invalid type' });
    }
    const category = await Category.findById(categoryId);
    if (!category) {
      await connection.rollback();
      return res.status(404).json({ message: 'Category not found' });
    }

    const [ins] = await connection.execute(
      'INSERT INTO services (category_id, name, type) VALUES (?, ?, ?)',
      [categoryId, name, type]
    );
    const serviceId = ins.insertId;

    let createdOptions = [];
    if (Array.isArray(priceOptions) && priceOptions.length) {
      const opts = priceOptions.map(po => [serviceId, po.duration, po.price, po.type]);
      const placeholders = priceOptions.map(() => '(?, ?, ?, ?)').join(',');
      await connection.execute(
        'INSERT INTO price_options (service_id, duration, price, type) VALUES ' + placeholders,
        opts.flat()
      );
      const [rows] = await connection.execute('SELECT * FROM price_options WHERE service_id = ?', [serviceId]);
      createdOptions = rows;
    }

    await connection.commit();
    const [serviceRows] = await connection.execute('SELECT * FROM services WHERE id = ?', [serviceId]);
    const serviceObj = serviceRows[0] || null;
    serviceObj.priceOptions = createdOptions;
    res.status(201).json(serviceObj);
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
};

exports.listServices = async (req, res) => {
  try {
    const { categoryId } = req.params;
    const category = await Category.findById(categoryId);
    if (!category) return res.status(404).json({ message: 'Category not found' });

    const services = await Service.findByCategory(categoryId);
    const result = [];
    for (const s of services) {
      const po = await PriceOption.findByService(s.id);
      result.push({ ...s, priceOptions: po });
    }
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteService = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const { categoryId, serviceId } = req.params;

    const srv = await Service.findById(serviceId);
    if (!srv || String(srv.category_id) !== String(categoryId)) {
      await connection.rollback();
      return res.status(404).json({ message: 'Service not found in this category' });
    }

    await connection.execute('DELETE FROM price_options WHERE service_id = ?', [serviceId]);
    await connection.execute('DELETE FROM services WHERE id = ?', [serviceId]);

    await connection.commit();
    res.json({ message: 'Service and its price options removed' });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
};

exports.updateService = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const { categoryId, serviceId } = req.params;
    const { name, type, priceOptions } = req.body || {};

    const srv = await Service.findById(serviceId);
    if (!srv || String(srv.category_id) !== String(categoryId)) {
      await connection.rollback();
      return res.status(404).json({ message: 'Service not found in this category' });
    }

    if (type && !['Normal', 'VIP'].includes(type)) {
      await connection.rollback();
      return res.status(400).json({ message: 'Invalid type' });
    }

    // Update service fields if provided
    if (name || type) {
      await connection.execute(
        'UPDATE services SET name = COALESCE(NULLIF(?, \'\'), name), type = COALESCE(NULLIF(?, \'\'), type) WHERE id = ?',
        [name || null, type || null, serviceId]
      );
    }

    let finalPriceOptions;
    if (Array.isArray(priceOptions)) {
      // Replace price options: delete existing, insert new if any
      await connection.execute('DELETE FROM price_options WHERE service_id = ?', [serviceId]);
      if (priceOptions.length) {
        const placeholders = priceOptions.map(() => '(?, ?, ?, ?)').join(',');
        const flat = [];
        for (const po of priceOptions) flat.push(serviceId, po.duration, po.price, po.type);
        await connection.execute(
          'INSERT INTO price_options (service_id, duration, price, type) VALUES ' + placeholders,
          flat
        );
      }
      const [rows] = await connection.execute('SELECT * FROM price_options WHERE service_id = ?', [serviceId]);
      finalPriceOptions = rows;
    } else {
      finalPriceOptions = await PriceOption.findByService(serviceId);
    }

    await connection.commit();
    const [srows] = await connection.execute('SELECT * FROM services WHERE id = ?', [serviceId]);
    const serviceObj = srows[0];
    serviceObj.priceOptions = finalPriceOptions;
    res.json(serviceObj);
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  } finally {
    connection.release();
  }
};
