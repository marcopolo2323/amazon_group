const Affiliate = require('../models/Affiliate');

async function createAffiliate(input) {
  return Affiliate.create(input);
}

async function listAffiliates() {
  return Affiliate.find().limit(100).sort({ createdAt: -1 });
}

module.exports = { createAffiliate, listAffiliates };


