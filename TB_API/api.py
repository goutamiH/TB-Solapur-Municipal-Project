# # from fastapi import FastAPI, File, UploadFile, HTTPException
# # from fastapi.middleware.cors import CORSMiddleware 
# # import tensorflow as tf 
# # import numpy as np
# # import cv2
# # from io import BytesIO
# # import os

# # app = FastAPI()

# # # CORS for React frontend
# # app.add_middleware(
# #     CORSMiddleware,
# #     allow_origins=["*"],  # Change to your React domain in production
# #     allow_credentials=True,
# #     allow_methods=["*"],
# #     allow_headers=["*"],
# # )

# # # Initialize model as None - will be loaded on startup
# # model = None
# # model_loaded = False
# # model_error = None

# # # Define image size
# # img_size = (299,299)

# # # Class labels
# # labels = {0: "Normal", 1: "TB Affected"}

# # # Load model function
# # def load_model():
# #     global model, model_loaded, model_error
# #     try:
# #         # Get the directory where this script is located
# #         script_dir = os.path.dirname(os.path.abspath(__file__))
# #         model_path = os.path.join(script_dir, "best_model.weights.h5")
        
# #         if not os.path.exists(model_path):
# #             raise FileNotFoundError(f"Model file not found at: {model_path}")
        
# #         print(f"Loading model from: {model_path}")
# #         model = tf.keras.models.load_model(model_path)
# #         model_loaded = True
# #         model_error = None
# #         print("Model loaded successfully!")
# #     except Exception as e:
# #         model_loaded = False
# #         model_error = str(e)
# #         print(f"Error loading model: {e}")
# #         raise

# # # Load model on startup
# # @app.on_event("startup")
# # async def startup_event():
# #     try:
# #         load_model()
# #     except Exception as e:
# #         print(f"Failed to load model on startup: {e}")
# #         print("Server will start but predictions will fail until model is loaded")

# # # Health check endpoint
# # @app.get("/health")
# # async def health_check():
# #     if model_loaded and model is not None:
# #         return {
# #             "status": "healthy",
# #             "model_loaded": True,
# #             "message": "ML API is available"
# #         }
# #     else:
# #         return {
# #             "status": "unhealthy",
# #             "model_loaded": False,
# #             "error": model_error or "Model not loaded",
# #             "message": "ML API is not available"
# #         }

# # @app.post("/predict/")
# # async def predict_image(file: UploadFile = File(...)):
# #     # Check if model is loaded
# #     if not model_loaded or model is None:
# #         raise HTTPException(
# #             status_code=503,
# #             detail=f"Model not loaded. Error: {model_error or 'Model initialization failed'}"
# #         )
    
# #     try:
# #         contents = await file.read()
# #         img_array = np.frombuffer(contents, dtype=np.uint8)
# #         img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
        
# #         if img is None:
# #             raise HTTPException(status_code=400, detail="Invalid image file. Could not decode image.")
        
# #         img = cv2.resize(img, img_size)
# #         img = img / 255.0
# #         img = np.expand_dims(img, axis=0)

# #         # Fusion model expects 2 inputs:
# #         #  - image branch:  (None, 224, 224, 3)
# #         #  - clinical/tabular branch: (None, 24)
# #         # For now, pass a zero-filled placeholder for the 24-feature vector
# #         # so the endpoint works even without clinical features.
# #         tabular_features = np.zeros((1, 24), dtype=np.float32)

# #         predictions = model.predict([img, tabular_features], verbose=0)
# #         predicted_class = int(np.argmax(predictions))
# #         confidence = float(np.max(predictions))

# #         print(f"Prediction: {labels[predicted_class]} with confidence {confidence:.2f}")

# #         return {
# #             "class": labels[predicted_class],
# #             "confidence": round(confidence, 4)
# #         }
# #     except HTTPException:
# #         raise
# #     except Exception as e:
# #         print(f"Error during prediction: {e}")
# #         raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")
# from fastapi import FastAPI, File, UploadFile, HTTPException
# from fastapi.middleware.cors import CORSMiddleware
# import tensorflow as tf
# import numpy as np
# import cv2
# import os
# from tensorflow.keras.applications.inception_v3 import preprocess_input

# # ==================================================
# # FastAPI App
# # ==================================================
# app = FastAPI(title="TB Detection Fusion API")

# app.addMIDDLEWARE = app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],   # restrict in production
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# # ==================================================
# # Globals
# # ==================================================
# model = None
# model_loaded = False
# model_error = None

# IMG_SIZE = (299, 299)
# NUM_TABULAR_FEATURES = 24

# LABELS = {
#     0: "Normal",
#     1: "TB Affected"
# }

# # ==================================================
# # Load Model
# # ==================================================
# def load_model():
#     global model, model_loaded, model_error
#     try:
#         script_dir = os.path.dirname(os.path.abspath(__file__))
#         model_path = os.path.join(script_dir, "inceptionv3_tb_best_model.h5")

