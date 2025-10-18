const { createTransaction, listTransactions } = require('../services/transactions.service');

async function create(req, res, next) {
  try {
    const tx = await createTransaction(req.body);
    res.status(201).json(tx);
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const items = await listTransactions();
    res.json(items);
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list };


