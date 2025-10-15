import { Express } from "express";
import { z } from "zod";
import { storage } from "./storage";
import { 
  hashPassword, 
  verifyPassword, 
  generateAccessToken, 
  generateRefreshToken,
  verifyRefreshToken,
  generateEmailVerificationToken,
  generatePasswordResetToken
} from "./auth";
import { insertUserSchema } from "@shared/schema";
import { Logger } from './logger';

// Validation schemas
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string(),
});

export function setupAuthRoutes(app: Express) {
  // Register endpoint
  app.post('/api/auth/register', async (req, res) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ 
          message: "Ya existe una cuenta con este email" 
        });
      }

      // Hash password
      const hashedPassword = await hashPassword(validatedData.password);
      
      // Generate email verification token
      const emailVerificationToken = generateEmailVerificationToken();

      // Create user
      const user = await storage.createUser({
        email: validatedData.email,
        password: hashedPassword,
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        authProvider: 'email',
        isEmailVerified: false, // TODO: Implement email verification
        emailVerificationToken,
      });

      // Set user in session
      req.login(user, (err) => {
        if (err) {
          Logger.error('Session login error during registration', 'auth', undefined, err);
          return res.status(500).json({ message: "Error en el inicio de sesión" });
        }
        
        // Explicitly save session before sending response
        req.session.save((saveErr) => {
          if (saveErr) {
            Logger.error('Session save error during registration', 'auth', undefined, saveErr);
            return res.status(500).json({ message: "Error guardando sesión" });
          }
          
          Logger.info('Registration successful, session saved', 'auth', { 
            userId: user.id,
            sessionID: req.sessionID 
          });
          
          res.status(201).json({
            message: "Cuenta creada exitosamente",
            user: {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              userType: user.userType,
              profileImageUrl: user.profileImageUrl,
            },
          });
        });
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Datos inválidos", 
          errors: error.errors 
        });
      }
      Logger.error('Registration error', 'auth', undefined, error instanceof Error ? error : new Error(String(error)));
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });

  // Login endpoint
  app.post('/api/auth/login', async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      
      // Find user by email
      const user = await storage.getUserByEmail(validatedData.email);
      if (!user || !user.password) {
        return res.status(401).json({ 
          message: "Credenciales inválidas" 
        });
      }

      // Verify password
      const isValidPassword = await verifyPassword(validatedData.password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ 
          message: "Credenciales inválidas" 
        });
      }

      // Update last login
      await storage.updateUser(user.id, {
        lastLoginAt: new Date()
      });

      // Set user in session
      req.login(user, (err) => {
        if (err) {
          Logger.error('Session login error during login', 'auth', undefined, err);
          return res.status(500).json({ message: "Error en el inicio de sesión" });
        }
        
        // Explicitly save session before sending response
        req.session.save((saveErr) => {
          if (saveErr) {
            Logger.error('Session save error during login', 'auth', undefined, saveErr);
            return res.status(500).json({ message: "Error guardando sesión" });
          }
          
          Logger.info('Login successful, session saved', 'auth', { 
            userId: user.id,
            sessionID: req.sessionID 
          });
          
          res.json({
            message: "Inicio de sesión exitoso",
            user: {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              userType: user.userType,
              profileImageUrl: user.profileImageUrl,
            },
          });
        });
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Datos inválidos", 
          errors: error.errors 
        });
      }
      Logger.error('Login error', 'auth', undefined, error instanceof Error ? error : new Error(String(error)));
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });


  // Get current user endpoint (session-based only)
  app.get('/api/auth/user', async (req: any, res) => {
    try {
      // Only check session authentication - simplified approach
      if (!req.isAuthenticated || !req.isAuthenticated() || !req.user) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const user = req.user;
      res.json({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        userType: user.userType,
        profileImageUrl: user.profileImageUrl,
        phone: user.phone,
        bio: user.bio,
        isEmailVerified: user.isEmailVerified,
        authProvider: user.authProvider,
        lastLoginAt: user.lastLoginAt,
        createdAt: user.createdAt,
      });
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });

  // Update user type endpoint (session-only)
  app.put('/api/auth/user/type', async (req: any, res) => {
    try {
      const { userType } = req.body;
      
      if (!['owner', 'investor'].includes(userType)) {
        return res.status(400).json({ message: "Tipo de usuario inválido" });
      }

      // Only check session authentication
      if (!req.isAuthenticated || !req.isAuthenticated() || !req.user) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const userId = req.user.id;
      const updatedUser = await storage.updateUser(userId, { userType });
      if (!updatedUser) {
        return res.status(404).json({ message: "Usuario no encontrado" });
      }

      // Update user in session
      req.user = updatedUser;

      res.json({
        message: "Tipo de usuario actualizado exitosamente",
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
          userType: updatedUser.userType,
          profileImageUrl: updatedUser.profileImageUrl,
        },
      });
    } catch (error) {
      console.error("Update user type error:", error);
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });

  // Logout endpoint
  app.get('/api/logout', async (req: any, res) => {
    try {
      // Clear session if using session-based auth
      if (req.logout) {
        await new Promise<void>((resolve, reject) => {
          req.logout((err: any) => {
            if (err) {
              console.error('Logout error:', err);
              reject(err);
            } else {
              resolve();
            }
          });
        });
      }

      // Clear session
      if (req.session) {
        await new Promise<void>((resolve, reject) => {
          req.session.destroy((err: any) => {
            if (err) {
              console.error('Session destroy error:', err);
              reject(err);
            } else {
              resolve();
            }
          });
        });
      }

      // Clear refresh token cookie
      res.clearCookie('refreshToken', { 
        httpOnly: true, 
        secure: process.env.USE_SECURE_COOKIES === 'true' || (process.env.NODE_ENV === 'production' && !process.env.DISABLE_SECURE_COOKIES), 
        sameSite: 'lax' 
      });

      // Clear session cookie if using express-session
      res.clearCookie('connect.sid', {
        httpOnly: true,
        secure: process.env.USE_SECURE_COOKIES === 'true' || (process.env.NODE_ENV === 'production' && !process.env.DISABLE_SECURE_COOKIES),
        sameSite: 'lax'
      });

      // Send HTML page that clears localStorage and redirects
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Cerrando sesión...</title>
        </head>
        <body>
          <script>
            // Clear JWT tokens from localStorage
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            
            // Redirect to home page
            window.location.href = '/';
          </script>
          <p>Cerrando sesión...</p>
        </body>
        </html>
      `);
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });

  // Password reset request endpoint (placeholder for future implementation)
  app.post('/api/auth/reset-password-request', async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ message: "Email es requerido" });
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        // Don't reveal if user exists for security
        return res.json({ message: "Si tu email está registrado, recibirás instrucciones para restablecer tu contraseña" });
      }

      // Generate reset token
      const resetToken = generatePasswordResetToken();
      const resetExpires = new Date(Date.now() + 3600000); // 1 hour

      await storage.updateUser(user.id, {
        passwordResetToken: resetToken,
        passwordResetExpires: resetExpires,
      });

      // TODO: Send email with reset link
      Logger.debug('Password reset token generated', 'auth', { email, tokenLength: resetToken.length });

      res.json({ message: "Si tu email está registrado, recibirás instrucciones para restablecer tu contraseña" });
    } catch (error) {
      Logger.error('Password reset request error', 'auth', undefined, error instanceof Error ? error : new Error(String(error)));
      res.status(500).json({ message: "Error interno del servidor" });
    }
  });
}