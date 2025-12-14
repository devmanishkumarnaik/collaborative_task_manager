# Quick Start Guide - Collaborative Task Manager

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js (v18 or higher)
- MongoDB (v6 or higher)
- npm or yarn

## Step 1: Start MongoDB

### Windows
Open Command Prompt as Administrator:
```cmd
net start MongoDB
```

### macOS/Linux
```bash
sudo systemctl start mongod
```

### MongoDB Atlas (Cloud Option)
If you prefer using MongoDB Atlas:
1. Create a free account at https://www.mongodb.com/cloud/atlas
2. Create a new cluster
3. Get your connection string
4. Update server/.env with your connection string

## Step 2: Setup Backend

1. Open a terminal and navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. The .env file is already created. Verify it contains:
```env
PORT=5000
MONGDB_URI=mongodb://localhost:27017/task-manager
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

4. Start the development server:
```bash
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server is running on port 5000
📡 Socket.io is ready for connections
🌍 Environment: development
```

## Step 3: Setup Frontend

1. Open a NEW terminal and navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies (if not already installed):
```bash
npm install
```

3. Verify .env file exists with:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

4. Start the development server:
```bash
npm run dev
```

You should see:
```
VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

## Step 4: Access the Application

1. Open your browser and navigate to: **http://localhost:5173**

2. You'll see the login page. Click "Sign up" to create a new account.

3. Register with:
   - Name: Your name
   - Email: test@example.com
   - Password: password123

4. After registration, you'll be automatically logged in and redirected to the dashboard.

## Step 5: Try the Features

### Create a Task
1. Click "All Tasks" in the navigation
2. Click "+ Create Task" button
3. Fill in the form:
   - Title: Complete project documentation
   - Description: Write comprehensive README and user guide
   - Due Date: Select a future date
   - Priority: High
   - Status: To Do
   - Assign To: (Optional) Select yourself or leave unassigned
4. Click "Create"

### Test Real-Time Updates
1. Open the application in two different browser windows (or use incognito mode)
2. Log in as different users in each window
3. Create or update a task in one window
4. Watch it appear instantly in the other window!

### View Dashboard
1. Click "Dashboard" in the navigation
2. See your task statistics:
   - Tasks assigned to you
   - Tasks you created
   - Overdue tasks
3. View task cards organized by category

### Filter and Sort Tasks
1. Go to "All Tasks"
2. Use the filter controls:
   - Filter by Status
   - Filter by Priority
   - Sort by Due Date, Created Date, Priority, or Status
   - Change sort order (Ascending/Descending)

### Update a Task
1. In "All Tasks", find a task card
2. Click "Edit" button
3. Modify any field
4. Click "Update"
5. See real-time updates in other browser windows

### Assign a Task
1. Edit a task
2. Select a user from "Assign To" dropdown
3. Click "Update"
4. The assigned user will receive an instant notification

### Delete a Task
1. Find a task you created
2. Click "Delete" button
3. Confirm the deletion
4. Task is removed from all views

## Step 6: Run Tests

To run the backend unit tests:

```bash
cd backend
npm test
```

You should see the test results with code coverage:
```
PASS  src/services/task.service.test.ts
  TaskService - createTask
    ✓ should create a task successfully without assigned user
    ✓ should create a task with assigned user when user exists
    ✓ should throw error when assigned user does not exist
  TaskService - updateTask
    ✓ should allow task creator to update the task
    ✓ should throw error when unauthorized user tries to update task
    ✓ should track assignment changes for notifications
```

## Troubleshooting

### MongoDB Connection Error
**Error**: `Failed to connect to MongoDB`

**Solution**:
- Ensure MongoDB is running: `net start MongoDB` (Windows) or `sudo systemctl start mongod` (Linux/Mac)
- Check if port 27017 is available
- Verify MONGODB_URI in backend/.env

### Port Already in Use
**Error**: `Port 5000 is already in use`

**Solution**:
- Change PORT in backend/.env to a different port (e.g., 5001)
- Update VITE_API_URL and VITE_SOCKET_URL in frontend/.env accordingly

### Socket Connection Failed
**Error**: Socket shows "Disconnected" status

**Solution**:
- Ensure backend server is running
- Check browser console for errors
- Verify VITE_SOCKET_URL in frontend/.env matches your backend URL
- Clear browser cookies and reload

### Authentication Error
**Error**: 401 Unauthorized

**Solution**:
- Clear browser cookies
- Log out and log in again
- Check if JWT_SECRET is set in backend/.env

### Missing Dependencies
**Error**: Cannot find module 'xyz'

**Solution**:
```bash
# In backend directory
npm install

# In frontend directory
cd frontend
npm install
```

## Production Deployment

For production deployment instructions, see the main README.md file.

## API Testing with Postman/Thunder Client

### Register User
```
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test2@example.com",
  "password": "password123"
}
```

### Login
```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "password123"
}
```

### Create Task (Requires Authentication)
```
POST http://localhost:5000/api/tasks
Content-Type: application/json
Cookie: token=<your_jwt_token>

{
  "title": "New Task",
  "description": "Task description",
  "dueDate": "2024-12-31T23:59:59.000Z",
  "priority": "High",
  "status": "To Do"
}
```

## Next Steps

1. **Explore the codebase**: Review the architecture in README.md
2. **Add more features**: See the "Future Enhancements" section
3. **Deploy**: Follow deployment guide for Vercel/Netlify (frontend) and Render/Railway (backend)
4. **Customize**: Modify the styling, add your branding

## Support

If you encounter any issues:
1. Check the Troubleshooting section above
2. Review the main README.md documentation
3. Check browser console for error messages
4. Verify all environment variables are set correctly

Enjoy building with the Collaborative Task Manager! 🚀
