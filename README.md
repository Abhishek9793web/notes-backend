# RPClasses Backend

The backend server for the RPClasses mobile application, built with Node.js, Express, and MongoDB. It handles authentication, note-taking, batch management, and file uploads.

## Tech Stack
- **Node.js & Express**: Backend framework.
- **MongoDB & Mongoose**: Database and ODM.
- **JWT (JSON Web Tokens)**: Secure authentication.
- **Multer**: File upload handling.
- **Bcrypt**: Password hashing.

## Getting Started

### Prerequisites
- Node.js installed on your machine.
- A MongoDB database (local or MongoDB Atlas).

### Installation
1. Navigate to the backend directory:
   ```bash
   cd c:/notesApp/notesApp-Backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Environment Variables
Create a `.env` file in the root directory and add the following:
```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
ADMIN_SECRET=your_admin_registration_secret
```

### Running the Server
- **Production/Normal**:
  ```bash
  node server.js
  ```
- **Development (Auto-reload)**:
  ```bash
  npx nodemon server.js
  ```

## API Routes

### Authentication (`/api/auth`)
- `POST /register`: Register a new student or admin.
- `POST /login`: Authenticate and receive a token.

### Admin (`/api/admin`)
- `GET /stats`: Get platform statistics (Total users, notes, etc.).
- `GET /users`: List all registered users.
- `DELETE /users/:id`: Remove a user and their data.
- `GET /notes`: List all notes on the platform.
- `PUT /notes/:id`: Update any note.
- `DELETE /notes/:id`: Delete any note.

### Batches (`/api/batches`)
- `GET /`: Get all educational batches.
- `POST /`: Create a new batch.
- `PUT /:id`: Update batch subjects or materials.
- `DELETE /:id`: Remove a batch.

### Uploads (`/api/upload`)
- `POST /`: Upload PDF materials to the server.

### Notes (`/api/notes`)
- Standard CRUD for student-specific notes.

## Storage
Uploaded files are stored in the `/uploads` directory and served statically.
