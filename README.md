# Dynamic Queue Management System

A complete real-time web application built with the MERN stack (MongoDB, Express.js, React, Node.js) and Socket.IO for live queue management and updates.

## 🚀 Features

### User Features

- **User Authentication**: Secure login/signup with JWT tokens
- **Queue Management**: Join queues with different service types (General, Priority, Express)
- **Real-time Updates**: Live notifications when your turn is near
- **Queue Status Tracking**: Monitor your position and estimated wait time
- **Mobile Responsive**: Works seamlessly on all devices

### Admin Features

- **Admin Dashboard**: Comprehensive overview of queue statistics
- **Counter Management**: Create and manage service counters
- **Token Management**: Call next tokens and mark as served
- **Real-time Monitoring**: Live updates of queue status
- **User Management**: View all users and their queue status

### Technical Features

- **Real-time Communication**: Socket.IO for instant updates
- **Secure Authentication**: JWT tokens with bcrypt password hashing
- **RESTful API**: Well-structured API endpoints
- **Modern UI**: Beautiful interface built with Tailwind CSS
- **Error Handling**: Comprehensive error handling and validation
- **Responsive Design**: Mobile-first responsive design

## 🛠️ Tech Stack

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **Socket.IO** - Real-time communication
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

### Frontend

- **React** - Frontend framework
- **React Router** - Client-side routing
- **Tailwind CSS** - Styling framework
- **Socket.IO Client** - Real-time communication
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **React Icons** - Icon library

## 📁 Project Structure

```
dynamic-queue/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── queueController.js
│   │   └── counterController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validation.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Queue.js
│   │   └── Counter.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── queue.js
│   │   └── counters.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── package.json
│   ├── server.js
│   └── env.example
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── manifest.json
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   └── ProtectedRoute.js
│   │   ├── context/
│   │   │   ├── AuthContext.js
│   │   │   └── SocketContext.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── Dashboard.js
│   │   │   ├── QueueStatus.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── CounterManagement.js
│   │   │   └── QueueManagement.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── env.example
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd dynamic-queue
   ```

2. **Install backend dependencies**

   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**

   ```bash
   cd ../frontend
   npm install
   ```

4. **Set up environment variables**

   **Backend (.env)**

   ```bash
   cd ../backend
   cp env.example .env
   ```

   Edit `.env` file:

   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/dynamic-queue
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:3000
   ```

   **Frontend (.env)**

   ```bash
   cd ../frontend
   cp env.example .env
   ```

   Edit `.env` file:

   ```env
   REACT_APP_SERVER_URL=http://localhost:5000
   REACT_APP_API_URL=http://localhost:5000/api
   ```

5. **Start MongoDB**
   ```bash
   # Make sure MongoDB is running on your system
   mongod
   ```

### Running the Application

#### Development Mode

1. **Start the backend server**

   ```bash
   cd backend
   npm run dev
   ```

   The backend will run on `http://localhost:5000`

2. **Start the frontend development server**
   ```bash
   cd frontend
   npm start
   ```
   The frontend will run on `http://localhost:3000`

#### Production Mode

1. **Build the frontend**

   ```bash
   cd frontend
   npm run build
   ```

2. **Start the backend in production**
   ```bash
   cd backend
   npm start
   ```

## 📱 Usage

### For Users

1. **Register/Login**: Create an account or login with existing credentials
2. **Join Queue**: Select a service type (General, Priority, Express) to join the queue
3. **Monitor Status**: Track your position in the queue and estimated wait time
4. **Real-time Updates**: Receive notifications when your turn is near
5. **Cancel Queue**: Cancel your queue if needed

### For Admins

1. **Admin Login**: Login with admin credentials
2. **Dashboard**: View comprehensive queue statistics and overview
3. **Manage Counters**: Create, edit, and manage service counters
4. **Call Tokens**: Call next tokens from assigned counters
5. **Monitor Queues**: View all active queues and their status
6. **Mark as Served**: Mark completed tokens as served

## 🔧 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Queue Management

- `POST /api/queue/join` - Join queue
- `GET /api/queue/my-status` - Get user's queue status
- `PUT /api/queue/cancel` - Cancel queue
- `GET /api/queue/all` - Get all queues (Admin)
- `PUT /api/queue/call-next` - Call next token (Admin)
- `PUT /api/queue/serve/:tokenId` - Mark token as served (Admin)

### Counter Management

- `POST /api/counters` - Create counter (Admin)
- `GET /api/counters` - Get all counters (Admin)
- `GET /api/counters/:id` - Get counter by ID (Admin)
- `PUT /api/counters/:id` - Update counter (Admin)
- `DELETE /api/counters/:id` - Delete counter (Admin)
- `GET /api/counters/:id/stats` - Get counter statistics (Admin)

## 🔌 Socket.IO Events

### Client to Server

- `join-user-room` - Join user's personal room
- `join-admin-room` - Join admin room
- `queue-update` - Emit queue update
- `counter-update` - Emit counter update
- `token-called` - Emit token called event
- `token-served` - Emit token served event

### Server to Client

- `queue-updated` - Queue status updated
- `counter-updated` - Counter status updated
- `your-turn` - User's token called
- `queue-moved` - Queue position changed
- `token-served` - Token marked as served

## 🎨 UI Components

### User Interface

- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Modern Components**: Clean and intuitive user interface
- **Real-time Notifications**: Toast notifications for important events
- **Status Indicators**: Visual status indicators for queue states
- **Loading States**: Proper loading indicators for better UX

### Admin Interface

- **Dashboard**: Comprehensive overview with statistics
- **Data Tables**: Sortable and filterable data tables
- **Modal Forms**: Clean modal forms for data entry
- **Quick Actions**: Easy access to common admin functions

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt for secure password storage
- **Input Validation**: Comprehensive input validation and sanitization
- **Protected Routes**: Role-based access control
- **CORS Configuration**: Proper CORS setup for security

## 🚀 Deployment

### Backend Deployment

1. **Set environment variables** for production
2. **Install dependencies**: `npm install --production`
3. **Start the server**: `npm start`

### Frontend Deployment

1. **Build the application**: `npm run build`
2. **Deploy the build folder** to your hosting service
3. **Configure environment variables** for production

### Database

- **MongoDB Atlas**: For cloud database hosting
- **Local MongoDB**: For development and testing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the existing issues in the repository
2. Create a new issue with detailed information
3. Provide steps to reproduce the problem
4. Include system information and error logs

## 🔮 Future Enhancements

- [ ] SMS notifications for queue updates
- [ ] Email notifications
- [ ] Queue analytics and reporting
- [ ] Multi-language support
- [ ] Advanced admin features
- [ ] Mobile app development
- [ ] Integration with external systems
- [ ] Queue scheduling and appointments

---

**Built with ❤️ using the MERN stack and Socket.IO**
