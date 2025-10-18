const Transaction = require('../models/Transaction');

async function createTransaction(input) {
  return Transaction.create(input);
}

async function listTransactions() {
  return Transaction.find().limit(100).sort({ createdAt: -1 });
}

module.exports = { createTransaction, listTransactions };


