/* Simple seeder for the backend
   This script connects to MongoDB using the existing connectMongo helper,
   and inserts example documents for Category, User (client + affiliate), Affiliate,
   Service, Order and Transaction.

   Usage: node src/seed/seed.js
*/

// load environment variables from .env
require('dotenv').config();

const connectMongo = require('../config/mongo');
const { hashPassword } = require('../utils/auth');

const Category = require('../models/Category');
const User = require('../models/User');
const Affiliate = require('../models/Affiliate');
const Service = require('../models/Service');
const Order = require('../models/Order');
const Transaction = require('../models/Transaction');

async function up() {
  await connectMongo();

  console.log('Clearing collections (categories, users, affiliates, services, orders, transactions)');
  try {
    await Promise.all([
      Category.deleteMany({}),
      User.deleteMany({}),
      Affiliate.deleteMany({}),
      Service.deleteMany({}),
      Order.deleteMany({}),
      Transaction.deleteMany({}),
    ]);
  } catch (err) {
    console.error('Error clearing collections', err);
  }

  // Create categories
  const categoriesData = [
    { name: 'Plumbing', icon: 'wrench', order: 1 },
    { name: 'Electrical', icon: 'bolt', order: 2 },
    { name: 'Cleaning', icon: 'broom', order: 3 },
  ];

  const categories = await Category.insertMany(categoriesData);
  console.log(`Inserted ${categories.length} categories`);

  // Create users: client, affiliate and admin
  const clientPassword = await hashPassword('clientpass');
  const affiliatePassword = await hashPassword('affiliatepass');
  const adminPassword = await hashPassword('adminpass');

  const client = await User.create({
    role: 'client',
    name: 'Alice Client',
    email: 'alice@example.com',
    phone: '+51123456789',
    password: clientPassword,
  });

  const affiliateUser = await User.create({
    role: 'affiliate',
    name: 'Bob Affiliate',
    email: 'bob@example.com',
    phone: '+51987654321',
    password: affiliatePassword,
  });

  const admin = await User.create({
    role: 'admin',
    name: 'Admin User',
    email: 'admin@example.com',
    phone: '+51000000000',
    password: adminPassword,
  });

  console.log('Created users:', client.email, affiliateUser.email, admin.email);

  // Create affiliate profile
  const affiliateProfile = await Affiliate.create({
    affiliateId: affiliateUser._id,
    dni: '12345678',
    status: 'approved',
    termsAccepted: true,
  });

  console.log('Created affiliate profile for', affiliateUser.email);

  // Create a service by the affiliate
  const service = await Service.create({
    affiliateId: affiliateUser._id,
    category: categories[0].name,
    title: 'Fix leaky faucet',
    description: 'Quick faucet repair and replacement of worn parts.',
    price: 50,
    images: [],
    location: { lat: -12.0464, lng: -77.0428 },
    status: 'active',
  });

  console.log('Created service', service.title);

  // Create an order from client for that service
  const commission = Number((service.price * 0.05).toFixed(2));
  const order = await Order.create({
    clientId: client._id,
    serviceId: service._id,
    affiliateId: affiliateUser._id,
    amount: service.price,
    commission,
    paymentMethod: 'yape',
    paymentStatus: 'completed',
  });

  console.log('Created order', order._id.toString());

  // Create a transaction
  const platformAmount = commission;
  const affiliateAmount = Number((service.price - commission).toFixed(2));
  const transaction = await Transaction.create({
    orderId: order._id,
    affiliateAmount,
    platformAmount,
    paymentGatewayId: 'gw_123456',
    status: 'completed',
  });

  console.log('Created transaction', transaction._id.toString());

  console.log('Seeding completed.');
  process.exit(0);
}

up().catch((err) => {
  console.error('Seeder failed', err);
  process.exit(1);
});
