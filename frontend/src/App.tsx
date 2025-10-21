import { useState, useEffect, useCallback } from 'react';
import PitchVisualizer3D from './components/PitchVisualizer3D';
import FilterPanel from './components/FilterPanel';
import GameSelector from './components/GameSelector';
import PitchInfo from './components/PitchInfo';
import { pitchApi, gameApi, playerApi } from './services/api';
import { Pitch, PitchFilters, Team } from './types/mlb';

function App() {
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [filteredPitches, setFilteredPitches] = useState<Pitch[]>([]);
  const [selectedPitch, setSelectedPitch] = useState<Pitch | null>(null);
  const [filters, setFilters] = useState<PitchFilters>({});
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [currentGamePk, setCurrentGamePk] = useState<number | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);

  // Load teams once on mount
  useEffect(() => {
    const loadTeams = async () => {
      try {
        const data = await playerApi.getTeams();
        setTeams(data);
      } catch (error) {
        console.error('Failed to load teams:', error);
      }
    };
    loadTeams();
  }, []);

  // Extract unique pitch types from current pitches
  const pitchTypes = Array.from(
    new Set(pitches.map((p) => p.pitchType).filter(Boolean))
  );

  // Fetch pitches when filters change
  useEffect(() => {
    if (Object.keys(filters).length > 0) {
      fetchPitches();
    }
  }, [filters]);

  const fetchPitches = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await pitchApi.getPitches(filters);
      setPitches(data);
      setFilteredPitches(data);
    } catch (err) {
      setError('Failed to load pitches');
      console.error(err);
    }
    setLoading(false);
  };

  const handleGameSelect = async (gamePk: number) => {
    // Validate gamePk
    if (!gamePk || isNaN(gamePk)) {
      setError('Invalid game selected');
      return;
    }

    setLoading(true);
    setError(null);
    setCurrentGamePk(gamePk);

    try {
      // Step 1: Check if pitch data already exists in database
      setLoadingMessage('Checking for cached data...');
      const pitchCount = await pitchApi.getPitchCount(gamePk);

      if (pitchCount.exists) {
        // Data exists! Load from cache (fast!)
        setLoadingMessage(`Loading ${pitchCount.count} pitches from cache...`);
        const data = await pitchApi.getPitches({ gamePk, limit: 5000 });
        setPitches(data);
        setFilteredPitches(data);
        setFilters({ gamePk });
        setLoadingMessage('');
      } else {
        // Data doesn't exist - need to fetch from MLB API (slow!)
        setLoadingMessage('Fetching game data from MLB API...');

        // Fetch and save game metadata
        try {
          await gameApi.fetchAndSaveGame(gamePk);
        } catch (e) {
          console.log('Game may already exist in database');
        }

        // Fetch pitch data from MLB API (this takes 30-60 seconds)
        setLoadingMessage('Fetching pitch data from MLB API (this may take 30-60 seconds)...');
        await pitchApi.fetchPitchesForGame(gamePk);

        // Now load the newly cached pitches
        setLoadingMessage('Loading pitches from database...');
        const data = await pitchApi.getPitches({ gamePk, limit: 5000 });
        setPitches(data);
        setFilteredPitches(data);
        setFilters({ gamePk });
        setLoadingMessage('');
      }
    } catch (err) {
      setError('Failed to load game data');
      setLoadingMessage('');
      console.error(err);
    }
    setLoading(false);
  };

  const handleFilterChange = useCallback((newFilters: PitchFilters) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      gamePk: currentGamePk || prev.gamePk,
    }));
  }, [currentGamePk]);

  const handlePlayerSelect = (playerId: number, type: 'pitcher' | 'batter') => {
    if (type === 'pitcher') {
      setFilters((prev) => ({ ...prev, pitcherId: playerId }));
    } else {
      setFilters((prev) => ({ ...prev, batterId: playerId }));
    }
  };

  const handleTeamSelect = (teamId: number) => {
    // Could be used to filter by team
    console.log('Team selected:', teamId);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Header */}
      <header className="bg-gray-800 shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">MLB 3D Pitch Visualizer</h1>
          <p className="text-gray-400 mt-1">
            Interactive pitch analysis powered by Statcast data
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Selectors */}
          <div className="lg:col-span-1 space-y-6">
            <GameSelector
              onGameSelect={handleGameSelect}
              onPlayerSelect={handlePlayerSelect}
              onTeamSelect={handleTeamSelect}
              teams={teams}
            />
            <FilterPanel
              onFilterChange={handleFilterChange}
              pitchTypes={pitchTypes}
            />
          </div>

          {/* Main Visualization */}
          <div className="lg:col-span-2">
            <div className="bg-gray-800 rounded-lg p-6 shadow-lg">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">3D Visualization</h2>
                <div className="text-sm text-gray-400">
                  {filteredPitches.length} pitches
                </div>
              </div>

              {loading && (
                <div className="flex flex-col items-center justify-center h-96 space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                  <div className="text-gray-400 text-center">
                    {loadingMessage || 'Loading pitches...'}
                  </div>
                </div>
              )}

              {error && (
                <div className="flex items-center justify-center h-96">
                  <div className="text-red-400">{error}</div>
                </div>
              )}

              {!loading && !error && filteredPitches.length === 0 && (
                <div className="flex items-center justify-center h-96">
                  <div className="text-center text-gray-400">
                    <p>No pitches to display</p>
                    <p className="text-sm mt-2">
                      Select a game to get started
                    </p>
                  </div>
                </div>
              )}

              {!loading && !error && filteredPitches.length > 0 && (
                <PitchVisualizer3D
                  pitches={filteredPitches}
                  selectedPitch={selectedPitch}
                  onPitchClick={setSelectedPitch}
                />
              )}
            </div>
          </div>

          {/* Right Sidebar - Pitch Details */}
          <div className="lg:col-span-1">
            <PitchInfo pitch={selectedPitch} />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 mt-12 py-6">
        <div className="container mx-auto px-4 text-center text-gray-400 text-sm">
          <p>Data from MLB Stats API • Built with React, Three.js, and D3</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
