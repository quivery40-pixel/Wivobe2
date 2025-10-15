import {
  users,
  properties,
  proposals,
  favorites,
  messages,
  aiChatConversations,
  aiChatMessages,
  pushSubscriptions,
  notifications,
  type User,
  type UpsertUser,
  type Property,
  type InsertProperty,
  type PropertyWithOwner,
  type PropertyWithAll,
  type Proposal,
  type InsertProposal,
  type ProposalWithDetails,
  type Favorite,
  type InsertFavorite,
  type Message,
  type InsertMessage,
  type MessageWithDetails,
  type AiChatConversation,
  type InsertAiChatConversation,
  type AiChatMessage,
  type InsertAiChatMessage,
  type AiChatConversationWithMessages,
  type PushSubscription,
  type InsertPushSubscription,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, like, gte, lte, inArray, sql } from "drizzle-orm";
import { encryptMessage, decryptMessage } from "./crypto-service";

export interface IStorage {
  // User operations (enhanced authentication)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByGoogleId(googleId: string): Promise<User | undefined>;
  createUser(user: Partial<UpsertUser>): Promise<User>;
  updateUser(id: string, updates: Partial<UpsertUser>): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Property operations
  createProperty(property: InsertProperty): Promise<Property>;
  getProperty(id: string): Promise<PropertyWithAll | undefined>;
  getProperties(filters?: PropertyFilters): Promise<PropertyWithOwner[]>;
  getUserProperties(userId: string): Promise<PropertyWithOwner[]>;
  updateProperty(id: string, updates: Partial<InsertProperty>): Promise<Property | undefined>;
  deleteProperty(id: string): Promise<boolean>;
  incrementPropertyViews(id: string): Promise<void>;
  getFeaturedProperties(limit?: number): Promise<PropertyWithOwner[]>;

  // Proposal operations
  createProposal(proposal: InsertProposal): Promise<Proposal>;
  getProposal(id: string): Promise<ProposalWithDetails | undefined>;
  getUserProposals(userId: string, asInvestor?: boolean): Promise<ProposalWithDetails[]>;
  getPropertyProposals(propertyId: string): Promise<ProposalWithDetails[]>;
  updateProposalStatus(id: string, status: string): Promise<Proposal | undefined>;

  // Favorite operations
  addToFavorites(userId: string, propertyId: string): Promise<Favorite>;
  removeFromFavorites(userId: string, propertyId: string): Promise<boolean>;
  getUserFavorites(userId: string): Promise<PropertyWithOwner[]>;
  isFavorite(userId: string, propertyId: string): Promise<boolean>;

  // Message operations
  sendMessage(message: InsertMessage): Promise<Message>;
  getConversation(propertyId: string, userId1: string, userId2: string): Promise<MessageWithDetails[]>;
  getUserConversations(userId: string): Promise<{propertyId: string, otherUser: User, lastMessage: MessageWithDetails, unreadCount: number}[]>;
  markMessagesAsRead(propertyId: string, receiverId: string, senderId?: string): Promise<void>;

  // AI Chat operations
  createAiChatConversation(conversation: InsertAiChatConversation): Promise<AiChatConversation>;
  getAiChatConversation(id: string): Promise<AiChatConversationWithMessages | undefined>;
  getUserAiChatConversations(userId: string): Promise<AiChatConversation[]>;
  addAiChatMessage(message: InsertAiChatMessage): Promise<AiChatMessage>;
  updateAiChatConversation(id: string, updates: Partial<InsertAiChatConversation>): Promise<AiChatConversation | undefined>;

  // Push notification operations
  createPushSubscription(subscription: InsertPushSubscription): Promise<PushSubscription>;
  getUserPushSubscriptions(userId: string): Promise<PushSubscription[]>;
  deletePushSubscription(userId: string, endpoint: string): Promise<boolean>;
  deactivateAllUserSubscriptions(userId: string): Promise<void>;

  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getUserNotifications(userId: string, limit?: number): Promise<Notification[]>;
  markNotificationAsRead(id: string, userId: string): Promise<Notification | undefined>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  getUnreadNotificationCount(userId: string): Promise<number>;
}

export interface PropertyFilters {
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  minSurface?: number;
  maxSurface?: number;
  bedrooms?: number;
  bathrooms?: number;
  currentState?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export class DatabaseStorage implements IStorage {
  // User operations (enhanced authentication)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserByGoogleId(googleId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.googleId, googleId));
    return user;
  }

