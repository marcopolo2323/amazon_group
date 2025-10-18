const Service = require('../models/Service');

async function createService(input) {
  return Service.create(input);
}

async function listServices() {
  return Service.find().limit(100).sort({ createdAt: -1 });
}

async function updateService(id, update) {
  const allowed = [
    'category','title','description','price','images','locationText','subType','transaction','type','brand','peopleCount','contactEmail','location','status'
  ];
  const payload = {};
  for (const k of allowed) {
    if (update[k] !== undefined) payload[k] = update[k];
  }
  return Service.findByIdAndUpdate(id, payload, { new: true, runValidators: true });
}

module.exports = { createService, listServices, updateService };


