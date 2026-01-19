# Healthcare Application

A comprehensive healthcare application for tuberculosis detection with AI-powered image analysis.

## 🏥 Features

- **Admin Panel**: Manage technicians and view reports
- **Technician Portal**: Register patients and upload medical images
- **AI-Powered Analysis**: Automatic TB detection using deep learning
- **Patient Management**: Complete patient record system
- **Real-time Reports**: Instant diagnosis results

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MongoDB
- Python 3.8+ (for AI model)

### Option 1: Automated Start (Windows)
```bash
# Double-click or run:
start-app.bat
```

### Option 2: Automated Start (Unix/Mac)
```bash
# Make executable and run:
chmod +x start-app.sh
./start-app.sh
```

### Option 3: Manual Start

1. **Install Dependencies**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd ../frontend
   npm install
   ```

2. **Start MongoDB**
   ```bash
   # Ensure MongoDB is running on port 27017
   ```

3. **Start Backend**
   ```bash
   cd backend
   npm start
   ```

4. **Start Frontend**
   ```bash
   cd frontend
   npm start
   ```

5. **Start AI Model (Optional)**
   ```bash
   cd TB_API
   pip install -r requirements.txt
   uvicorn main:app --reload --port 8000
   ```

## 📁 Project Structure

```
healthcare_app/
├── frontend/          # React application (Port 3000)
├── backend/           # Node.js/Express server (Port 5000)
├── TB_API/           # Python FastAPI AI model (Port 8000)
├── INTEGRATION_GUIDE.md  # Detailed setup instructions
├── start-app.bat     # Windows startup script
└── start-app.sh      # Unix startup script
```

## 🌐 Access Points

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **AI Model API**: http://localhost:8000

## 🔧 API Endpoints

### Authentication
- `POST /admin/login` - Admin login
- `POST /admin/register` - Admin registration
- `POST /technician/login` - Technician login
- `POST /technician/register` - Technician registration

### Patient Management
- `POST /patient/submit` - Submit patient data and image

### AI Analysis
- `POST /predict/` - Analyze medical images for TB detection

## 📊 Database

- **MongoDB**: Patient records, user accounts
- **Collections**: patients, admins, technicians

## 🛠️ Technologies Used

- **Frontend**: React, React Router, Axios
- **Backend**: Node.js, Express, Mongoose
- **Database**: MongoDB
- **AI Model**: TensorFlow, FastAPI
- **File Upload**: Multer

## 🔒 Security Features

- JWT Authentication
- Password Hashing (bcrypt)
- CORS Configuration
- File Upload Validation

## 📝 Usage Flow

1. **Admin Registration/Login**
2. **Technician Registration/Login**
3. **Patient Form Submission**
4. **Image Upload & Analysis**
5. **Report Generation**

## 🐛 Troubleshooting

See [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) for detailed troubleshooting steps.

### Common Issues:
- Port conflicts: Check if ports 3000, 5000, 8000 are available
- MongoDB connection: Ensure MongoDB is running
- CORS errors: Check browser console for details

## 📄 License

This project is for educational and healthcare purposes.

---

**For detailed setup instructions, see [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md)**
