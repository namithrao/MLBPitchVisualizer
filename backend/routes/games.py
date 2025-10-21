from flask import Blueprint, request, jsonify
from datetime import datetime
from models import Game, Team
from mlb_api import MLBStatsAPI
from extensions import db

bp = Blueprint('games', __name__, url_prefix='/api/games')
mlb_api = MLBStatsAPI()

@bp.route('/', methods=['GET'])
def get_games():
    """
    Get games from database with optional filters.

    Query params:
        - date: YYYY-MM-DD format
        - team_id: Filter by team
    """
    date_str = request.args.get('date')
    team_id = request.args.get('team_id', type=int)

    query = Game.query

    if date_str:
        date_obj = datetime.strptime(date_str, '%Y-%m-%d').date()
        query = query.filter(Game.game_date == date_obj)

    if team_id:
        query = query.filter(
            (Game.home_team_id == team_id) | (Game.away_team_id == team_id)
        )

    games = query.all()
    return jsonify([game.to_dict() for game in games])

@bp.route('/schedule', methods=['GET'])
def get_schedule():
    """
    Fetch schedule from MLB API and optionally save to database.

    Query params:
        - date: YYYY-MM-DD format
        - save: true/false to save to database
    """
    date_str = request.args.get('date')
    should_save = request.args.get('save', 'false').lower() == 'true'

    try:
        schedule_data = mlb_api.get_schedule(sport_id=1, date=date_str)
        dates = schedule_data.get('dates', [])

        games_list = []
        for date_entry in dates:
            for game in date_entry.get('games', []):
                game_info = {
                    'gamePk': game.get('gamePk'),
                    'gameDate': game.get('gameDate'),
                    'status': game.get('status', {}).get('detailedState'),
                    'teams': {
                        'home': game.get('teams', {}).get('home', {}).get('team'),
                        'away': game.get('teams', {}).get('away', {}).get('team')
                    }
                }
                games_list.append(game_info)

                if should_save:
                    _save_game_to_db(game)

        if should_save:
            db.session.commit()

        return jsonify(games_list)

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bp.route('/<int:game_pk>', methods=['GET'])
def get_game(game_pk):
    """Get specific game from database."""
    game = Game.query.filter_by(game_pk=game_pk).first()
    if not game:
        return jsonify({'error': 'Game not found'}), 404
    return jsonify(game.to_dict())

@bp.route('/<int:game_pk>/fetch', methods=['POST'])
def fetch_and_save_game(game_pk):
    """
    Fetch game data from MLB API and save to database.
    This will also fetch and save pitch data.
    """
    try:
        # Get game feed
        game_feed = mlb_api.get_game_feed(game_pk)
        game_data = game_feed.get('gameData', {})

        # Save teams
        home_team_data, away_team_data = mlb_api.get_teams_from_game(game_pk)
        home_team = _get_or_create_team(home_team_data)
        away_team = _get_or_create_team(away_team_data)

        # Save game
        status = game_data.get('status', {})
        game_datetime = game_data.get('datetime', {})

        game = Game.query.filter_by(game_pk=game_pk).first()
        if not game:
            game = Game(game_pk=game_pk)

        game.game_date = datetime.strptime(
            game_datetime.get('dateTime', '').split('T')[0],
            '%Y-%m-%d'
        ).date() if game_datetime.get('dateTime') else None
        game.home_team_id = home_team.team_id
        game.away_team_id = away_team.team_id
        game.status = status.get('detailedState')
        game.abstract_game_code = status.get('abstractGameCode')

        db.session.add(game)
        db.session.commit()

        return jsonify({
            'message': 'Game data fetched and saved',
            'game': game.to_dict()
        })

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

def _save_game_to_db(game_data):
    """Helper function to save game to database."""
    game_pk = game_data.get('gamePk')
    game = Game.query.filter_by(game_pk=game_pk).first()

    if not game:
        game = Game(game_pk=game_pk)

    game_date_str = game_data.get('gameDate', '').split('T')[0]
    game.game_date = datetime.strptime(game_date_str, '%Y-%m-%d').date()

    teams = game_data.get('teams', {})
    home_team_data = teams.get('home', {}).get('team', {})
    away_team_data = teams.get('away', {}).get('team', {})

    home_team = _get_or_create_team({
        'teamId': home_team_data.get('id'),
        'name': home_team_data.get('name')
    })
    away_team = _get_or_create_team({
        'teamId': away_team_data.get('id'),
        'name': away_team_data.get('name')
    })

    game.home_team_id = home_team.team_id
    game.away_team_id = away_team.team_id
    game.status = game_data.get('status', {}).get('detailedState')

    db.session.add(game)

def _get_or_create_team(team_data):
    """Helper function to get or create team."""
    team_id = team_data.get('teamId')
    team = Team.query.filter_by(team_id=team_id).first()

    if not team:
        team = Team(
            team_id=team_id,
            name=team_data.get('name'),
            abbreviation=team_data.get('abbreviation')
        )
        db.session.add(team)

    return team
