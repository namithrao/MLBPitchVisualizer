import { useState, useEffect } from 'react';
import { gameApi, playerApi } from '../services/api';
import { Team, Player, ScheduleGame } from '../types/mlb';

interface GameSelectorProps {
  onGameSelect: (gamePk: number) => void;
  onPlayerSelect: (playerId: number, type: 'pitcher' | 'batter') => void;
  onTeamSelect: (teamId: number) => void;
  teams?: Team[]; // Optional prop to receive cached teams
}

export default function GameSelector({
  onGameSelect,
  onPlayerSelect,
  onTeamSelect,
  teams: cachedTeams,
}: GameSelectorProps) {
  const [date, setDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [games, setGames] = useState<ScheduleGame[]>([]);
  const [teams, setTeams] = useState<Team[]>(cachedTeams || []);
  const [pitchers, setPitchers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedGame, setSelectedGame] = useState<number | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<number | null>(null);

  // Only load teams if not provided via props
  useEffect(() => {
    if (!cachedTeams || cachedTeams.length === 0) {
      loadTeams();
    }
  }, [cachedTeams]);

  useEffect(() => {
    if (date) {
      loadSchedule();
    }
  }, [date]);

  useEffect(() => {
    if (selectedTeam) {
      loadPitchers();
    }
  }, [selectedTeam]);

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const data = await gameApi.getSchedule(date);
      setGames(data);
    } catch (error) {
      console.error('Failed to load schedule:', error);
    }
    setLoading(false);
  };

  const loadTeams = async () => {
    try {
      const data = await playerApi.getTeams();
      setTeams(data);
    } catch (error) {
      console.error('Failed to load teams:', error);
    }
  };

  const loadPitchers = async () => {
    try {
      const data = await playerApi.getPlayers({
        team_id: selectedTeam || undefined,
        position: 'P',
      });
      setPitchers(data);
    } catch (error) {
      console.error('Failed to load pitchers:', error);
    }
  };

  const handleGameSelect = (gamePk: number) => {
    setSelectedGame(gamePk);
    onGameSelect(gamePk);
  };

  const handleTeamSelect = (teamId: number) => {
    setSelectedTeam(teamId);
    onTeamSelect(teamId);
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 shadow-lg space-y-6">
      <h2 className="text-xl font-bold text-white">Selection</h2>

      {/* Date Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Date
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Game Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Game
        </label>
        {loading ? (
          <div className="text-gray-400 text-sm">Loading games...</div>
        ) : (
          <select
            value={selectedGame || ''}
            onChange={(e) => handleGameSelect(parseInt(e.target.value))}
            className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
          >
            <option value="">Select a game</option>
            {games.map((game) => (
              <option key={game.gamePk} value={game.gamePk}>
                {game.teams.away.name} @ {game.teams.home.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Team Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Team
        </label>
        <select
          value={selectedTeam || ''}
          onChange={(e) => handleTeamSelect(parseInt(e.target.value))}
          className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
        >
          <option value="">All teams</option>
          {teams.map((team) => (
            <option key={team.teamId} value={team.teamId}>
              {team.name}
            </option>
          ))}
        </select>
      </div>

      {/* Pitcher Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Pitcher
        </label>
        <select
          onChange={(e) => onPlayerSelect(parseInt(e.target.value), 'pitcher')}
          className="w-full px-3 py-2 bg-gray-700 text-white rounded border border-gray-600 focus:outline-none focus:border-blue-500"
          disabled={!selectedTeam}
        >
          <option value="">All pitchers</option>
          {pitchers.map((pitcher) => (
            <option key={pitcher.playerId} value={pitcher.playerId}>
              {pitcher.fullName}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
