import * as bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import crypto from "crypto";
import { Logger } from './logger';

// Session configuration
export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  // In Replit, we're always served over HTTPS (even in dev), so secure should be true
  const isReplit = process.env.REPL_ID !== undefined;
  const shouldUseSecure = process.env.USE_SECURE_COOKIES === 'true' || 
                          (process.env.NODE_ENV === 'production' && !process.env.DISABLE_SECURE_COOKIES) ||
                          isReplit;
  
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: shouldUseSecure,
      sameSite: 'lax', // Use 'lax' as frontend and backend are on same domain in Replit
      maxAge: sessionTtl,
    },
  });
}

// Password utilities
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return await bcrypt.compare(password, hash);
}

// JWT utilities
export function generateAccessToken(userId: string): string {
  return jwt.sign(
    { userId, type: 'access' },
    process.env.JWT_SECRET!,
    { expiresIn: '15m' }
  );
}

export function generateRefreshToken(userId: string): string {
  return jwt.sign(
    { userId, type: 'refresh' },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  );
}

export function verifyAccessToken(token: string): { userId: string } | null {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    if (decoded.type === 'access') {
      return { userId: decoded.userId };
    }
    return null;
  } catch {
    return null;
  }
}

export function verifyRefreshToken(token: string): { userId: string } | null {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    if (decoded.type === 'refresh') {
      return { userId: decoded.userId };
    }
    return null;
  } catch {
    return null;
  }
}

// Email verification utilities
export function generateEmailVerificationToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function generatePasswordResetToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

// Setup authentication
export async function setupAuth(app: Express) {
  // Don't initialize Google OAuth if OIDC is being used
  if (process.env.ISSUER_URL || process.env.AUTH_PROVIDER === 'oidc') {
    throw new Error('Google OAuth setup should not be called when OIDC is active');
  }
  
  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  // Configure passport serialization (needed for both Google OAuth and local auth)
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });

  // Configure Google OAuth Strategy
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    // Use the actual Replit domain for OAuth callback
    const baseUrl = process.env.NODE_ENV === 'production' 
      ? 'https://wivobe.com' 
      : `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`;
    
    const callbackURL = `${baseUrl}/api/auth/google/callback`;
    
    Logger.info('Google OAuth callback URL configured', 'auth', { callbackURL });
    
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: callbackURL
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) {
          return done(new Error('No email found in Google profile'), false);
        }

        // Check if user exists by Google ID
        let user = await storage.getUserByGoogleId(profile.id);
        
        if (!user) {
          // Check if user exists by email
          user = await storage.getUserByEmail(email);
          
          if (user) {
            // Link Google account to existing user
            await storage.updateUser(user.id, {
              googleId: profile.id,
              authProvider: 'google',
              profileImageUrl: profile.photos?.[0]?.value || user.profileImageUrl,
              lastLoginAt: new Date()
            });
          } else {
            // Create new user
            user = await storage.createUser({
              email,
              firstName: profile.name?.givenName || '',
              lastName: profile.name?.familyName || '',
              profileImageUrl: profile.photos?.[0]?.value,
              googleId: profile.id,
              authProvider: 'google',
              isEmailVerified: true,
              lastLoginAt: new Date()
            });
          }
        } else {
          // Update last login
          await storage.updateUser(user.id, {
            lastLoginAt: new Date()
          });
        }

        return done(null, user);
      } catch (error) {
        Logger.error('Google OAuth error', 'auth', undefined, error as Error);
        return done(error, false);
      }
    }));
  }

  // Google OAuth routes
  app.get('/api/auth/google', (req, res, next) => {
    Logger.info('Google OAuth login initiated', 'auth', { userAgent: req.headers['user-agent'] });
    passport.authenticate('google', { scope: ['profile', 'email'] })(req, res, next);
  });

  app.get('/api/auth/google/callback', (req, res, next) => {
    Logger.info('Google OAuth callback received', 'auth', { 
      userAgent: req.headers['user-agent'] 
    });
    
    passport.authenticate('google', { 
      failureRedirect: '/login?error=google_auth_failed' 
    }, (err, user, info) => {
      if (err) {
        Logger.error('Google OAuth callback error', 'auth', undefined, err);
        return res.redirect('/login?error=auth_error');
      }
      
      if (!user) {
        Logger.warn('Google OAuth callback - no user', 'auth', { info });
        return res.redirect('/login?error=no_user');
      }
      
      Logger.info('Google OAuth callback successful', 'auth', { userId: user.id });
      
      req.logIn(user, (err) => {
        if (err) {
          Logger.error('Session login error in callback', 'auth', undefined, err);
          return res.redirect('/login?error=session_error');
        }
        
        // Explicitly save session before redirecting
        req.session.save((saveErr) => {
          if (saveErr) {
            Logger.error('Session save error in Google callback', 'auth', undefined, saveErr);
            return res.redirect('/login?error=session_save_error');
          }
          
          Logger.info('User successfully logged in via Google, session saved', 'auth', { 
            userId: user.id,
            sessionID: req.sessionID 
          });
          res.redirect('/welcome');
        });
      });
    })(req, res, next);
  });

  // Logout route
  app.post('/api/auth/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: 'Logout failed' });
      }
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ message: 'Session destruction failed' });
        }
        // Clear cookies with same secure logic as other endpoints
        res.clearCookie('connect.sid', {
          httpOnly: true,
          secure: process.env.USE_SECURE_COOKIES === 'true' || (process.env.NODE_ENV === 'production' && !process.env.DISABLE_SECURE_COOKIES),
          sameSite: 'lax'
        });
        res.clearCookie('refreshToken', {
          httpOnly: true,
          secure: process.env.USE_SECURE_COOKIES === 'true' || (process.env.NODE_ENV === 'production' && !process.env.DISABLE_SECURE_COOKIES),
          sameSite: 'lax'
        });
        res.json({ message: 'Logged out successfully' });
      });
    });
  });
}

// Authentication middleware (session-based only)
export const isAuthenticated: RequestHandler = async (req, res, next) => {
  // Check if user is authenticated via session
  if (req.isAuthenticated && req.isAuthenticated() && req.user) {
    return next();
  }

  return res.status(401).json({ message: "Unauthorized" });
};

// Role-based authorization middleware
export const requireRole = (role: 'owner' | 'investor') => {
  return (req: any, res: any, next: any) => {
    if (!req.user || req.user.userType !== role) {
      return res.status(403).json({ message: `Access denied. ${role} role required.` });
    }
    next();
  };
};