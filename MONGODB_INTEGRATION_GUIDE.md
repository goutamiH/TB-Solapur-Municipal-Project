# MongoDB Integration Guide

## 🔧 **Changes Made**

### 1. **Patient Model Updated** (`backend/models/Patient.js`)
- Added `imageId` field to store GridFS file ID
- Now supports storing images directly in MongoDB using GridFS

### 2. **Backend Patient Route Updated** (`backend/routes/patient.js`)
- **GridFS Integration**: Images now stored in MongoDB instead of local filesystem
- **Memory Storage**: Using `multer.memoryStorage()` for better performance
- **ML API Error Handling**: Now gracefully handles when ML API is unavailable
- **New Endpoints**:
  - `GET /patient/:id` - Fetch single patient by ID
  - `GET /patient/image/:filename` - Fetch image from GridFS
- **Error Handling**: Improved error handling and validation

### 3. **Frontend PatientForm Updated** (`frontend/src/PatientForm.js`)
- **Real API Integration**: Now connects to backend instead of using simulated data
- **File Upload**: Proper FormData handling for file uploads
- **Loading States**: Added loading indicators and error handling
- **Patient ID Storage**: Stores patient ID for future reference
- **ML API Status**: Shows warning when ML API is unavailable

### 4. **Frontend ReportPage Updated** (`frontend/src/ReportPage.js`)
- **Backend Data Fetching**: Fetches real patient data from backend
- **Fallback Support**: Falls back to navigation state if backend unavailable
- **Error Handling**: Proper error states and loading indicators
- **ML Status Display**: Shows warning when AI analysis was unavailable

### 5. **CSS Updates** (`frontend/src/PatientForm.css`, `frontend/src/ReportPage.css`)
- **Error Messages**: Styled error message display
- **Loading States**: Disabled button styles for loading states
- **Warning Messages**: Styled warning messages for ML API status

## 🚀 **How to Test**

### 1. **Start the Application**
```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend  
cd frontend
npm start
```

### 2. **Test Patient Submission (Without ML API)**
1. Go to `http://localhost:3000`
2. Fill out patient form with:
   - Patient Name: "John Doe"
   - Date of Birth: Any date
   - Gender: Select any option
   - Mobile: "1234567890"
   - Upload any image file (.dcm, .png, .jpg, .jpeg)
3. Click "Submit"
4. You should see:
   - Loading state on button
   - Warning message about ML API being unavailable
   - Redirect to report page with patient data saved
   - Data stored in MongoDB

### 3. **Start ML API (Optional)**
```bash
# Terminal 3 - ML API (Optional)
cd TB_API
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Or use the provided script:
```bash
start-ml-api.bat
```

### 4. **Test with ML API Running**
- Repeat the patient submission process
- You should now see real AI predictions instead of "Pending Analysis"

### 5. **Verify MongoDB Storage**
```bash
# Connect to MongoDB
mongo
use healthcare

# Check patient data
db.patients.find()

# Check GridFS files
db.fs.files.find()
```

## 🔍 **Key Improvements**

### ✅ **Before (Issues)**
- Patient data not stored in MongoDB
- Images stored locally in filesystem
- Frontend used simulated data
- No real API integration
- No error handling
- **ML API connection failures crashed the application**

### ✅ **After (Fixed)**
- Patient data stored in MongoDB
- Images stored in MongoDB GridFS
- Real API integration with backend
- Proper error handling and loading states
- Scalable file storage solution
- **Graceful handling of ML API unavailability**

## 🛠️ **Technical Details**

### **GridFS Implementation**
- Uses MongoDB's GridFS for large file storage
- Files stored in `uploads` bucket
- File metadata stored in `fs.files` collection
- File chunks stored in `fs.chunks` collection

### **ML API Error Handling**
- **Timeout**: 10-second timeout for ML API calls
- **Fallback**: Uses default values when ML API fails
- **User Feedback**: Shows appropriate warnings to users
- **Data Integrity**: Patient data is always saved regardless of ML API status

### **API Endpoints**
- `POST /patient/` - Submit patient data and image
- `GET /patient/` - Get all patients
- `GET /patient/:id` - Get single patient
- `GET /patient/image/:filename` - Get image from GridFS

### **Error Handling**
- Frontend: Loading states, error messages, fallbacks
- Backend: Try-catch blocks, proper HTTP status codes
- File upload validation and error responses
- ML API connection error handling

## 🐛 **Troubleshooting**

### **Common Issues**
1. **CORS Errors**: Backend has CORS configured, should work
2. **MongoDB Connection**: Ensure MongoDB is running on port 27017
3. **File Upload Issues**: Check file size and format restrictions
4. **ML API Errors**: ✅ **FIXED** - Now handled gracefully

### **ML API Connection Issues**
- **Problem**: `ECONNREFUSED 127.0.0.1:8000`
- **Solution**: ✅ **FIXED** - Application now works without ML API
- **Status**: Patient data is saved, ML analysis is optional

### **Debug Steps**
1. Check browser console for frontend errors
2. Check backend terminal for server errors
3. Verify MongoDB connection in backend logs
4. Test API endpoints directly with Postman/curl

## 📊 **Database Schema**

### **Patient Collection**
```javascript
{
  _id: ObjectId,
  name: String,
  dob: Date,
  age: Number,
  gender: String,
  mobile: String,
  dicomImage: String, // filename
  imageId: ObjectId,  // GridFS file ID
  createdAt: Date,
  diagnosis: String,  // "Pending Analysis" if ML API unavailable
  confidence: Number  // 0 if ML API unavailable
}
```

### **GridFS Files Collection**
```javascript
{
  _id: ObjectId,
  filename: String,
  length: Number,
  chunkSize: Number,
  uploadDate: Date,
  metadata: Object
}
```

## 🎯 **Next Steps**

1. **Add Authentication**: Implement JWT for secure access
2. **Image Compression**: Add image optimization before storage
3. **Batch Processing**: Handle multiple file uploads
4. **Data Validation**: Add more robust input validation
5. **Reporting**: Add comprehensive reporting features
6. **ML API Integration**: Improve ML API reliability and add retry logic

## 🔧 **ML API Setup (Optional)**

If you want to use the AI predictions:

1. **Install Python Dependencies**:
   ```bash
   cd TB_API
   pip install -r requirements.txt
   ```

2. **Start ML API**:
   ```bash
   uvicorn main:app --reload --port 8000
   ```

3. **Test ML API**:
   ```bash
   curl -X POST "http://localhost:8000/predict/" \
        -H "Content-Type: multipart/form-data" \
        -F "file=@your_image.jpg"
   ```

---

**✅ Integration Complete! Patient data and images are now properly stored in MongoDB, and the application works with or without the ML API.**
