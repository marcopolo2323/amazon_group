const { createAffiliate, listAffiliates } = require('../services/affiliates.service');

async function create(req, res, next) {
  try {
    const affiliate = await createAffiliate(req.body);
    res.status(201).json(affiliate);
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const items = await listAffiliates();
    res.json(items);
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list };


