#!/bin/bash

# MLB Visualizer Quick Start Script
# This script will start both backend and frontend servers

set -e  # Exit on error

echo "========================================="
echo "MLB 3D Pitch Visualizer - Quick Start"
echo "========================================="
echo ""

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo "Checking prerequisites..."

# Check Python
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}✗ Python 3 is not installed${NC}"
    echo "  Please install Python 3.8+ from https://www.python.org/downloads/"
    exit 1
fi
echo -e "${GREEN}✓ Python $(python3 --version | cut -d' ' -f2) found${NC}"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js is not installed${NC}"
    echo "  Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node --version | cut -d'v' -f2) found${NC}"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo -e "${YELLOW}⚠ PostgreSQL client not found in PATH${NC}"
    echo "  Make sure PostgreSQL is installed and running"
fi

# Check if database exists
if command -v psql &> /dev/null; then
    if psql -lqt | cut -d \| -f 1 | grep -qw mlb_visualizer; then
        echo -e "${GREEN}✓ Database 'mlb_visualizer' found${NC}"
    else
        echo -e "${YELLOW}⚠ Database 'mlb_visualizer' not found${NC}"
        echo "  Run: createdb mlb_visualizer"
        read -p "Continue anyway? (y/n) " -n 1 -r
        echo
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            exit 1
        fi
    fi
fi

echo ""
echo "========================================="
echo "Starting Backend Server..."
echo "========================================="

cd backend

# Check .env file
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠ .env file not found${NC}"
    if [ -f .env.example ]; then
        echo "Copying .env.example to .env..."
        cp .env.example .env
        echo -e "${YELLOW}⚠ Please edit backend/.env with your database credentials${NC}"
    else
        echo -e "${RED}✗ .env.example not found${NC}"
        exit 1
    fi
fi

# Create virtual environment if it doesn't exist
if [ ! -d ".venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv .venv
fi

# Activate virtual environment
source .venv/bin/activate

# Install Python dependencies
echo "Installing Python dependencies..."
pip install -q -r requirements.txt

# Start backend
echo "Starting Flask backend on port 5173..."
python app.py &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 2

# Check if backend started successfully
if kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${GREEN}✓ Backend started successfully (PID: $BACKEND_PID)${NC}"
else
    echo -e "${RED}✗ Backend failed to start${NC}"
    exit 1
fi

cd ..

echo ""
echo "========================================="
echo "Starting Frontend Server..."
echo "========================================="

cd frontend

# Install Node dependencies if node_modules doesn't exist
if [ ! -d "node_modules" ]; then
    echo "Installing Node.js dependencies..."
    npm install
fi

# Start frontend
echo "Starting Vite frontend on port 3000..."
npm run dev &
FRONTEND_PID=$!

# Wait a moment for frontend to start
sleep 2

# Check if frontend started successfully
if kill -0 $FRONTEND_PID 2>/dev/null; then
    echo -e "${GREEN}✓ Frontend started successfully (PID: $FRONTEND_PID)${NC}"
else
    echo -e "${RED}✗ Frontend failed to start${NC}"
    kill $BACKEND_PID
    exit 1
fi

cd ..

echo ""
echo "========================================="
echo -e "${GREEN}MLB Visualizer is running!${NC}"
echo "========================================="
echo ""
echo "  Backend:  http://localhost:5173"
echo "  Frontend: http://localhost:3000"
echo ""
echo "  Open http://localhost:3000 in your browser"
echo ""
echo "Press Ctrl+C to stop all servers"
echo "========================================="

# Cleanup function
cleanup() {
    echo ""
    echo "Shutting down servers..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    echo "Servers stopped."
    exit 0
}

# Wait for Ctrl+C
trap cleanup INT TERM

# Keep script running
wait
