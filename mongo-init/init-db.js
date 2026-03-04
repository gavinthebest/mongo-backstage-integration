/* Initialize the Backstage Database with Sample Data
*/
db = db.getSiblingDB('backstage_db');
db.createCollection('services');

// Seed data only. New documents added later (e.g. via Compass or mongosh)
// are picked up by Backstage on the next sync (every 10 min or on backend restart).
db.services.insertMany([
  {
    name: 'payment-gateway-api',
    description: 'Core microservice for processing global transactions.',
    owner: 'finance-department',
    lifecycle: 'production'
  },
  {
    name: 'user-auth-service',
    description: 'Handles OAuth2 and Identity Management.',
    owner: 'security-team',
    lifecycle: 'production'
  },
  {
    name: 'mongo-inventory-service',
    description: 'Internal tool for managing MongoDB cluster metadata.',
    owner: 'platform-engineering',
    lifecycle: 'experimental'
  }
]);