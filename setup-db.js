const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Create .env file content
const envContent = `DATABASE_URL="file:./prisma/dev.db"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
`;

// Write to .env file
try {
  fs.writeFileSync(path.join(__dirname, '.env'), envContent);
  console.log('✅ Created .env file');
  
  // Set environment variables for current process
  process.env.DATABASE_URL = 'file:./prisma/dev.db';
  
  // Run Prisma commands
  console.log('🚀 Setting up database...');
  execSync('npx prisma generate', { stdio: 'inherit' });
  execSync('npx prisma migrate reset --force', { stdio: 'inherit' });
  
  console.log('\n🎉 Database setup complete!');
  console.log('You can now start the development server with:');
  console.log('npm run dev\n');
  
  console.log('Admin credentials:');
  console.log('Email: admin@university.edu');
  console.log('Password: password');
  
} catch (error) {
  console.error('❌ Error during setup:', error.message);
}
