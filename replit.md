# Wivobe - Real Estate Investment Portal

## Overview

This is a comprehensive real estate portal built for property investment and subleasing opportunities. The platform connects property owners who want to rent out their properties for reform and exploitation with investors/reformers looking for renovation opportunities. The system facilitates the entire process from property listing to investment proposal management, featuring user authentication, property management, search functionality, and a proposal system for investment negotiations.

## Recent Changes

### October 14, 2025 - Messaging System Reliability & Performance Overhaul
- **WebSocket Connection Health**: Implemented heartbeat/ping-pong mechanism to detect and terminate dead connections
  - Server pings all clients every 30 seconds and terminates unresponsive connections
  - Prevents "zombie" connections that appear active but can't receive messages
  - Automatic cleanup of stale connections improves server resource utilization
- **Connection State Management**: Made WebSocket connection status fully reactive
  - Converted `isConnected` from computed value to useState for proper re-renders
  - UI now correctly reflects connection state changes in real-time
  - Enhanced reconnection logic with indefinite retry using exponential backoff
  - Resets reconnection attempts after 2 minutes to allow long-term recovery
- **HTTP Fallback Mechanisms**: Added robust fallback for unreliable network conditions
  - Conversations list polls every 8 seconds when WebSocket is disconnected
  - Ensures users always see new messages even without WebSocket
  - Mobile users benefit from automatic fallback on poor connections
- **Message Read Receipts Fix**: Corrected parameter bug in conversation endpoint
  - Fixed markMessagesAsRead to properly filter by sender ID
  - Read receipts now accurately reflect when messages are viewed
  - Unread counts update correctly when opening conversations
- **Data Validation**: Added property existence check before creating messages
  - Prevents orphaned messages from being created
  - Returns proper 404 error for non-existent properties
  - Improves data integrity and error handling
- **UI/UX Improvements**:
  - Fixed auto-scroll in chat by targeting correct ScrollArea internal viewport
  - Chat now properly scrolls to newest messages on arrival
  - Typing indicator clears automatically when WebSocket disconnects
  - Prevents "stuck" typing indicators that confuse users
- **Performance Optimizations**:
  - Optimized WebSocket message handler dependencies to prevent unnecessary re-creations
  - Reduced memory pressure and improved message handling efficiency
  - Stable callback references improve React rendering performance

### October 1, 2025 - Chat System Improvements
- **Encryption Key Management**: Fixed issue where messages appeared as "no disponible" due to missing user public keys
  - Added backend validation to reject messages when recipient lacks public key (returns 422 RECIPIENT_NO_KEY)
  - Enhanced encryption auto-initialization with multiple retry attempts (up to 3 retries with increasing delays)
  - Improved error handling with user-friendly messages when encryption requirements aren't met
- **Performance Optimizations**: Reduced server load by ~37% and improved chat responsiveness
  - Increased message polling interval from 5s to 8s when WebSocket is disconnected
  - Increased typing indicator polling from 2s to 3s on mobile fallback
  - Raised staleTime from 1s to 3s to reduce unnecessary refetches
  - Made refetchOnWindowFocus conditional on WebSocket state to avoid redundant fetches
  - Reduced verbose logging in decryption processes for better performance

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for client-side routing with role-based navigation
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and dark mode support
- **Form Handling**: React Hook Form with Zod validation schemas

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL as the primary database
- **Authentication**: Replit's OIDC-based authentication system with session management
- **File Upload**: Multer middleware for handling property image uploads
- **API Design**: RESTful API structure with role-based access control

### Database Design
- **Users Table**: Stores user profiles with role differentiation (owner/investor)
- **Properties Table**: Complete property information including location, specifications, and media
- **Proposals Table**: Investment proposals with status tracking and communication
- **Favorites Table**: User property bookmarking system
- **Sessions Table**: Secure session storage for authentication

### Authentication & Authorization
- **Provider**: Replit OIDC authentication with JWT tokens
- **Session Management**: PostgreSQL-based session storage with configurable TTL
- **Role-Based Access**: Two primary user types (property owners and investors) with different permissions
- **Security**: CSRF protection, secure cookies, and environment-based configuration

### File Management
- **Image Upload**: Multer-based file handling with size and type validation
- **Storage**: Local file system storage with configurable paths
- **Validation**: File type restrictions (images only) and size limits (5MB)

### Core Features Architecture
- **Property Management**: Full CRUD operations with owner verification
- **Search & Filtering**: Advanced property search with multiple filter criteria
- **Proposal System**: Bidirectional communication between owners and investors
- **Favorites System**: Bookmark functionality for investors
- **Dashboard Views**: Role-specific dashboards for property and proposal management

### Development Environment
- **Build System**: Vite with TypeScript compilation and hot module replacement
- **Database Migrations**: Drizzle Kit for schema management and migrations
- **Development Server**: Express with Vite middleware integration for seamless development
- **Code Quality**: TypeScript strict mode with path aliases for clean imports

## External Dependencies

### Core Frameworks & Libraries
- **@neondatabase/serverless**: PostgreSQL database connection via Neon's serverless driver
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect support
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight client-side routing
- **zod**: Runtime type validation and schema definition

### UI & Styling
- **@radix-ui/***: Comprehensive collection of unstyled, accessible UI primitives
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant API for component styling
- **lucide-react**: Modern icon library

### Authentication & Security
- **openid-client**: OIDC authentication implementation
- **passport**: Authentication middleware for Express
- **express-session**: Session management with PostgreSQL storage
- **connect-pg-simple**: PostgreSQL session store adapter

### File Handling & Utilities
- **multer**: Multipart form data handling for file uploads
- **date-fns**: Modern date utility library
- **memoizee**: Function memoization for performance optimization

### Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Static type checking
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Replit-specific development tooling