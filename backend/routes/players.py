from flask import Blueprint, request, jsonify
from models import Player, Team
from mlb_api import MLBStatsAPI
from extensions import db

bp = Blueprint('players', __name__, url_prefix='/api/players')
mlb_api = MLBStatsAPI()

@bp.route('/', methods=['GET'])
def get_players():
    """
    Get players from database.

    Query params:
        - team_id: Filter by team
        - position: Filter by position
        - search: Search by name
    """
    team_id = request.args.get('team_id', type=int)
    position = request.args.get('position')
    search = request.args.get('search')

    query = Player.query

    if team_id:
        query = query.filter(Player.team_id == team_id)
    if position:
        query = query.filter(Player.position == position)
    if search:
        query = query.filter(Player.full_name.ilike(f'%{search}%'))

    players = query.all()
    return jsonify([player.to_dict() for player in players])

@bp.route('/<int:player_id>', methods=['GET'])
def get_player(player_id):
    """Get specific player."""
    player = Player.query.filter_by(player_id=player_id).first()
    if not player:
        return jsonify({'error': 'Player not found'}), 404
    return jsonify(player.to_dict())

@bp.route('/<int:player_id>/fetch', methods=['POST'])
def fetch_player(player_id):
    """Fetch player info from MLB API and save to database."""
    try:
        player_data = mlb_api.get_player_info(player_id)
        people = player_data.get('people', [])

        if not people:
            return jsonify({'error': 'Player not found in MLB API'}), 404

        person = people[0]

        player = Player.query.filter_by(player_id=player_id).first()
        if not player:
            player = Player(player_id=player_id)

        player.full_name = person.get('fullName')
        player.position = person.get('primaryPosition', {}).get('abbreviation')

        # Get current team if available
        current_team = person.get('currentTeam', {})
        if current_team.get('id'):
            team = Team.query.filter_by(team_id=current_team.get('id')).first()
            if team:
                player.team_id = team.team_id

        db.session.add(player)
        db.session.commit()

        return jsonify(player.to_dict())

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/pitchers', methods=['GET'])
def get_pitchers():
    """Get all pitchers."""
    pitchers = Player.query.filter(Player.position == 'P').all()
    return jsonify([pitcher.to_dict() for pitcher in pitchers])

@bp.route('/teams', methods=['GET'])
def get_teams():
    """Get all teams."""
    teams = Team.query.all()
    return jsonify([team.to_dict() for team in teams])