  async createUser(userData: Partial<UpsertUser>): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData as any)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<UpsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Property operations
  async createProperty(property: InsertProperty): Promise<Property> {
    const [newProperty] = await db
      .insert(properties)
      .values(property)
      .returning();
    return newProperty;
  }

  async getProperty(id: string): Promise<PropertyWithAll | undefined> {
    const result = await db.query.properties.findFirst({
      where: eq(properties.id, id),
      with: {
        owner: true,
        proposals: {
          with: {
            investor: true,
          },
          orderBy: desc(proposals.createdAt),
        },
        favorites: true,
      },
    });
    return result;
  }

  async getProperties(filters: PropertyFilters = {}): Promise<PropertyWithOwner[]> {
    const conditions = [];

    if (filters.city) {
      conditions.push(like(properties.city, `%${filters.city}%`));
    }
    
    if (filters.minPrice) {
      conditions.push(gte(properties.expectedRent, filters.minPrice.toString()));
    }
    
    if (filters.maxPrice) {
      conditions.push(lte(properties.expectedRent, filters.maxPrice.toString()));
    }
    
    if (filters.minSurface) {
      conditions.push(gte(properties.surface, filters.minSurface));
    }
    
    if (filters.maxSurface) {
      conditions.push(lte(properties.surface, filters.maxSurface));
    }
    
    if (filters.bedrooms) {
      conditions.push(eq(properties.bedrooms, filters.bedrooms));
    }
    
    if (filters.bathrooms) {
      conditions.push(eq(properties.bathrooms, filters.bathrooms));
    }
    
    if (filters.currentState) {
      conditions.push(eq(properties.currentState, filters.currentState));
    }
    
    if (filters.search) {
      conditions.push(
        or(
          like(properties.title, `%${filters.search}%`),
          like(properties.description, `%${filters.search}%`),
          like(properties.address, `%${filters.search}%`)
        )
      );
    }

    conditions.push(eq(properties.isActive, true));

    const result = await db.query.properties.findMany({
      where: conditions.length > 0 ? and(...conditions) : undefined,
      with: {
        owner: true,
      },
      orderBy: desc(properties.createdAt),
      limit: filters.limit || 50,
      offset: filters.offset || 0,
    });

    return result;
  }

  async getUserProperties(userId: string): Promise<PropertyWithOwner[]> {
    const result = await db.query.properties.findMany({
      where: eq(properties.ownerId, userId),
      with: {
        owner: true,
      },
      orderBy: desc(properties.createdAt),
    });
    return result;
  }

  async updateProperty(id: string, updates: Partial<InsertProperty>): Promise<Property | undefined> {
    const [updated] = await db
      .update(properties)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(properties.id, id))
      .returning();
    return updated;
  }

  async deleteProperty(id: string): Promise<boolean> {
    const result = await db
      .delete(properties)
      .where(eq(properties.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async incrementPropertyViews(id: string): Promise<void> {
    await db
      .update(properties)
      .set({ views: sql`${properties.views} + 1` })
      .where(eq(properties.id, id));
  }

  async getFeaturedProperties(limit: number = 3): Promise<PropertyWithOwner[]> {
    const result = await db.query.properties.findMany({
      where: and(
        eq(properties.isActive, true)
      ),
      with: {
        owner: true,
      },
      orderBy: desc(properties.views),
      limit: limit,
    });
    return result;
  }

  // Proposal operations
  async createProposal(proposal: InsertProposal): Promise<Proposal> {
    const [newProposal] = await db
      .insert(proposals)
      .values(proposal)
      .returning();
    return newProposal;
  }

  async getProposal(id: string): Promise<ProposalWithDetails | undefined> {
    const result = await db.query.proposals.findFirst({
      where: eq(proposals.id, id),
      with: {
        property: {
          with: {
            owner: true,
          },
        },
        investor: true,
        owner: true,
      },
    });
    return result;
  }

  async getUserProposals(userId: string, asInvestor: boolean = true): Promise<ProposalWithDetails[]> {
    const result = await db.query.proposals.findMany({
      where: asInvestor 
        ? eq(proposals.investorId, userId)
        : eq(proposals.ownerId, userId),
      with: {
        property: {
          with: {
            owner: true,
          },
        },
        investor: true,
        owner: true,
      },
      orderBy: desc(proposals.createdAt),
    });
    return result;
  }

  async getPropertyProposals(propertyId: string): Promise<ProposalWithDetails[]> {
    const result = await db.query.proposals.findMany({
      where: eq(proposals.propertyId, propertyId),
      with: {
        property: {
          with: {
            owner: true,
          },
        },
        investor: true,
        owner: true,
      },
      orderBy: desc(proposals.createdAt),
    });
    return result;
  }

  async updateProposalStatus(id: string, status: string): Promise<Proposal | undefined> {
    const [updated] = await db
      .update(proposals)
      .set({ status, updatedAt: new Date() })
      .where(eq(proposals.id, id))
      .returning();
    return updated;
  }

  // Favorite operations
  async addToFavorites(userId: string, propertyId: string): Promise<Favorite> {
    const [favorite] = await db
      .insert(favorites)
      .values({ userId, propertyId })
      .returning();
    return favorite;
  }

  async removeFromFavorites(userId: string, propertyId: string): Promise<boolean> {
    const result = await db
      .delete(favorites)
      .where(and(
        eq(favorites.userId, userId),
        eq(favorites.propertyId, propertyId)
      ));
    return (result.rowCount ?? 0) > 0;
  }

  async getUserFavorites(userId: string): Promise<PropertyWithOwner[]> {
    const userFavorites = await db.query.favorites.findMany({
      where: eq(favorites.userId, userId),
      with: {
        property: {
          with: {
            owner: true,
          },
        },
      },
      orderBy: desc(favorites.createdAt),
    });
    
    return userFavorites.map(fav => fav.property);
  }

  async isFavorite(userId: string, propertyId: string): Promise<boolean> {
    const result = await db.query.favorites.findFirst({
      where: and(
        eq(favorites.userId, userId),
        eq(favorites.propertyId, propertyId)
      ),
    });
    return !!result;
  }

  // Message operations
  async sendMessage(message: InsertMessage): Promise<Message> {
    console.log('📤 sendMessage called with:', {
      propertyId: message.propertyId,
      senderId: message.senderId,
      receiverId: message.receiverId,
      contentLength: message.content?.length || 0,
      contentPreview: message.content?.substring(0, 50) || 'EMPTY'
    });
    
    const encryptedContent = encryptMessage(message.content);
    console.log('🔐 Encrypted content length:', encryptedContent.length);
    
    const [newMessage] = await db
      .insert(messages)
      .values({
        ...message,
        content: encryptedContent,
      })
      .returning();
    
    console.log('✅ Message inserted with content length:', newMessage.content?.length || 0);
    return newMessage;
  }

  async getConversation(propertyId: string, userId1: string, userId2: string): Promise<MessageWithDetails[]> {
    const result = await db.query.messages.findMany({
      where: and(
        eq(messages.propertyId, propertyId),
        or(
          and(eq(messages.senderId, userId1), eq(messages.receiverId, userId2)),
          and(eq(messages.senderId, userId2), eq(messages.receiverId, userId1))
        )
      ),
      with: {
        sender: true,
        receiver: true,
        property: true,
      },
      orderBy: desc(messages.createdAt),
    });
    
    return result.map(msg => ({
      ...msg,
      content: decryptMessage(msg.content),
    }));
  }

  async getUserConversations(userId: string): Promise<{propertyId: string, otherUser: User, lastMessage: MessageWithDetails, unreadCount: number}[]> {
    try {
      // Get all messages for this user, then process to find unique conversations
      const allMessages = await db.query.messages.findMany({
        where: or(
          eq(messages.senderId, userId),
          eq(messages.receiverId, userId)
        ),
        with: {
          sender: true,
          receiver: true,
          property: true,
        },
        orderBy: desc(messages.createdAt),
      });

      if (!allMessages || allMessages.length === 0) {
        return [];
      }

      // Group messages by property and other user to find latest message for each conversation
      // Also calculate unread counts in memory to avoid N+1 queries
      const conversationMap = new Map<string, {
        latestMessage: MessageWithDetails;
        unreadCount: number;
      }>();
      
      for (const message of allMessages) {
        const otherUserId = message.senderId === userId ? message.receiverId : message.senderId;
        const conversationKey = `${message.propertyId}-${otherUserId}`;
        
        // Get or create conversation entry
        let conversation = conversationMap.get(conversationKey);
        
        if (!conversation) {
          // First message for this conversation - it's the latest
          conversation = {
            latestMessage: message,
            unreadCount: 0
          };
          conversationMap.set(conversationKey, conversation);
        }
        
        // Count unread messages (received by current user and not read)
        if (message.receiverId === userId && !message.isRead) {
          conversation.unreadCount++;
        }
      }

      // Build final conversations array
      const conversations: Array<{propertyId: string, otherUser: User, lastMessage: MessageWithDetails, unreadCount: number}> = [];
      
      conversationMap.forEach((conversation) => {
        const { latestMessage, unreadCount } = conversation;
        const otherUser = latestMessage.senderId === userId ? latestMessage.receiver : latestMessage.sender;
        
        if (otherUser) {
          conversations.push({
            propertyId: latestMessage.propertyId,
            otherUser,
            lastMessage: {
              ...latestMessage,
              content: decryptMessage(latestMessage.content),
            },
            unreadCount
          });
        }
      });

      // Sort by latest message timestamp
      return conversations.sort((a, b) => {
        const aTime = a.lastMessage.createdAt ? new Date(a.lastMessage.createdAt).getTime() : 0;
        const bTime = b.lastMessage.createdAt ? new Date(b.lastMessage.createdAt).getTime() : 0;
        return bTime - aTime;
      });
    } catch (error) {
      console.error('Error fetching user conversations:', error);
      return []; // Return empty array instead of throwing error
    }
  }

  async markMessagesAsRead(propertyId: string, receiverId: string, senderId?: string): Promise<void> {
    const conditions = [
      eq(messages.propertyId, propertyId),
      eq(messages.receiverId, receiverId),
      eq(messages.isRead, false)
    ];

    // If senderId is provided, only mark messages from that specific sender as read
    if (senderId) {
      conditions.push(eq(messages.senderId, senderId));
    }

    await db
      .update(messages)
      .set({ isRead: true })
      .where(and(...conditions));
  }

  // AI Chat operations implementation
  async createAiChatConversation(conversation: InsertAiChatConversation): Promise<AiChatConversation> {
    const result = await db.insert(aiChatConversations).values(conversation).returning();
    return result[0];
  }

  async getAiChatConversation(id: string): Promise<AiChatConversationWithMessages | undefined> {
    const result = await db.query.aiChatConversations.findFirst({
      where: eq(aiChatConversations.id, id),
      with: {
        messages: {
          orderBy: desc(aiChatMessages.createdAt)
        }
      }
    });
    return result;
  }

  async getUserAiChatConversations(userId: string): Promise<AiChatConversation[]> {
    const result = await db.query.aiChatConversations.findMany({
      where: and(
        eq(aiChatConversations.userId, userId),
        eq(aiChatConversations.isActive, true)
      ),
      orderBy: desc(aiChatConversations.updatedAt)
    });
    return result;
  }

  async addAiChatMessage(message: InsertAiChatMessage): Promise<AiChatMessage> {
    const result = await db.insert(aiChatMessages).values(message).returning();
    
    // Update conversation's updatedAt timestamp
    await db
      .update(aiChatConversations)
      .set({ updatedAt: new Date() })
      .where(eq(aiChatConversations.id, message.conversationId));
    
    return result[0];
  }

  async updateAiChatConversation(id: string, updates: Partial<InsertAiChatConversation>): Promise<AiChatConversation | undefined> {
    const result = await db
      .update(aiChatConversations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(aiChatConversations.id, id))
      .returning();
    
    return result[0];
  }

  // Push notification operations implementation
  async createPushSubscription(subscription: InsertPushSubscription): Promise<PushSubscription> {
    // First deactivate any existing subscription with same endpoint
    await db
      .update(pushSubscriptions)
      .set({ isActive: false })
      .where(and(
        eq(pushSubscriptions.userId, subscription.userId),
        eq(pushSubscriptions.endpoint, subscription.endpoint)
      ));

    const result = await db.insert(pushSubscriptions).values(subscription).returning();
    return result[0];
  }

  async getUserPushSubscriptions(userId: string): Promise<PushSubscription[]> {
    const result = await db.query.pushSubscriptions.findMany({
      where: and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.isActive, true)
      ),
      orderBy: desc(pushSubscriptions.createdAt)
    });
    return result;
  }

  async deletePushSubscription(userId: string, endpoint: string): Promise<boolean> {
    const result = await db
      .update(pushSubscriptions)
      .set({ isActive: false })
      .where(and(
        eq(pushSubscriptions.userId, userId),
        eq(pushSubscriptions.endpoint, endpoint)
      ))
      .returning();
    
    return result.length > 0;
  }

  async deactivateAllUserSubscriptions(userId: string): Promise<void> {
    await db
      .update(pushSubscriptions)
      .set({ isActive: false })
      .where(eq(pushSubscriptions.userId, userId));
  }

  // Notification operations implementation
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const result = await db.insert(notifications).values(notification).returning();
    return result[0];
  }

  async getUserNotifications(userId: string, limit: number = 50): Promise<Notification[]> {
    const result = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(limit);
    return result;
  }

  async markNotificationAsRead(id: string, userId: string): Promise<Notification | undefined> {
    const result = await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(
        eq(notifications.id, id),
        eq(notifications.userId, userId)
      ))
      .returning();
    return result[0];
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(
        eq(notifications.userId, userId),
        eq(notifications.isRead, false)
      ));
  }

  async getUnreadNotificationCount(userId: string): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(notifications)
      .where(and(
        eq(notifications.userId, userId),
        eq(notifications.isRead, false)
      ));
    return result[0]?.count || 0;
  }
}

export const storage = new DatabaseStorage();
