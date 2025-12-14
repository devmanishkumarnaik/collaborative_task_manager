# Collaborative Task Manager - Full-Stack MERN Application

## Project Overview

A production-ready, full-stack Task Management application built with the MERN stack, featuring real-time collaboration, secure authentication, and comprehensive task management capabilities.

## Technology Stack

### Backend
- Node.js + Express with TypeScript
- MongoDB with Mongoose ODM
- JWT Authentication with HttpOnly cookies
- Socket.io for real-time communication
- Zod for DTO validation
- Jest for unit testing
- Architecture: Controller → Service → Repository pattern

### Frontend
- React 19 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- React Query (@tanstack/react-query) for server state management
- React Hook Form + Zod for form validation
- React Router for navigation
- Socket.io-client for real-time updates
- Axios for HTTP requests

### Database
MongoDB was chosen for this project because:
- Flexible schema design allows for easy iteration and feature additions
- Native JSON support aligns well with JavaScript/TypeScript ecosystem
- Excellent performance for read-heavy workloads (task lists, dashboards)
- Built-in support for indexing (used for efficient task queries)
- Horizontal scalability for future growth

## Features Implemented

### 1. User Authentication & Authorization ✅
- Secure user registration with bcrypt password hashing (12 rounds)
- JWT-based session management with HttpOnly cookies
- Protected routes and API endpoints
- User profile management

### 2. Task Management (CRUD) ✅
- Create tasks with:
  - Title (max 100 characters)
  - Description (multi-line text)
  - Due date
  - Priority (Low, Medium, High, Urgent)
  - Status (To Do, In Progress, Review, Completed)
  - Assignment to registered users
- Update task details, status, priority, and assignments
- Delete tasks (creator only)
- View all tasks with filtering and sorting

### 3. Real-Time Collaboration ✅
- Socket.io integration with authentication middleware
- Live task updates across all connected clients
- Instant notifications when tasks are assigned
- Real-time status and priority changes
- Persistent in-app notification system

### 4. User Dashboard & Data Exploration ✅
- Personal dashboard showing:
  - Tasks assigned to current user
  - Tasks created by current user
  - Overdue tasks (due date passed, not completed)
- Advanced filtering by Status and Priority
- Sorting by Due Date, Created Date, Priority, Status
- Responsive card-based layout

### 5. Architecture Quality ✅

#### Backend
- **Layered Architecture**: Clear separation of concerns
  - Controllers: HTTP request/response handling
  - Services: Business logic and validation
  - Repositories: Data access layer
  - Models: Mongoose schemas and types
- **DTOs with Zod**: Input validation on all endpoints
- **Error Handling**: Consistent HTTP status codes and error messages
- **Database Indexes**: Optimized queries for task filtering

#### Frontend
- **Responsive UI**: Mobile-first design with Tailwind CSS
- **Loading States**: Skeleton loaders and loading spinners
- **Form Management**: React Hook Form with Zod validation
- **Real-time Updates**: Socket.io listeners with React Query cache invalidation
- **Type Safety**: Comprehensive TypeScript usage

### 6. Testing ✅
- Unit tests for task service (task.service.test.ts)
- Tests cover:
  - Task creation with and without assignment
  - Assignment validation
  - Task update authorization
  - Assignment change tracking for notifications

## Project Structure

```
Collaborative Task Manager/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts
│   │   │   └── task.controller.ts
│   │   ├── dto/
│   │   │   ├── user.dto.ts
│   │   │   └── task.dto.ts
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   ├── validation.middleware.ts
│   │   │   └── error.middleware.ts
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   └── Task.ts
│   │   ├── repositories/
│   │   │   ├── user.repository.ts
│   │   │   └── task.repository.ts
│   │   ├── routes/
│   │   │   ├── auth.routes.ts
│   │   │   └── task.routes.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.service.test.ts (if created)
│   │   │   ├── task.service.ts
│   │   │   └── task.service.test.ts
│   │   ├── socket.ts
│   │   └── server.ts
│   ├── .env
│   ├── .env.example
│   ├── .gitignore
│   ├── jest.config.js
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── auth.ts
    │   │   └── tasks.ts
    │   ├── components/
    │   │   ├── Layout.tsx
    │   │   ├── TaskCard.tsx
    │   │   ├── TaskForm.tsx
    │   │   ├── TaskFilters.tsx
    │   │   └── NotificationBell.tsx
    │   ├── contexts/
    │   │   ├── AuthContext.tsx
    │   │   └── SocketContext.tsx
    │   ├── hooks/
    │   │   ├── useTasks.ts
    │   │   ├── useUsers.ts
    │   │   └── useRealtimeTasks.ts
    │   ├── lib/
    │   │   └── axios.ts
    │   ├── pages/
    │   │   ├── Login.tsx
    │   │   ├── Register.tsx
    │   │   ├── Dashboard.tsx
    │   │   └── Tasks.tsx
    │   ├── types/
    │   │   └── index.ts
    │   ├── App.tsx
    │   ├── main.tsx
    │   └── index.css
    ├── .env
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── tsconfig.json
    └── vite.config.ts
```

## Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (v6 or higher) running locally or MongoDB Atlas account
- npm or yarn package manager

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create .env file (copy from .env.example):
```bash
cp .env.example .env
```

4. Update .env with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/task-manager
JWT_SECRET=your_secure_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

5. Start MongoDB (if running locally):
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
```

6. Run development server:
```bash
npm run dev
```

7. Run tests:
```bash
npm test
```

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create .env file:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

4. Run development server:
```bash
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Socket.io: http://localhost:5000

## API Documentation

### Authentication Endpoints

#### POST /api/auth/register
Register a new user
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

#### POST /api/auth/login
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

#### POST /api/auth/logout
Logout current user (Protected)

#### GET /api/auth/profile
Get current user profile (Protected)

#### PUT /api/auth/profile
Update user profile (Protected)
```json
{
  "name": "John Updated"
}
```

#### GET /api/auth/users
Get all users for task assignment (Protected)

### Task Endpoints

#### POST /api/tasks
Create a new task (Protected)
```json
{
  "title": "Complete project documentation",
  "description": "Write comprehensive README",
  "dueDate": "2024-12-31T23:59:59.000Z",
  "priority": "High",
  "status": "To Do",
  "assignedToId": "675c1234567890abcdef1234"
}
```

#### GET /api/tasks
Get all tasks with optional filters (Protected)
Query parameters:
- status: To Do | In Progress | Review | Completed
- priority: Low | Medium | High | Urgent
- sortBy: dueDate | createdAt | priority | status
- sortOrder: asc | desc

#### GET /api/tasks/:id
Get single task by ID (Protected)

#### GET /api/tasks/created
Get tasks created by current user (Protected)

#### GET /api/tasks/assigned
Get tasks assigned to current user (Protected)

#### GET /api/tasks/overdue
Get overdue tasks for current user (Protected)

#### GET /api/tasks/dashboard
Get dashboard data (Protected)

#### PUT /api/tasks/:id
Update task (Protected - Creator or Assignee only)
```json
{
  "title": "Updated title",
  "status": "In Progress",
  "priority": "Urgent"
}
```

#### DELETE /api/tasks/:id
Delete task (Protected - Creator only)

## Deployment Guide

### Backend Deployment (Render/Railway)

#### Using Render:

1. Create account at render.com
2. Create new Web Service
3. Connect your GitHub repository
4. Configure:
   - Build Command: `npm install && npm run build`
   - Start Command: `npm start`
   - Environment: Node
5. Add environment variables from .env
6. Deploy

#### Using Railway:

1. Create account at railway.app
2. New Project → Deploy from GitHub
3. Add MongoDB database (Railway provides this)
4. Set environment variables
5. Deploy

### Frontend Deployment (Vercel/Netlify)

#### Using Vercel:

1. Install Vercel CLI: `npm i -g vercel`
2. In client directory: `vercel`
3. Follow prompts
4. Set environment variables in Vercel dashboard
5. Deploy: `vercel --prod`

#### Using Netlify:

1. Install Netlify CLI: `npm i -g netlify-cli`
2. In client directory: `netlify init`
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy: `netlify deploy --prod`

### MongoDB Atlas Setup

1. Create account at mongodb.com/cloud/atlas
2. Create cluster (free tier available)
3. Create database user
4. Whitelist IP addresses (0.0.0.0/0 for production)
5. Get connection string
6. Update MONGODB_URI in environment variables

## Testing

### Running Backend Tests
```bash
cd backend
npm test
```

### Test Coverage
```bash
cd backend
npm test -- --coverage
```

The test suite includes:
- Task creation validation
- User assignment verification
- Authorization checks
- Assignment change tracking

## Production Considerations

1. **Security**:
   - Change JWT_SECRET to a strong, random value
   - Use HTTPS in production
   - Set secure cookie flags
   - Implement rate limiting
   - Add CORS whitelist

2. **Performance**:
   - Enable MongoDB indexes (already configured)
   - Implement caching with Redis
   - Use CDN for static assets
   - Optimize bundle size

3. **Monitoring**:
   - Set up error tracking (Sentry, LogRocket)
   - Monitor API performance
   - Track user analytics
   - Set up health checks

4. **Scalability**:
   - Use load balancer for multiple server instances
   - Implement Redis for Socket.io adapter (multi-server)
   - Database replication for high availability
   - Horizontal scaling with container orchestration

## Future Enhancements

- Email notifications
- Task comments and attachments
- Task labels/tags
- Advanced search
- Task templates
- Time tracking
- Calendar view
- Mobile app (React Native)
- Export tasks (PDF, CSV)
- Task dependencies
- Recurring tasks
- Team workspaces

## License

MIT License

## Support

For issues or questions, please create an issue in the repository.
