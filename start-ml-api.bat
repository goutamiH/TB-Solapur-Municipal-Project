@echo off
echo Starting ML API (TB_API)...
echo.
echo This will start the Python FastAPI server for AI predictions
echo Make sure you have Python and the required packages installed
echo.
cd TB_API
echo Installing requirements...
pip install -r requirements.txt
echo.
echo Starting FastAPI server...
uvicorn main:app --reload --port 8000
pause
