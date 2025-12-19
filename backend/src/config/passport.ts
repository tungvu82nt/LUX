import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import config from './index.js';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { generateToken } from '../services/authService.js';
import logger from '../utils/logger.js';

// Debug logging - check what client ID is being used
console.log('=== GOOGLE CLIENT ID DEBUG ===');
console.log('Client ID from config:', config.googleClientId);
console.log('Client ID length:', config.googleClientId.length);
console.log('=============================');


// Configure Google OAuth 2.0 strategy
passport.use(
  new GoogleStrategy(
    {
      clientID: config.googleClientId,
      clientSecret: config.googleClientSecret,
      callbackURL: config.googleCallbackUrl,
      scope: ['profile', 'email'],
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Validate profile data
        const userEmail = profile.emails?.[0]?.value;
        if (!userEmail) {
          logger.error('Google OAuth failed: No email provided by Google', {
            profileId: profile.id,
            profile: { ...profile, emails: undefined } // Don't log actual emails
          });
          return done(new Error('Google authentication failed: No email provided'));
        }

        // Check if user already exists
        let existingUser;
        try {
          [existingUser] = await db
            .select()
            .from(users)
            .where(eq(users.email, userEmail))
            .limit(1);
        } catch (dbError) {
          logger.error('Database error checking existing user during Google OAuth', {
            error: dbError instanceof Error ? dbError.message : 'Unknown database error',
            email: userEmail
          });
          return done(new Error('Failed to check existing user'));
        }

        if (existingUser) {
          // User exists, generate token
          const token = generateToken({
            userId: existingUser.id,
            email: existingUser.email,
            role: existingUser.role,
          });

          logger.info('Google OAuth: Existing user logged in', {
            userId: existingUser.id,
            email: existingUser.email
          });

          return done(null, { user: existingUser, token });
        }

        // User doesn't exist, create a new one
        let newUser;
        try {
          [newUser] = await db
            .insert(users)
            .values({
              email: userEmail,
              password: '', // Empty password for OAuth users
              firstName: profile.name?.givenName || '',
              lastName: profile.name?.familyName || '',
              role: 'customer',
              isActive: true,
            })
            .returning();
        } catch (dbError) {
          logger.error('Database error creating new user during Google OAuth', {
            error: dbError instanceof Error ? dbError.message : 'Unknown database error',
            email: userEmail
          });
          return done(new Error('Failed to create new user'));
        }

        // Generate token for new user
        const token = generateToken({
          userId: newUser.id,
          email: newUser.email,
          role: newUser.role,
        });

        logger.info('Google OAuth: New user created', {
          userId: newUser.id,
          email: newUser.email
        });

        return done(null, { user: newUser, token });
      } catch (error) {
        logger.error('Unexpected error during Google OAuth', {
          error: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : undefined
        });
        return done(new Error('Google authentication failed'));
      }
    }
  )
);

export default passport;