#         if not os.path.exists(model_path):
#             raise FileNotFoundError(f"Model not found at: {model_path}")

#         print(f"Loading model from: {model_path}")
#         model = tf.keras.models.load_model(model_path)
#         model_loaded = True
#         model_error = None

#         print("✅ Model loaded successfully")
#         print("Image input shape :", model.inputs[0].shape)
#         print("Tabular input shape:", model.inputs[1].shape)

#     except Exception as e:
#         model_loaded = False
#         model_error = str(e)
#         print(f"❌ Model loading failed: {e}")

# # ==================================================
# # Startup Hook
# # ==================================================
# @app.on_event("startup")
# async def startup_event():
#     load_model()

# # ==================================================
# # Health Check
# # ==================================================
# @app.get("/health")
# async def health():
#     return {
#         "status": "healthy" if model_loaded else "unhealthy",
#         "model_loaded": model_loaded,
#         "error": model_error
#     }

# # ==================================================
# # Prediction Endpoint
# # ==================================================
# @app.post("/predict/")
# async def predict_image(file: UploadFile = File(...)):

#     if not model_loaded or model is None:
#         raise HTTPException(
#             status_code=503,
#             detail=f"Model not loaded: {model_error}"
#         )

#     if not file.content_type.startswith("image/"):
#         raise HTTPException(status_code=400, detail="Uploaded file must be an image")

#     try:
#         contents = await file.read()
#         img_array = np.frombuffer(contents, np.uint8)
#         img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)

#         if img is None:
#             raise HTTPException(status_code=400, detail="Invalid image")

#         # Resize to training size
#         img = cv2.resize(img, IMG_SIZE)

#         # Convert BGR → RGB
#         img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

#         # Convert to float32
#         img = img.astype(np.float32)

#         # InceptionV3 preprocessing (CRITICAL)
#         img = preprocess_input(img)

#         img = np.expand_dims(img, axis=0)

#         # Placeholder tabular features
#         tabular_features = np.zeros(
#             (1, NUM_TABULAR_FEATURES), dtype=np.float32
#         )

#         # Prediction
#         preds = model.predict([img, tabular_features], verbose=0)

#         predicted_class = int(np.argmax(preds))
#         confidence = float(np.max(preds))

#         return {
#             "class": LABELS[predicted_class],
#             "confidence": round(confidence, 4)
#         }

#     except Exception as e:
#         print("❌ Prediction error:", e)
#         raise HTTPException(status_code=500, detail=str(e))
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import tensorflow as tf
import numpy as np
import cv2
import os
from tensorflow.keras.applications.inception_v3 import preprocess_input

# ==================================================
# FastAPI App
# ==================================================
app = FastAPI(title="TB Detection API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================================================
# Globals
# ==================================================
model = None
model_loaded = False
model_error = None

IMG_SIZE = (299, 299)

LABELS = {
    0: "Normal",
    1: "TB Affected"
}

# ==================================================
# Load Model
# ==================================================
def load_model():
    global model, model_loaded, model_error
    try:
        model_path = os.path.join(
            os.path.dirname(os.path.abspath(__file__)),
            "inceptionv3_tb_best_model.h5"
        )

        if not os.path.exists(model_path):
            raise FileNotFoundError(f"Model not found at {model_path}")

        model = tf.keras.models.load_model(model_path)
        model_loaded = True
        model_error = None

        print("✅ Model loaded successfully")
        print("Model input shape:", model.input_shape)

    except Exception as e:
        model_loaded = False
        model_error = str(e)
        print("❌ Model loading failed:", e)

# ==================================================
# Startup
# ==================================================
@app.on_event("startup")
async def startup_event():
    load_model()

# ==================================================
# Health Check
# ==================================================
@app.get("/health")
async def health():
    return {
        "status": "healthy" if model_loaded else "unhealthy",
        "model_loaded": model_loaded,
        "error": model_error
    }

# ==================================================
# Prediction Endpoint
# ==================================================
@app.post("/predict/")
async def predict_image(file: UploadFile = File(...)):

    if not model_loaded:
        raise HTTPException(503, f"Model not loaded: {model_error}")

    if not file.content_type.startswith("image/"):
        raise HTTPException(400, "Uploaded file must be an image")

    try:
        contents = await file.read()
        img_array = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)

        if img is None:
            raise HTTPException(400, "Invalid image file")

        img = cv2.resize(img, IMG_SIZE)
        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        img = img.astype(np.float32)
        img = preprocess_input(img)

        img = np.expand_dims(img, axis=0)

        preds = model.predict(img, verbose=0)
        confidence = float(preds[0][0])

        predicted_class = 1 if confidence >= 0.5 else 0

        return {
            "class": LABELS[predicted_class],
            "confidence": round(confidence, 4)
        }

    except Exception as e:
        print("❌ Prediction error:", e)
        raise HTTPException(500, str(e))

