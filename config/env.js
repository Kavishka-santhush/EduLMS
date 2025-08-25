// Environment configuration
module.exports = {
  database: {
    url: process.env.DATABASE_URL || 'file:./dev.db',
  },
  // Add other environment variables here
};
