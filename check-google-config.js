import { config } from './backend/src/config/index.js';

console.log('Google Client ID from config:', config.googleClientId);
console.log('Expected Client ID:', '27119501134-d63u0rsc9194tbctr7pa0j2qdlc9e2vp.apps.googleusercontent.com');
console.log('Match:', config.googleClientId === '27119501134-d63u0rsc9194tbctr7pa0j2qdlc9e2vp.apps.googleusercontent.com');
