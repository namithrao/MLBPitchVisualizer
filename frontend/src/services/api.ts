import axios from 'axios';
import { Game, Pitch, Player, Team, PitchFilters, PitchStats, ScheduleGame } from '../types/mlb';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Game endpoints
export const gameApi = {
  getGames: async (params?: { date?: string; team_id?: number }) => {
    const response = await api.get<Game[]>('/games/', { params });
    return response.data;
  },

  getSchedule: async (date?: string, save = false) => {
    const response = await api.get<ScheduleGame[]>('/games/schedule', {
      params: { date, save },
    });
    return response.data;
  },

  getGame: async (gamePk: number) => {
    const response = await api.get<Game>(`/games/${gamePk}`);
    return response.data;
  },

  fetchAndSaveGame: async (gamePk: number) => {
    const response = await api.post(`/games/${gamePk}/fetch`);
    return response.data;
  },
};

// Pitch endpoints
export const pitchApi = {
  getPitches: async (filters: PitchFilters) => {
    const response = await api.get<Pitch[]>('/pitches/', { params: filters });
    return response.data;
  },

  getPitchCount: async (gamePk: number) => {
    const response = await api.get<{ gamePk: number; count: number; exists: boolean }>(
      `/pitches/game/${gamePk}/count`
    );
    return response.data;
  },

  fetchPitchesForGame: async (gamePk: number) => {
    const response = await api.post(`/pitches/game/${gamePk}/fetch`);
    return response.data;
  },

  getPitchStats: async (params?: { pitcher_id?: number; pitch_type?: string }) => {
    const response = await api.get<PitchStats>('/pitches/stats', { params });
    return response.data;
  },
};

// Player endpoints
export const playerApi = {
  getPlayers: async (params?: { team_id?: number; position?: string; search?: string }) => {
    const response = await api.get<Player[]>('/players/', { params });
    return response.data;
  },

  getPlayer: async (playerId: number) => {
    const response = await api.get<Player>(`/players/${playerId}`);
    return response.data;
  },

  fetchPlayer: async (playerId: number) => {
    const response = await api.post(`/players/${playerId}/fetch`);
    return response.data;
  },

  getPitchers: async () => {
    const response = await api.get<Player[]>('/players/pitchers');
    return response.data;
  },

  getTeams: async () => {
    const response = await api.get<Team[]>('/players/teams');
    return response.data;
  },
};

export default api;
