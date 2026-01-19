# Healthcare Application Integration Guide

This guide will help you integrate and run the frontend and backend of your healthcare application locally.

## Project Structure

```
healthcare_app/
├── frontend/          # React application
├── backend/           # Node.js/Express server
└── TB_API/           # Python FastAPI (AI model)
```

## Prerequisites

Before starting, ensure you have the following installed:

1. **Node.js** (v14 or higher)
2. **npm** (comes with Node.js)
3. **MongoDB** (running locally on port 27017)
4. **Python** (v3.8 or higher) - for TB_API
5. **Git** (optional, for version control)

## Step 1: Install Backend Dependencies

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Verify the installation by checking `node_modules` folder is created.

## Step 2: Install Frontend Dependencies

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Verify the installation by checking `node_modules` folder is created.

## Step 3: Set Up MongoDB

1. Make sure MongoDB is running on your system:
   ```bash
   # On Windows (if installed as a service)
   # MongoDB should start automatically
   
   # On macOS/Linux
   sudo systemctl start mongod
   ```

2. Verify MongoDB is running:
   ```bash
   mongo --eval "db.runCommand('ping')"
   # Should return: { "ok" : 1 }
   ```

## Step 4: Set Up TB_API (Optional - for AI predictions)

1. Navigate to the TB_API directory:
   ```bash
   cd TB_API
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Start the FastAPI server:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

   The TB_API will be available at `http://localhost:8000`

## Step 5: Start the Backend Server

1. Open a new terminal window
2. Navigate to the backend directory:
   ```bash
   cd backend
   ```

3. Start the server:
   ```bash
   npm start
   ```

   The backend server will start on `http://localhost:5000`

   You should see: `Server running on port 5000`

## Step 6: Start the Frontend Application

1. Open another new terminal window
2. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

3. Start the React development server:
   ```bash
   npm start
   ```

   The frontend will start on `http://localhost:3000`

   Your browser should automatically open to the application.

## Step 7: Verify Integration

1. **Frontend**: Open `http://localhost:3000` in your browser
2. **Backend**: The frontend will automatically make API calls to `http://localhost:5000`
3. **Database**: Patient data will be stored in MongoDB
4. **AI Model**: If TB_API is running, image predictions will be processed

## API Endpoints

The backend provides the following endpoints:

- `POST /admin/login` - Admin login
- `POST /admin/register` - Admin registration
- `POST /technician/login` - Technician login
- `POST /technician/register` - Technician registration
- `POST /patient/submit` - Submit patient data and image

## Troubleshooting

### Common Issues:

1. **Port 5000 already in use**:
   ```bash
   # Find process using port 5000
   netstat -ano | findstr :5000
   # Kill the process
   taskkill /PID <process_id> /F
   ```

2. **MongoDB connection error**:
   - Ensure MongoDB is running
   - Check if the connection string in `backend/server.js` is correct

3. **CORS errors**:
   - The backend already has CORS configured
   - If issues persist, check browser console for specific errors

4. **Module not found errors**:
   - Run `npm install` in the respective directory
   - Check if `node_modules` folder exists

### Development Tips:

1. **Use nodemon for backend development**:
   ```bash
   npm install -g nodemon
   npm run dev  # This will restart server on file changes
   ```

2. **Check server logs**:
   - Backend logs will appear in the terminal where you ran `npm start`
   - Frontend logs will appear in the browser console

3. **Database inspection**:
   ```bash
   # Connect to MongoDB
   mongo
   use healthcare
   db.patients.find()  # View patient data
   ```

## Production Deployment

For production deployment:

1. **Backend**: Use PM2 or similar process manager
2. **Frontend**: Build with `npm run build` and serve static files
3. **Database**: Use MongoDB Atlas or similar cloud service
4. **Environment Variables**: Set up proper environment variables for URLs and secrets

## File Uploads

- Patient images are stored in `backend/uploads/`
- Supported formats: `.dcm`, `.png`, `.jpg`, `.jpeg`
- Files are automatically renamed with timestamps

## Security Notes

- CORS is configured to allow all origins (`*`) - change this for production
- JWT tokens are used for authentication
- File uploads are validated and stored securely

## Support

If you encounter issues:

1. Check the terminal logs for error messages
2. Verify all services are running on correct ports
3. Ensure MongoDB is accessible
4. Check browser console for frontend errors

---

**Happy Coding! 🚀**
