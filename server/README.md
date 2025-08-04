# PWA YouTube Backend Server

This is the backend server for the PWA YouTube application that provides authentication and user management using MongoDB.

## Features

- User registration and login
- JWT-based authentication
- MongoDB database integration
- Password hashing with bcrypt
- Watch history tracking
- Video favorites management
- User profile management
- CORS enabled for frontend integration

## Setup

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local installation or MongoDB Atlas)
- npm or yarn

### Installation

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment configuration:
   ```bash
   cp .env.example .env
   ```

4. Update the `.env` file with your configuration:
   ```env
   MONGODB_URI=mongodb://localhost:27017/pwa-youtube
   JWT_SECRET=your-super-secret-jwt-key
   PORT=3001
   NODE_ENV=development
   ```

### MongoDB Setup

#### Local MongoDB
1. Install MongoDB Community Server
2. Start MongoDB service
3. The database will be created automatically

#### MongoDB Atlas (Cloud)
1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get the connection string
4. Update `MONGODB_URI` in `.env` file

### Running the Server

#### Development Mode
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The server will start on `http://localhost:3001`

## API Endpoints

### Authentication

#### POST `/api/auth/signup`
Register a new user account.

**Request Body:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "token": "jwt-token",
  "user": {
    "id": "user-id",
    "username": "string",
    "email": "string",
    "profile": {}
  }
}
```

#### POST `/api/auth/login`
Login with existing account.

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt-token",
  "user": {
    "id": "user-id",
    "username": "string",
    "email": "string",
    "profile": {}
  }
}
```

#### GET `/api/auth/profile`
Get user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "user": {
    "id": "user-id",
    "username": "string",
    "email": "string",
    "profile": {},
    "createdAt": "date"
  }
}
```

#### PUT `/api/auth/profile`
Update user profile (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "username": "string",
  "profile": {}
}
```

### Video Management

#### POST `/api/videos/watch-history`
Add video to watch history (requires authentication).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "videoId": "string",
  "title": "string",
  "author": "string",
  "thumbnail": "string",
  "watchedAt": "date"
}
```

#### GET `/api/videos/watch-history`
Get user's watch history (requires authentication).

#### POST `/api/videos/favorites`
Add video to favorites (requires authentication).

#### GET `/api/videos/favorites`
Get user's favorite videos (requires authentication).

#### DELETE `/api/videos/favorites/:videoId`
Remove video from favorites (requires authentication).

## Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  username: String,
  email: String,
  password: String (hashed),
  createdAt: Date,
  profile: {
    watchHistory: [
      {
        videoId: String,
        title: String,
        author: String,
        thumbnail: String,
        watchedAt: Date
      }
    ],
    favorites: [
      {
        videoId: String,
        title: String,
        author: String,
        thumbnail: String,
        addedAt: Date
      }
    ],
    settings: {
      theme: String,
      notifications: Boolean
    }
  }
}
```

## Security Features

- Password hashing using bcrypt
- JWT token-based authentication
- Input validation
- CORS protection
- Environment variable configuration
- Secure MongoDB connection

## Development

### Running with MongoDB locally
1. Install MongoDB Community Server
2. Start MongoDB: `mongod`
3. Start the server: `npm run dev`

### Using MongoDB Atlas
1. Create cluster on MongoDB Atlas
2. Update connection string in `.env`
3. Start the server: `npm run dev`

## Error Handling

The server includes comprehensive error handling for:
- Authentication errors
- Database connection issues
- Validation errors
- Network errors
- Unauthorized access attempts

## Contributing

1. Follow the existing code style
2. Add tests for new features
3. Update documentation
4. Ensure security best practices

## License

MIT License
