# Taskify - Task Management System

A full-stack task management application built with the MERN stack (MongoDB, Express, React, Node.js).

## Features

- User authentication and authorization
- Task creation, assignment, and management
- Real-time updates with Socket.IO
- Task history tracking
- Data visualization with Chart.js
- Responsive design with modern UI

## Tech Stack

### Frontend
- React 19
- Vite
- React Router
- Axios
- Chart.js & react-chartjs-2
- React Icons
- React Toastify
- TailwindCSS

### Backend
- Node.js
- Express
- MongoDB with Mongoose
- Socket.IO
- JWT Authentication
- bcryptjs for password hashing
- Nodemailer for email notifications

## Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## Installation

1. Clone the repository
```bash
git clone <repository-url>
cd TASKIFY
```

2. Install frontend dependencies
```bash
cd frontend
npm install
```

3. Install server dependencies
```bash
cd server
npm install
```

4. Set up environment variables
Create a `.env` file in the `server` directory:
```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
```

## Running the Application

### Development Mode

1. Start the server:
```bash
cd server
npm start
```

2. Start the frontend (in a new terminal):
```bash
cd frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

### Production Build

1. Build the frontend:
```bash
cd frontend
npm run build
```

2. Start the server:
```bash
cd server
npm start
```

## Project Structure

```
TASKIFY/
├── frontend/          # React frontend
│   ├── components/    # Reusable components
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Utility functions
│   └── dist/          # Build output
├── server/            # Express backend
│   ├── models/        # MongoDB models
│   ├── routes/        # API routes
│   ├── middleware/    # Custom middleware
│   └── bin/           # Server entry point
└── README.md
```

## API Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create a new task
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

ISC
