import express, { type Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth as setupGoogleAuth, isAuthenticated as isGoogleAuthenticated, getSession as getGoogleSession } from "./auth";
import { setupAuth as setupOidcAuth, isAuthenticated as isOidcAuthenticated, getSession as getOidcSession } from "./replitAuth";
import { setupAuthRoutes } from "./authRoutes";
import { insertPropertySchema, insertProposalSchema, insertMessageSchema, insertAiChatConversationSchema, insertAiChatMessageSchema } from "@shared/schema";
import { z } from "zod";
import multer from "multer";
import path from "path";
import { parse as parseCookie } from "cookie";
import cookieSignature from "cookie-signature";
import type { IncomingMessage } from "http";
import { db } from "./db";
import { eq, and, sql } from "drizzle-orm";
import { aiService } from "./aiService";
import { PushService } from "./pushService";
import { insertPushSubscriptionSchema } from "@shared/schema";
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Store WebSocket connections by user ID
const userConnections = new Map<string, WebSocket[]>();

// Helper function to authenticate WebSocket connection using HTTP session
async function authenticateWebSocket(req: IncomingMessage): Promise<string | null> {
  try {
    const cookieHeader = req.headers.cookie;
    if (!cookieHeader) {
      return null;
    }

    const cookies = parseCookie(cookieHeader);
    const sessionCookieName = 'connect.sid';
    let sessionId = cookies[sessionCookieName];
    
    if (!sessionId) {
      return null;
    }

    // Unsign the session ID if it's signed
    const sessionSecret = process.env.SESSION_SECRET!;
    if (sessionId.startsWith('s:')) {
      const unsigned = cookieSignature.unsign(sessionId.slice(2), sessionSecret);
      if (unsigned === false) {
        return null;
      }
      sessionId = unsigned;
    }

    // Query the session store using Drizzle ORM
    const { sessions } = await import('@shared/schema');
    const result = await db
      .select({ sess: sessions.sess })
      .from(sessions)
      .where(and(
        eq(sessions.sid, sessionId),
        sql`${sessions.expire} > NOW()`
      ))
      .limit(1);
    
    if (result.length === 0) {
      return null;
    }

    const sessionData = result[0].sess as any;
    if (!sessionData.passport?.user) {
      return null;
    }

    return sessionData.passport.user; // This is the user ID
  } catch (error) {
    console.error('Error authenticating WebSocket:', error);
    return null;
  }
}

// Helper function to send real-time notifications
function notifyUser(userId: string, message: any) {
  console.log('🔔 notifyUser called:', {
    userId,
    messageType: message.type,
    propertyId: message.propertyId,
    totalUserConnections: userConnections.size,
    allConnectedUsers: Array.from(userConnections.keys())
  });
  
  const connections = userConnections.get(userId);
  
  console.log('📡 User connection status:', {
    userId,
    hasConnections: !!connections,
    connectionCount: connections?.length || 0
  });
  
  if (connections && connections.length > 0) {
    let sentCount = 0;
    connections.forEach((ws, index) => {
      console.log(`🔌 Connection ${index} state:`, ws.readyState === WebSocket.OPEN ? 'OPEN' : 'CLOSED');
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
        sentCount++;
        console.log(`✅ Message sent to connection ${index}:`, message.type);
      }
    });
    console.log(`📨 Total messages sent: ${sentCount}/${connections.length}`);
  } else {
    console.log('⚠️ No WebSocket connections found for user:', userId);
  }
}

const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(null, false);
    }
  },
});

