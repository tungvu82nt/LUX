const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, 'backend', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');

console.log('=== .env file content ===');
console.log(envContent);
console.log('==========================');

// Extract Google Client ID
const googleClientIdMatch = envContent.match(/GOOGLE_CLIENT_ID=(.*)/);
if (googleClientIdMatch) {
  const googleClientId = googleClientIdMatch[1].trim();
  console.log('Google Client ID from .env:', googleClientId);
  console.log('Expected Client ID:', '27119501134-d63u0rsc9194tbctr7pa0j2qdlc9e2vp.apps.googleusercontent.com');
  console.log('Match:', googleClientId === '27119501134-d63u0rsc9194tbctr7pa0j2qdlc9e2vp.apps.googleusercontent.com');
} else {
  console.log('Google Client ID not found in .env file');
}
