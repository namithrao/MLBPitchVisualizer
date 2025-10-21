# MLB 3D Pitch Visualizer

An interactive 3D pitch visualization application similar to Baseball Savant, powered by MLB Stats API and Statcast data. This application features a Python Flask backend and a React frontend with Three.js for 3D visualizations.

## Features

- **3D Strike Zone Visualization**: Interactive 3D view of pitch locations with strike zone overlay
- **Pitch Filtering**: Filter by pitch type, velocity, inning, and more
- **Game Selection**: Browse and select games by date
- **Team & Player Selection**: Filter pitches by team and pitcher
- **Detailed Pitch Metrics**: View velocity, spin rate, break, movement, and exit velocity
- **Color-Coded Pitch Types**: Different colors for fastballs, sliders, curveballs, etc.
- **Interactive Controls**: Orbit, zoom, and pan around the 3D strike zone

## Tech Stack

### Backend

- Python 3.8+
- Flask (REST API)
- SQLAlchemy (ORM)
- PostgreSQL (Database)
- MLB Stats API integration

### Frontend

- React 18 with TypeScript
- Vite (Build tool)
- Three.js via @react-three/fiber (3D rendering)
- D3.js (Data visualization)
- TailwindCSS (Styling)
- Axios (HTTP client)

## Project Structure

```
MLBVisualizer/
├── backend/
│   ├── app.py                 # Flask application
│   ├── config.py              # Configuration
│   ├── models.py              # Database models
│   ├── mlb_api.py             # MLB API client
│   ├── requirements.txt       # Python dependencies
│   └── routes/
│       ├── games.py           # Game endpoints
│       ├── pitches.py         # Pitch endpoints
│       └── players.py         # Player endpoints
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── PitchVisualizer3D.tsx   # 3D visualization
│   │   │   ├── FilterPanel.tsx         # Pitch filters
│   │   │   ├── GameSelector.tsx        # Game/player selectors
│   │   │   └── PitchInfo.tsx           # Pitch details
│   │   ├── services/
│   │   │   └── api.ts                  # Backend API client
│   │   ├── types/
│   │   │   └── mlb.ts                  # TypeScript types
│   │   ├── App.tsx                     # Main component
│   │   └── main.tsx                    # Entry point
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## Setup Instructions

### Prerequisites

- Python 3.8 or higher
- Node.js 18 or higher
- PostgreSQL 12 or higher

### Database Setup

1. Create a PostgreSQL database:

```bash
createdb mlb_visualizer
```

2. Set the database URL (optional, defaults to `postgresql://localhost/mlb_visualizer`):

```bash
export DATABASE_URL="postgresql://username:password@localhost/mlb_visualizer"
```

### Backend Setup

1. Navigate to the backend directory:

```bash
cd backend
```

2. Create a virtual environment:

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Run the Flask server:

```bash
python app.py
```

The backend will start on `http://localhost:5173`

### Frontend Setup

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

The frontend will start on `http://localhost:3000`

## Usage

1. **Select a Date**: Choose a date to view available games
2. **Select a Game**: Pick a game from the schedule
3. **Wait for Data Load**: The app will fetch game and pitch data from the MLB API
4. **Explore Pitches**: Use the 3D visualization to explore pitch locations
5. **Apply Filters**: Filter by pitch type, velocity, inning, etc.
6. **Click Pitches**: Click on any pitch to view detailed metrics

## API Endpoints

### Games

- `GET /api/games/` - Get games from database
- `GET /api/games/schedule?date=YYYY-MM-DD` - Fetch schedule from MLB API
- `GET /api/games/<game_pk>` - Get specific game
- `POST /api/games/<game_pk>/fetch` - Fetch and save game data

### Pitches

- `GET /api/pitches/` - Get pitches with filters
- `POST /api/pitches/game/<game_pk>/fetch` - Fetch pitches for a game
- `GET /api/pitches/stats` - Get pitch statistics

### Players

- `GET /api/players/` - Get players
- `GET /api/players/<player_id>` - Get specific player
- `GET /api/players/pitchers` - Get all pitchers
- `GET /api/players/teams` - Get all teams

## MLB Stats API Information

- Base URL: `http://statsapi.mlb.com/api`
- MLB Sport ID: 1
- Game feed endpoint: `/v1.1/game/{gamePk}/feed/live`
- Schedule endpoint: `/v1/schedule/?sportIds=1&date=YYYY-MM-DD`

## Pitch Data Structure

Each pitch includes:

- **Coordinates**: pX, pZ (location), pfxX, pfxZ (movement)
- **Velocity**: Start speed, end speed
- **Spin**: Spin rate, spin direction
- **Break**: Break angle, break length
- **Hit Data**: Exit velocity (launchSpeed), launch angle
- **Result**: Description, type, event

## Pitch Type Colors

- FF (Four-seam Fastball): Red
- SI (Sinker): Light Red
- FC (Cutter): Pink
- SL (Slider): Yellow
- CU (Curveball): Green
- CH (Changeup): Cyan
- FS (Splitter): Light Blue
- KC (Knuckle Curve): Purple

## Development

### Building for Production

Backend:

```bash
# Set production environment variables
export FLASK_ENV=production
export DATABASE_URL="your-production-db-url"
python app.py
```

Frontend:

```bash
cd frontend
npm run build
```

## Notes

- The application assumes database tables are already created (run `python app.py` to auto-create them)
- Game status code "F" indicates a completed game
- Plays contain multiple events (pitches)
- Only MLB games (sport ID 1) are supported

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- MLB Stats API for providing free access to Statcast data
- Baseball Savant for inspiration
- Three.js and D3.js communities for excellent visualization libraries

## Contact

Namith Rao - [@LinkedIn](https://www.linkedin.com/in/namith-rao/)

Project Link: [https://github.com/namithrao/MLBVisualizer](https://github.com/namithrao/MLBVisualizer)