// Separate upload middleware for contract analysis
const contractUpload = multer({
  dest: 'uploads/contracts/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit for contracts
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'text/plain', 'text/txt'];
    if (allowedTypes.includes(file.mimetype) || file.originalname.toLowerCase().endsWith('.txt')) {
      cb(null, true);
    } else {
      cb(null, false);
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup authentication system - choose provider based on environment
  let isAuthenticated: any;
  
  if (process.env.ISSUER_URL || process.env.AUTH_PROVIDER === 'oidc') {
    // Use Replit OIDC for testing and when ISSUER_URL is provided
    console.log('🔑 Using OIDC authentication (test mode)');
    await setupOidcAuth(app);
    isAuthenticated = isOidcAuthenticated;
    
    // Add compatibility routes for Google OAuth paths when using OIDC
    app.get('/api/auth/google', (req, res) => {
      res.redirect('/api/login');
    });
    
    app.get('/api/auth/google/callback', (req, res) => {
      res.redirect('/api/callback');
    });
    
    // Add /api/auth/user route for OIDC compatibility
    app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
      try {
        const user = await storage.getUser(req.user.claims.sub);
        if (user) {
          res.json({
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            userType: user.userType,
            profileImageUrl: user.profileImageUrl,
          });
        } else {
          res.status(404).json({ message: "User not found" });
        }
      } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ message: "Internal server error" });
      }
    });
  } else {
    // Use Google OAuth for production
    console.log('🔑 Using Google OAuth authentication');
    await setupGoogleAuth(app);
    isAuthenticated = isGoogleAuthenticated;
    // Setup authentication routes (only for Google OAuth)
    setupAuthRoutes(app);
  }

  // Session debug middleware - logs session info after auth is configured
  app.use((req: any, res, next) => {
    if (req.sessionID && req.path.startsWith('/api')) {
      const hasUser = req.user ? 'YES' : 'NO';
      const isAuth = req.isAuthenticated && req.isAuthenticated() ? 'YES' : 'NO';
      
      // Only log for auth-related endpoints or when user exists
      if (req.path.includes('/auth') || hasUser === 'YES') {
        console.log(`[Session] ${req.method} ${req.path} | SID: ${req.sessionID?.slice(0, 8)}... | User: ${hasUser} | Auth: ${isAuth}`);
      }
    }
    next();
  });

  // Email validation endpoint
  app.post('/api/auth/validate-email', async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({ 
          valid: false, 
          message: "Email is required" 
        });
      }
      
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ 
          valid: false, 
          message: "Invalid email format" 
        });
      }
      
      // Store email in session for later use during OAuth
      (req.session as any).pendingEmail = email;
      
      res.json({ 
        valid: true, 
        message: "Email validated successfully",
        next: "/api/login"
      });
      
    } catch (error) {
      console.error("Error validating email:", error);
      res.status(500).json({ 
        valid: false, 
        message: "Server error during validation" 
      });
    }
  });

  app.put('/api/auth/user/type', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const { userType } = req.body;
      
      if (!['owner', 'investor'].includes(userType)) {
        return res.status(400).json({ message: "Invalid user type. Must be 'owner' or 'investor'" });
      }

      // Get current user
      const currentUser = await storage.getUser(userId);
      if (!currentUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Update user type
      const updatedUser = await storage.upsertUser({
        id: userId,
        email: currentUser.email,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        profileImageUrl: currentUser.profileImageUrl,
        userType: userType,
      });

      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user type:", error);
      res.status(500).json({ message: "Failed to update user type" });
    }
  });

  // Property routes
  app.get('/api/properties', async (req, res) => {
    try {
      const filters = {
        city: req.query.city as string,
        minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
        maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
        minSurface: req.query.minSurface ? Number(req.query.minSurface) : undefined,
        maxSurface: req.query.maxSurface ? Number(req.query.maxSurface) : undefined,
        bedrooms: req.query.bedrooms ? Number(req.query.bedrooms) : undefined,
        bathrooms: req.query.bathrooms ? Number(req.query.bathrooms) : undefined,
        currentState: req.query.currentState as string,
        search: req.query.search as string,
        limit: req.query.limit ? Number(req.query.limit) : undefined,
        offset: req.query.offset ? Number(req.query.offset) : undefined,
      };

      const properties = await storage.getProperties(filters);
      res.json(properties);
    } catch (error) {
      console.error("Error fetching properties:", error);
      res.status(500).json({ message: "Failed to fetch properties" });
    }
  });

  app.get('/api/properties/featured', async (req, res) => {
    try {
      const limit = req.query.limit ? Number(req.query.limit) : 3;
      const properties = await storage.getFeaturedProperties(limit);
      res.json(properties);
    } catch (error) {
      console.error("Error fetching featured properties:", error);
      res.status(500).json({ message: "Failed to fetch featured properties" });
    }
  });

  app.get('/api/properties/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const property = await storage.getProperty(id);
      
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }

      // Increment view count (don't await to not slow down response)
      storage.incrementPropertyViews(id).catch(console.error);

      res.json(property);
    } catch (error) {
      console.error("Error fetching property:", error);
      res.status(500).json({ message: "Failed to fetch property" });
    }
  });

  app.post('/api/properties', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.userType !== 'owner') {
        return res.status(403).json({ message: "Only property owners can create properties" });
      }

      const propertyData = insertPropertySchema.parse({
        ...req.body,
        ownerId: userId,
      });

      const property = await storage.createProperty(propertyData);
      res.status(201).json(property);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid property data", errors: error.errors });
      }
      console.error("Error creating property:", error);
      res.status(500).json({ message: "Failed to create property" });
    }
  });

  app.put('/api/properties/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.user?.claims?.sub;
      
      const property = await storage.getProperty(id);
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      if (property.ownerId !== userId) {
        return res.status(403).json({ message: "You can only edit your own properties" });
      }

      const updates = insertPropertySchema.partial().parse(req.body);
      const updatedProperty = await storage.updateProperty(id, updates);
      
      res.json(updatedProperty);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid property data", errors: error.errors });
      }
      console.error("Error updating property:", error);
      res.status(500).json({ message: "Failed to update property" });
    }
  });

  app.delete('/api/properties/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user?.id || req.user?.claims?.sub;
      
      const property = await storage.getProperty(id);
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      if (property.ownerId !== userId) {
        return res.status(403).json({ message: "You can only delete your own properties" });
      }

      const deleted = await storage.deleteProperty(id);
      if (deleted) {
        res.json({ message: "Property deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete property" });
      }
    } catch (error) {
      console.error("Error deleting property:", error);
      res.status(500).json({ message: "Failed to delete property" });
    }
  });

  // User property routes
  app.get('/api/users/:userId/properties', isAuthenticated, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const currentUserId = req.user?.id || req.user?.claims?.sub;
      
      // Users can only view their own properties
      if (userId !== currentUserId) {
        return res.status(403).json({ message: "You can only view your own properties" });
      }

      const properties = await storage.getUserProperties(userId);
      res.json(properties);
    } catch (error) {
      console.error("Error fetching user properties:", error);
      res.status(500).json({ message: "Failed to fetch user properties" });
    }
  });

  // Proposal routes
  app.post('/api/proposals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.userType !== 'investor') {
        return res.status(403).json({ message: "Only investors can create proposals" });
      }

      const { propertyId, message, investmentAmount, expectedReturn } = req.body;
      
      // Get property to find owner
      const property = await storage.getProperty(propertyId);
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }

      const proposalData = insertProposalSchema.parse({
        propertyId,
        investorId: userId,
        ownerId: property.ownerId,
        message,
        investmentAmount,
        expectedReturn,
      });

      const proposal = await storage.createProposal(proposalData);
      res.status(201).json(proposal);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid proposal data", errors: error.errors });
      }
      console.error("Error creating proposal:", error);
      res.status(500).json({ message: "Failed to create proposal" });
    }
  });

  app.get('/api/proposals/sent', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const proposals = await storage.getUserProposals(userId, true);
      res.json(proposals);
    } catch (error) {
      console.error("Error fetching sent proposals:", error);
      res.status(500).json({ message: "Failed to fetch sent proposals" });
    }
  });

  app.get('/api/proposals/received', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const proposals = await storage.getUserProposals(userId, false);
      res.json(proposals);
    } catch (error) {
      console.error("Error fetching received proposals:", error);
      res.status(500).json({ message: "Failed to fetch received proposals" });
    }
  });

  app.put('/api/proposals/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const userId = req.user?.id || req.user?.claims?.sub;
      
      if (!['accepted', 'rejected'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const proposal = await storage.getProposal(id);
      if (!proposal) {
        return res.status(404).json({ message: "Proposal not found" });
      }
      
      if (proposal.ownerId !== userId) {
        return res.status(403).json({ message: "You can only update proposals for your properties" });
      }

      const updatedProposal = await storage.updateProposalStatus(id, status);
      res.json(updatedProposal);
    } catch (error) {
      console.error("Error updating proposal status:", error);
      res.status(500).json({ message: "Failed to update proposal status" });
    }
  });

  // Favorites routes
  app.post('/api/favorites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const { propertyId } = req.body;

      const favorite = await storage.addToFavorites(userId, propertyId);
      res.status(201).json(favorite);
    } catch (error) {
      console.error("Error adding to favorites:", error);
      res.status(500).json({ message: "Failed to add to favorites" });
    }
  });

  app.delete('/api/favorites/:propertyId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const { propertyId } = req.params;

      const removed = await storage.removeFromFavorites(userId, propertyId);
      if (removed) {
        res.json({ message: "Removed from favorites" });
      } else {
        res.status(404).json({ message: "Favorite not found" });
      }
    } catch (error) {
      console.error("Error removing from favorites:", error);
      res.status(500).json({ message: "Failed to remove from favorites" });
    }
  });

  app.get('/api/favorites', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const favorites = await storage.getUserFavorites(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  app.get('/api/favorites/:propertyId/check', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const { propertyId } = req.params;
      
      const isFavorite = await storage.isFavorite(userId, propertyId);
      res.json({ isFavorite });
    } catch (error) {
      console.error("Error checking favorite status:", error);
      res.status(500).json({ message: "Failed to check favorite status" });
    }
  });

  // Image upload route
  app.post('/api/upload/images', isAuthenticated, upload.array('images', 10), async (req: any, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: "No images uploaded" });
      }

      // In a real app, you would upload to cloud storage (Cloudinary, AWS S3, etc.)
      // For now, we'll simulate the upload and return placeholder URLs
      const imageUrls = req.files.map((file: any) => {
        // Generate a URL for the uploaded file
        return `/uploads/${file.filename}`;
      });

      res.json({ imageUrls });
    } catch (error) {
      console.error("Error uploading images:", error);
      res.status(500).json({ message: "Failed to upload images" });
    }
  });

  // Serve uploaded images
  app.use('/uploads', express.static('uploads'));

  // Messages routes
  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    console.log('🔥 POST /api/messages ENDPOINT HIT!');
    console.log('🔥 Request body:', JSON.stringify(req.body));
    console.log('🔥 User:', req.user);
    
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const { 
        propertyId, 
        receiverId, 
        content
      } = req.body;

      console.log('📨 POST /api/messages received:', {
        userId,
        propertyId,
        receiverId,
        contentType: typeof content,
        contentLength: content?.length || 0,
        contentPreview: content?.substring(0, 50) || 'EMPTY',
        bodyKeys: Object.keys(req.body),
        rawBody: req.body
      });

      if (!propertyId || !receiverId || !content) {
        return res.status(400).json({ message: "Property ID, receiver ID and content are required" });
      }
      
      // Validate that the property exists before creating message
      const property = await storage.getProperty(propertyId);
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }
        
      const messageData = insertMessageSchema.parse({
        propertyId,
        senderId: userId,
        receiverId,
        content,
      });
      
      console.log('✅ messageData after parsing:', {
        propertyId: messageData.propertyId,
        senderId: messageData.senderId,
        receiverId: messageData.receiverId,
        contentLength: messageData.content?.length || 0
      });

      console.log('💾 About to call storage.sendMessage...');
      const message = await storage.sendMessage(messageData);
      console.log('✅ Message saved to database:', message.id);
      
      // Get sender info for notification
      const sender = await storage.getUser(userId);

      // Notify receiver in real-time via WebSocket
      console.log('📢 Notifying receiver via WebSocket:', receiverId);
      notifyUser(receiverId, {
        type: 'new_message',
        message: message,
        propertyId: propertyId,
        senderId: userId
      });

      // Send push notification to receiver
      if (sender && property) {
        const senderName = `${sender.firstName || ''} ${sender.lastName || ''}`.trim() || sender.email;
        await PushService.sendChatMessage(
          receiverId, 
          senderName, 
          property.title, 
          propertyId
        );
      }
      
      console.log('🎉 Sending 201 response with message:', message.id);
      res.status(201).json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid message data", errors: error.errors });
      }
      console.error("Error sending message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // In-memory store for typing indicators (mobile fallback)
  const typingStatus = new Map<string, { isTyping: boolean, timestamp: number }>();

  // Clean up expired typing indicators every 30 seconds
  setInterval(() => {
    const now = Date.now();
    Array.from(typingStatus.entries()).forEach(([key, value]) => {
      if (now - value.timestamp > 10000) { // 10 seconds TTL
        typingStatus.delete(key);
      }
    });
  }, 30000);

  // Typing indicator endpoint
  app.post('/api/messages/typing', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const { propertyId, receiverId, isTyping } = req.body;

      if (!propertyId || !receiverId) {
        return res.status(400).json({ message: "Property ID and receiver ID are required" });
      }

      // Store typing status for mobile fallback polling
      const typingKey = `${propertyId}-${userId}-${receiverId}`;
      if (isTyping) {
        typingStatus.set(typingKey, { isTyping: true, timestamp: Date.now() });
      } else {
        typingStatus.delete(typingKey);
      }

      // Notify receiver in real-time via WebSocket (if available)
      notifyUser(receiverId, {
        type: 'typing',
        propertyId: propertyId,
        senderId: userId,
        isTyping: isTyping
      });

      res.status(200).json({ success: true, typingKey });
    } catch (error) {
      console.error("Error sending typing indicator:", error);
      res.status(500).json({ message: "Failed to send typing indicator" });
    }
  });

  // Get typing status endpoint (mobile fallback)
  app.get('/api/messages/typing/:propertyId/:otherUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const { propertyId, otherUserId } = req.params;

      if (!propertyId || !otherUserId) {
        return res.status(400).json({ message: "Property ID and other user ID are required" });
      }

      // Check if the other user is typing to this user
      const typingKey = `${propertyId}-${otherUserId}-${userId}`;
      const typingInfo = typingStatus.get(typingKey);
      
      const isTyping = typingInfo && (Date.now() - typingInfo.timestamp < 10000);
      
      res.status(200).json({ 
        isTyping: !!isTyping,
        senderId: otherUserId,
        propertyId 
      });
    } catch (error) {
      console.error("Error getting typing status:", error);
      res.status(500).json({ message: "Failed to get typing status" });
    }
  });

  // Mark messages as read endpoint
  app.post('/api/messages/mark-read', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const { propertyId, senderId } = req.body;

      if (!propertyId || !senderId) {
        return res.status(400).json({ message: "Property ID and sender ID are required" });
      }

      // Mark messages as read in database
      await storage.markMessagesAsRead(propertyId, userId, senderId);

      // Notify sender that messages have been read
      notifyUser(senderId, {
        type: 'messages_read',
        propertyId: propertyId,
        readById: userId
      });

      res.status(200).json({ success: true });
    } catch (error) {
      console.error("Error marking messages as read:", error);
      res.status(500).json({ message: "Failed to mark messages as read" });
    }
  });

  app.get('/api/messages/conversations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const conversations = await storage.getUserConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      res.status(500).json({ message: "Failed to fetch conversations" });
    }
  });

  app.get('/api/messages/:propertyId/:otherUserId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const { propertyId, otherUserId } = req.params;
      
      const conversation = await storage.getConversation(propertyId, userId, otherUserId);
      
      // Mark messages as read (messages from otherUserId to userId)
      await storage.markMessagesAsRead(propertyId, userId, otherUserId);
      
      res.json(conversation);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  // Contact owner endpoint
  app.post('/api/contact-owner', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      const { propertyId, message, contactType } = req.body;

      if (!propertyId || !message) {
        return res.status(400).json({ message: "Property ID and message are required" });
      }

      // Get property to find owner
      const property = await storage.getProperty(propertyId);
      if (!property) {
        return res.status(404).json({ message: "Property not found" });
      }

      // Prevent owner from contacting themselves
      if (property.ownerId === userId) {
        return res.status(400).json({ message: "Cannot contact yourself" });
      }

      // Create a message record
      const contactData = {
        propertyId,
        senderId: userId,
        receiverId: property.ownerId,
        content: message,
      };

      const contactMessage = await storage.sendMessage(contactData);
      
      res.status(201).json({ 
        message: "Contact message sent successfully",
        data: contactMessage 
      });
    } catch (error) {
      console.error("Error sending contact message:", error);
      res.status(500).json({ message: "Failed to send contact message" });
    }
  });

  // Contract analysis endpoint
  app.post('/api/analyze-contract', isAuthenticated, contractUpload.single('contract'), async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      
      if (!req.file) {
        return res.status(400).json({ message: "Contract file is required" });
      }

      // Import contract analysis functions
      const { analyzeContract, extractTextFromFile } = await import('./contractAnalysis');

      // Extract text from uploaded file  
      const contractText = await extractTextFromFile(req.file.path, req.file.originalname);
      
      // Analyze contract with OpenAI
      const analysisResult = await analyzeContract(contractText);
      
      // Clean up uploaded file
      import('fs').then(fs => {
        fs.unlinkSync(req.file.path);
      }).catch(console.error);

      res.json({
        success: true,
        analysis: analysisResult
      });
      
    } catch (error) {
      console.error("Error analyzing contract:", error);
      
      // Clean up file on error
      if (req.file?.path) {
        import('fs').then(fs => {
          fs.unlinkSync(req.file.path);
        }).catch(console.error);
      }
      
      res.status(500).json({ 
        success: false,
        message: "Failed to analyze contract", 
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  const httpServer = createServer(app);
  
  // Setup WebSocket server for real-time messaging
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Heartbeat mechanism to detect dead connections
  const heartbeatMap = new Map<WebSocket, boolean>();
  
  // Ping all clients every 30 seconds
  const heartbeatInterval = setInterval(() => {
    wss.clients.forEach((ws) => {
      if (heartbeatMap.get(ws) === false) {
        // Connection didn't respond to last ping, terminate it
        console.log('Terminating dead WebSocket connection');
        return ws.terminate();
      }
      
      // Mark as waiting for pong
      heartbeatMap.set(ws, false);
      ws.ping();
    });
  }, 30000);
  
  wss.on('close', () => {
    clearInterval(heartbeatInterval);
  });
  
  wss.on('connection', async (ws, req) => {
    console.log('New WebSocket connection attempt');
    
    // Authenticate user using HTTP session
    const userId = await authenticateWebSocket(req);
    
    if (!userId) {
      console.log('WebSocket connection rejected: Not authenticated');
      ws.close(1008, 'Not authenticated');
      return;
    }

    console.log(`User ${userId} connected via WebSocket`);
    
    // Initialize heartbeat for this connection
    heartbeatMap.set(ws, true);
    
    // Add this connection to the user's connections
    if (!userConnections.has(userId)) {
      userConnections.set(userId, []);
    }
    const connections = userConnections.get(userId)!;
    connections.push(ws);
    
    // Send authentication confirmation to client
    ws.send(JSON.stringify({
      type: 'auth_success',
      userId: userId
    }));
    
    // Handle pong responses for heartbeat
    ws.on('pong', () => {
      heartbeatMap.set(ws, true);
    });
    
    // Handle messages (no auth needed since user is already authenticated)
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        console.log(`WebSocket message from user ${userId}:`, data.type);
        
        // Handle different message types here if needed
        // No need for auth messages since authentication is done during connection
      } catch (error) {
        console.error('Error handling WebSocket message:', error);
      }
    });
    
    // Clean up closed connections for this user
    ws.on('close', () => {
      // Remove from heartbeat map
      heartbeatMap.delete(ws);
      
      const userConns = userConnections.get(userId);
      if (userConns) {
        const index = userConns.indexOf(ws);
        if (index > -1) {
          userConns.splice(index, 1);
        }
        if (userConns.length === 0) {
          userConnections.delete(userId);
        }
      }
      console.log(`User ${userId} disconnected from WebSocket`);
    });
    
    ws.on('error', (error) => {
      console.error('WebSocket error:', error);
    });
  });

  // ============================================================================
  // AI CHAT ROUTES
  // ============================================================================

  // Get user's AI chat conversations
  app.get("/api/ai-chat/conversations", isAuthenticated, async (req, res) => {
    try {
      const userId = (req as any).user?.id || (req as any).user?.claims?.sub;
      const conversations = await storage.getUserAiChatConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error("Error getting AI chat conversations:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Create new AI chat conversation
  app.post("/api/ai-chat/conversations", isAuthenticated, async (req, res) => {
    try {
      const userId = (req as any).user?.id || (req as any).user?.claims?.sub;
      const { message } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: "Message is required" });
      }

      // Generate conversation title
      const title = await aiService.generateConversationTitle(message);

      // Create conversation
      const conversation = await storage.createAiChatConversation({
        userId,
        title
      });

      // Get available properties for AI context
      const properties = await storage.getProperties({ limit: 50 }); // Get recent properties

      // Add user message
      const userMessage = await storage.addAiChatMessage({
        conversationId: conversation.id,
        role: 'user',
        content: message
      });

      // Generate AI response
      const aiResponse = await aiService.generateChatResponse(message, [], properties);

      // Add AI message
      const aiMessage = await storage.addAiChatMessage({
        conversationId: conversation.id,
        role: 'assistant',
        content: aiResponse.content,
        propertyReferences: aiResponse.propertyReferences
      });

      // Return full conversation with messages
      const fullConversation = await storage.getAiChatConversation(conversation.id);
      res.json(fullConversation);
    } catch (error) {
      console.error("Error creating AI chat conversation:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get specific AI chat conversation with messages
  app.get("/api/ai-chat/conversations/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = (req as any).user?.id || (req as any).user?.claims?.sub;
      const conversationId = req.params.id;

      const conversation = await storage.getAiChatConversation(conversationId);
      
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }

      // Check if user owns the conversation
      if (conversation.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      res.json(conversation);
    } catch (error) {
      console.error("Error getting AI chat conversation:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Send message to AI chat
  app.post("/api/ai-chat/conversations/:id/messages", isAuthenticated, async (req, res) => {
    try {
      const userId = (req as any).user?.id || (req as any).user?.claims?.sub;
      const conversationId = req.params.id;
      const { message } = req.body;

      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: "Message is required" });
      }

      // Verify conversation exists and user owns it
      const conversation = await storage.getAiChatConversation(conversationId);
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
      if (conversation.userId !== userId) {
        return res.status(403).json({ error: "Access denied" });
      }

      // Add user message
      const userMessage = await storage.addAiChatMessage({
        conversationId,
        role: 'user',
        content: message
      });

      // Get available properties for AI context
      const properties = await storage.getProperties({ limit: 50 });

      // Generate AI response with conversation history
      const aiResponse = await aiService.generateChatResponse(
        message,
        conversation.messages,
        properties
      );

      // Add AI message
      const aiMessage = await storage.addAiChatMessage({
        conversationId,
        role: 'assistant',
        content: aiResponse.content,
        propertyReferences: aiResponse.propertyReferences
      });

      // Return both messages
      res.json({
        userMessage,
        aiMessage
      });
    } catch (error) {
      console.error("Error sending message to AI chat:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get properties referenced in AI responses
  app.get("/api/ai-chat/properties", isAuthenticated, async (req, res) => {
    try {
      const { ids } = req.query;
      
      if (!ids || typeof ids !== 'string') {
        return res.status(400).json({ error: "Property IDs are required" });
      }

      const propertyIds = ids.split(',').map(id => id.trim()).filter(Boolean);
      if (propertyIds.length === 0) {
        return res.json([]);
      }

      // Get properties with owner info
      const allProperties = await storage.getProperties({});
      const referencedProperties = allProperties.filter(p => propertyIds.includes(p.id));

      res.json(referencedProperties);
    } catch (error) {
      console.error("Error getting referenced properties:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // AI Assistant (Floating Widget) routes
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, history = [] } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: "Mensaje requerido" });
      }

      // Simple AI response for floating assistant (general purpose, not property-specific)
      const systemPrompt = `Eres el asistente virtual de Wivobe, una plataforma de inversión inmobiliaria que conecta propietarios con inversores para reformas y explotación de propiedades.

Instrucciones:
- Responde en español de manera amigable y profesional
- Ayuda con consultas generales sobre la plataforma
- Si el usuario pregunta sobre propiedades específicas, redirigelo al buscador de propiedades
- Mantén respuestas concisas pero útiles
- Puedes responder sobre: navegación de la plataforma, proceso de inversión, cómo crear propuestas, gestión de favoritos, etc.
- Si no sabes algo específico, sé honesto y sugiere contactar soporte

Responde directamente sin formato JSON.`;

      const messages = [
        { role: "system", content: systemPrompt },
        ...history.slice(-8).map((msg: any) => ({
          role: msg.role,
          content: msg.content
        })),
        { role: "user", content: message }
      ];

      const response = await openai.chat.completions.create({
        model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: messages,
        max_tokens: 500
      });

      const assistantResponse = response.choices[0].message.content || 
        "Lo siento, no pude procesar tu mensaje. ¿Podrías reformularlo?";

      // Trigger external webhook if configured
      const webhookUrl = process.env.EXTERNAL_AI_WEBHOOK_URL;
      if (webhookUrl) {
        try {
          await fetch(webhookUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': process.env.WEBHOOK_AUTH_TOKEN ? `Bearer ${process.env.WEBHOOK_AUTH_TOKEN}` : ''
            },
            body: JSON.stringify({
              userMessage: message,
              assistantResponse,
              timestamp: new Date().toISOString(),
              source: 'wivobe-floating-assistant'
            })
          });
        } catch (webhookError) {
          console.warn("Failed to call external webhook:", webhookError);
          // Don't fail the response if webhook fails
        }
      }

      res.json({ 
        response: assistantResponse,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      console.error("Error in AI chat:", error);
      res.status(500).json({ 
        error: "Lo siento, hubo un error técnico. Por favor, inténtalo de nuevo." 
      });
    }
  });

  // Webhook endpoint for external automation systems (like n8n)
  app.post('/api/ai/webhook', async (req, res) => {
    try {
      // Verify webhook authentication if configured
      const authToken = process.env.WEBHOOK_AUTH_TOKEN;
      if (authToken) {
        const receivedToken = req.headers.authorization?.replace('Bearer ', '');
        if (receivedToken !== authToken) {
          return res.status(401).json({ error: "Token de autenticación inválido" });
        }
      }

      const { message, action, data } = req.body;

      if (!message && !action) {
        return res.status(400).json({ error: "Se requiere un mensaje o una acción" });
      }

      // Handle different webhook actions
      switch (action) {
        case 'send_message':
          // Process message from external system
          const response = await openai.chat.completions.create({
            model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
            messages: [
              {
                role: "system",
                content: "Eres el asistente de Wivobe procesando un mensaje desde un sistema externo. Responde de manera útil y profesional."
              },
              {
                role: "user",
                content: message
              }
            ],
            max_tokens: 300
          });

          return res.json({
            success: true,
            response: response.choices[0].message.content,
            processed_at: new Date().toISOString()
          });

        case 'get_properties':
          // Allow external systems to query properties
          const properties = await storage.getProperties(data?.filters || {});
          return res.json({
            success: true,
            properties: properties.slice(0, 10), // Limit to 10 for webhook
            count: properties.length
          });

        case 'property_alert':
          // Handle property alerts from external systems
          console.log("Property alert received:", { message, data });
          return res.json({
            success: true,
            message: "Alerta de propiedad recibida",
            alert_id: Date.now().toString()
          });

        default:
          // Generic message processing
          if (message) {
            const genericResponse = await openai.chat.completions.create({
              model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
              messages: [
                {
                  role: "system",
                  content: "Procesa este mensaje desde un sistema externo y responde apropiadamente."
                },
                {
                  role: "user", 
                  content: message
                }
              ],
              max_tokens: 200
            });

            return res.json({
              success: true,
              response: genericResponse.choices[0].message.content,
              processed_at: new Date().toISOString()
            });
          }

          return res.status(400).json({ error: "Acción no reconocida" });
      }

    } catch (error) {
      console.error("Error in AI webhook:", error);
      res.status(500).json({ 
        error: "Error interno del servidor",
        message: "No se pudo procesar la solicitud del webhook"
      });
    }
  });

  // Endpoint to send data to external automation systems
  app.post('/api/ai/send', async (req, res) => {
    try {
      const { target_url, message, data, action } = req.body;
      
      if (!target_url) {
        return res.status(400).json({ error: "URL de destino requerida" });
      }

      const payload = {
        message,
        action,
        data,
        timestamp: new Date().toISOString(),
        source: 'wivobe-platform'
      };

      const response = await fetch(target_url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Wivobe-AI-Assistant/1.0'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const responseData = await response.json();

      res.json({
        success: true,
        message: "Datos enviados exitosamente",
        response_data: responseData,
        sent_at: new Date().toISOString()
      });

    } catch (error) {
      console.error("Error sending to external system:", error);
      res.status(500).json({ 
        error: "Error al enviar a sistema externo",
        details: error instanceof Error ? error.message : "Error desconocido"
      });
    }
  });

  // Push notification routes
  app.post('/api/push/subscribe', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Usuario no autenticado" });
      }

      const subscriptionData = insertPushSubscriptionSchema.parse({
        ...req.body,
        userId
      });

      await storage.createPushSubscription(subscriptionData);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error subscribing to push notifications:", error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  app.post('/api/push/unsubscribe', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Usuario no autenticado" });
      }

      const { endpoint } = req.body;
      if (!endpoint) {
        return res.status(400).json({ error: "Endpoint requerido" });
      }

      await storage.deletePushSubscription(userId, endpoint);
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error unsubscribing from push notifications:", error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  app.post('/api/push/test', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Usuario no autenticado" });
      }

      const success = await PushService.sendTestNotification(userId);
      
      if (success) {
        res.json({ success: true, message: "Notificación de prueba enviada" });
      } else {
        res.status(400).json({ error: "No se pudieron enviar las notificaciones" });
      }
    } catch (error) {
      console.error("Error sending test push notification:", error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  app.get('/api/push/vapid-key', (req, res) => {
    res.json({ publicKey: PushService.getPublicKey() });
  });

  // Notification routes
  app.get('/api/notifications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Usuario no autenticado" });
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const notifications = await storage.getUserNotifications(userId, limit);
      
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  app.post('/api/notifications/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Usuario no autenticado" });
      }

      const { id } = req.params;
      const notification = await storage.markNotificationAsRead(id, userId);
      
      if (!notification) {
        return res.status(404).json({ error: "Notificación no encontrada o no autorizada" });
      }

      res.json(notification);
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  app.post('/api/notifications/read-all', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Usuario no autenticado" });
      }

      await storage.markAllNotificationsAsRead(userId);
      
      res.json({ success: true, message: "Todas las notificaciones marcadas como leídas" });
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  });

  app.get('/api/notifications/unread-count', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.id || req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Usuario no autenticado" });
      }

      const count = await storage.getUnreadNotificationCount(userId);
      
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread notification count:", error);
      res.status(500).json({ error: "Error interno del servidor" });
    }
  });
  
  return httpServer;
}
