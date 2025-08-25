const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Set environment variables
process.env.DATABASE_URL = 'file:./prisma/dev.db';

console.log('Installing dependencies...');
try {
  // Install dependencies
  execSync('npm install', { stdio: 'inherit' });
  
  console.log('\nGenerating Prisma client...');
  // Generate Prisma client
  execSync('npx prisma generate', { stdio: 'inherit' });
  
  console.log('\nSetting up database...');
  // Push the schema to the database
  execSync('npx prisma db push --accept-data-loss', { stdio: 'inherit' });
  
  console.log('\nSetup completed successfully!');
  console.log('You can now start the development server with: npm run dev');
} catch (error) {
  console.error('\nError during setup:', error.message);
  process.exit(1);
}
