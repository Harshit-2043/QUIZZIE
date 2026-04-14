@echo off
REM AI Quiz Site - Quick Setup Script for Windows
REM Run this file to automatically install dependencies and start the servers

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║        AI QUIZ SITE - QUICK SETUP & START                  ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed!
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo ✅ Node.js detected: 
node --version

REM Check current directory
cd /d "%~dp0"

echo.
echo ⏳ Step 1: Checking project structure...
if not exist "server\package.json" (
    echo ❌ Backend package.json not found!
    pause
    exit /b 1
)
if not exist "client\package.json" (
    echo ❌ Frontend package.json not found!
    pause
    exit /b 1
)
echo ✅ Project structure verified

echo.
echo 📦 Step 2: Installing dependencies (this may take 2-3 minutes)...
echo.

REM Install root dependencies
echo Installing root dependencies...
call npm install >nul 2>&1
if errorlevel 1 (
    echo ⚠️  Could not install some root packages
)

REM Install server dependencies
echo Installing backend dependencies...
cd server
call npm install
if errorlevel 1 (
    echo ❌ Failed to install backend dependencies!
    pause
    exit /b 1
)
cd ..

REM Install client dependencies
echo Installing frontend dependencies...
cd client
call npm install
if errorlevel 1 (
    echo ❌ Failed to install frontend dependencies!
    pause
    exit /b 1
)
cd ..

echo.
echo ✅ Dependencies installed successfully!

REM Check environment files
echo.
echo 🔧 Step 3: Checking environment configuration...

if not exist "server\.env" (
    echo ⚠️  server\.env not found, creating...
    copy "server\.env.example" "server\.env" >nul
)
echo ✅ server\.env exists

if not exist "client\.env" (
    echo ⚠️  client\.env not found, creating...
    copy "client\.env.example" "client\.env" >nul
)
echo ✅ client\.env exists

echo.
echo ═══════════════════════════════════════════════════════════════
echo ⚠️  IMPORTANT: MongoDB Connection
echo ═══════════════════════════════════════════════════════════════
echo.
echo Before starting servers, ensure MongoDB is accessible!
echo.
echo Option 1: Local MongoDB
echo   - Start MongoDB service: mongod
echo   - Keep MONGODB_URI in server\.env as: mongodb://localhost:27017/ai-quiz
echo.
echo Option 2: MongoDB Atlas (Cloud)
echo   - Get connection string from https://cloud.mongodb.com
echo   - Update server\.env MONGODB_URI with your connection string
echo.

choice /C YN /M "Is MongoDB ready? (Y/N)"
if errorlevel 2 goto :MDBNot
if errorlevel 1 goto :MDBYes

:MDBNot
echo.
echo ℹ️  Please set up MongoDB and run this script again.
echo.
pause
exit /b 0

:MDBYes
echo.
echo ✅ Starting servers in 3 seconds...
echo.
echo 🚀 Backend will run on: http://localhost:5000
echo 🚀 Frontend will run on: http://localhost:5173
echo.
timeout /t 3 /nobreak

REM Start servers
npm run dev

pause
