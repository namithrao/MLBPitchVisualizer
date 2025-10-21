import requests
from datetime import datetime
from typing import List, Dict, Optional
from config import Config

class MLBStatsAPI:
    def __init__(self):
        self.base_url = Config.MLB_API_BASE_URL

    def get_schedule(self, sport_id: int = 1, date: Optional[str] = None) -> Dict:
        """
        Get schedule for a specific date.

        Args:
            sport_id: Sport ID (1 for MLB)
            date: Date in format YYYY-MM-DD

        Returns:
            Schedule data
        """
        params = {'sportId': sport_id}
        if date:
            params['date'] = date

        url = f"{self.base_url}/v1/schedule"
        response = requests.get(url, params=params)
        response.raise_for_status()
        return response.json()

    def get_game_feed(self, game_pk: int) -> Dict:
        """
        Get live game feed (GUMBO) for a specific game.

        Args:
            game_pk: Game primary key

        Returns:
            Game feed data
        """
        url = f"{self.base_url}/v1.1/game/{game_pk}/feed/live"
        response = requests.get(url)
        response.raise_for_status()
        return response.json()

    def get_boxscore(self, game_pk: int) -> Dict:
        """Get boxscore for a specific game."""
        url = f"{self.base_url}/v1/game/{game_pk}/boxscore"
        response = requests.get(url)
        response.raise_for_status()
        return response.json()

    def get_player_info(self, player_id: int) -> Dict:
        """Get player information."""
        url = f"{self.base_url}/v1/people/{player_id}"
        response = requests.get(url)
        response.raise_for_status()
        return response.json()

    def extract_pitches_from_game(self, game_pk: int) -> List[Dict]:
        """
        Extract all pitch data from a game.

        Args:
            game_pk: Game primary key

        Returns:
            List of pitch dictionaries with coordinates, velocity, spin, etc.
        """
        game_feed = self.get_game_feed(game_pk)
        pitches = []

        if 'liveData' not in game_feed or 'plays' not in game_feed['liveData']:
            return pitches

        all_plays = game_feed['liveData']['plays'].get('allPlays', [])

        for play in all_plays:
            play_events = play.get('playEvents', [])
            matchup = play.get('matchup', {})
            about = play.get('about', {})

            pitcher_id = matchup.get('pitcher', {}).get('id')
            batter_id = matchup.get('batter', {}).get('id')
            inning = about.get('inning')

            for event in play_events:
                if event.get('isPitch'):
                    pitch_data = event.get('pitchData', {})
                    hit_data = event.get('hitData', {})
                    details = event.get('details', {})
                    count = event.get('count', {})

                    coordinates = pitch_data.get('coordinates', {})
                    breaks = pitch_data.get('breaks', {})

                    pitch = {
                        'gamePk': game_pk,
                        'playId': play.get('playId'),
                        'pitcherId': pitcher_id,
                        'batterId': batter_id,
                        'pitchType': details.get('type', {}).get('code'),
                        'pitchNumber': len(pitches) + 1,
                        'inning': inning,
                        # Coordinates
                        'pX': coordinates.get('pX'),
                        'pZ': coordinates.get('pZ'),
                        'pfxX': coordinates.get('pfxX'),
                        'pfxZ': coordinates.get('pfxZ'),
                        # Velocity
                        'startSpeed': pitch_data.get('startSpeed'),
                        'endSpeed': pitch_data.get('endSpeed'),
                        # Spin
                        'spinRate': breaks.get('spinRate'),
                        'spinDirection': breaks.get('spinDirection'),
                        # Break
                        'breakAngle': breaks.get('breakAngle'),
                        'breakLength': breaks.get('breakLength'),
                        # Acceleration
                        'aY': coordinates.get('aY'),
                        'aZ': coordinates.get('aZ'),
                        'aX': coordinates.get('aX'),
                        # Hit data
                        'launchSpeed': hit_data.get('launchSpeed'),
                        'launchAngle': hit_data.get('launchAngle'),
                        # Result
                        'description': details.get('description'),
                        'resultType': event.get('type'),
                        'eventType': details.get('event'),
                        # Count
                        'balls': count.get('balls'),
                        'strikes': count.get('strikes')
                    }

                    pitches.append(pitch)

        return pitches

    def get_teams_from_game(self, game_pk: int) -> tuple:
        """
        Extract team information from a game.

        Returns:
            Tuple of (home_team_data, away_team_data)
        """
        game_feed = self.get_game_feed(game_pk)
        game_data = game_feed.get('gameData', {})
        teams = game_data.get('teams', {})

        home_team = teams.get('home', {})
        away_team = teams.get('away', {})

        return (
            {
                'teamId': home_team.get('id'),
                'name': home_team.get('name'),
                'abbreviation': home_team.get('abbreviation')
            },
            {
                'teamId': away_team.get('id'),
                'name': away_team.get('name'),
                'abbreviation': away_team.get('abbreviation')
            }
        )

    def get_game_status(self, game_pk: int) -> Dict:
        """Get game status information."""
        game_feed = self.get_game_feed(game_pk)
        game_data = game_feed.get('gameData', {})
        status = game_data.get('status', {})

        return {
            'statusCode': status.get('statusCode'),
            'abstractGameCode': status.get('abstractGameCode'),
            'detailedState': status.get('detailedState')
        }
