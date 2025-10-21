from flask import Blueprint, request, jsonify
from models import Pitch, Player, Game
from mlb_api import MLBStatsAPI
from extensions import db

bp = Blueprint('pitches', __name__, url_prefix='/api/pitches')
mlb_api = MLBStatsAPI()

@bp.route('/game/<int:game_pk>/count', methods=['GET'])
def get_pitch_count(game_pk):
    """
    Get count of pitches for a game (fast check if data exists).

    Returns:
        { "gamePk": 123, "count": 324, "exists": true/false }
    """
    count = Pitch.query.filter_by(game_pk=game_pk).count()
    return jsonify({
        'gamePk': game_pk,
        'count': count,
        'exists': count > 0
    })

@bp.route('/', methods=['GET'])
def get_pitches():
    """
    Get pitches with filters.

    Query params:
        - game_pk: Filter by game
        - pitcher_id: Filter by pitcher
        - batter_id: Filter by batter
        - pitch_type: Filter by pitch type (FF, SL, CU, etc.)
        - min_speed: Minimum velocity
        - max_speed: Maximum velocity
        - inning: Filter by inning
        - limit: Limit results (default 1000)
    """
    game_pk = request.args.get('game_pk', type=int)
    pitcher_id = request.args.get('pitcher_id', type=int)
    batter_id = request.args.get('batter_id', type=int)
    pitch_type = request.args.get('pitch_type')
    min_speed = request.args.get('min_speed', type=float)
    max_speed = request.args.get('max_speed', type=float)
    inning = request.args.get('inning', type=int)
    limit = request.args.get('limit', type=int, default=1000)

    query = Pitch.query

    if game_pk:
        query = query.filter(Pitch.game_pk == game_pk)
    if pitcher_id:
        query = query.filter(Pitch.pitcher_id == pitcher_id)
    if batter_id:
        query = query.filter(Pitch.batter_id == batter_id)
    if pitch_type:
        query = query.filter(Pitch.pitch_type == pitch_type)
    if min_speed:
        query = query.filter(Pitch.start_speed >= min_speed)
    if max_speed:
        query = query.filter(Pitch.start_speed <= max_speed)
    if inning:
        query = query.filter(Pitch.inning == inning)

    pitches = query.limit(limit).all()
    return jsonify([pitch.to_dict() for pitch in pitches])

@bp.route('/game/<int:game_pk>/fetch', methods=['POST'])
def fetch_pitches_for_game(game_pk):
    """
    Fetch all pitches for a game from MLB API and save to database.
    """
    try:
        # Check if game exists
        game = Game.query.filter_by(game_pk=game_pk).first()
        if not game:
            return jsonify({'error': 'Game not found. Fetch game first.'}), 404

        # Extract pitches from game
        pitches_data = mlb_api.extract_pitches_from_game(game_pk)

        # Delete existing pitches for this game
        Pitch.query.filter_by(game_pk=game_pk).delete()

        # Save pitches
        saved_count = 0
        for pitch_data in pitches_data:
            # Get or create players
            pitcher = _get_or_create_player(pitch_data.get('pitcherId'))
            batter = _get_or_create_player(pitch_data.get('batterId'))

            pitch = Pitch(
                game_pk=pitch_data.get('gamePk'),
                play_id=pitch_data.get('playId'),
                pitcher_id=pitcher.player_id if pitcher else None,
                batter_id=batter.player_id if batter else None,
                pitch_type=pitch_data.get('pitchType'),
                pitch_number=pitch_data.get('pitchNumber'),
                inning=pitch_data.get('inning'),
                px=pitch_data.get('pX'),
                pz=pitch_data.get('pZ'),
                pfx_x=pitch_data.get('pfxX'),
                pfx_z=pitch_data.get('pfxZ'),
                start_speed=pitch_data.get('startSpeed'),
                end_speed=pitch_data.get('endSpeed'),
                spin_rate=pitch_data.get('spinRate'),
                spin_direction=pitch_data.get('spinDirection'),
                break_angle=pitch_data.get('breakAngle'),
                break_length=pitch_data.get('breakLength'),
                ay=pitch_data.get('aY'),
                az=pitch_data.get('aZ'),
                ax=pitch_data.get('aX'),
                launch_speed=pitch_data.get('launchSpeed'),
                launch_angle=pitch_data.get('launchAngle'),
                description=pitch_data.get('description'),
                result_type=pitch_data.get('resultType'),
                event_type=pitch_data.get('eventType'),
                balls=pitch_data.get('balls'),
                strikes=pitch_data.get('strikes')
            )

            db.session.add(pitch)
            saved_count += 1

        db.session.commit()

        return jsonify({
            'message': f'Fetched and saved {saved_count} pitches',
            'count': saved_count
        })

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@bp.route('/stats', methods=['GET'])
def get_pitch_stats():
    """
    Get aggregated pitch statistics.

    Query params:
        - pitcher_id: Filter by pitcher
        - pitch_type: Filter by pitch type
    """
    pitcher_id = request.args.get('pitcher_id', type=int)
    pitch_type = request.args.get('pitch_type')

    query = Pitch.query

    if pitcher_id:
        query = query.filter(Pitch.pitcher_id == pitcher_id)
    if pitch_type:
        query = query.filter(Pitch.pitch_type == pitch_type)

    pitches = query.all()

    if not pitches:
        return jsonify({})

    # Calculate statistics
    velocities = [p.start_speed for p in pitches if p.start_speed]
    spin_rates = [p.spin_rate for p in pitches if p.spin_rate]

    stats = {
        'totalPitches': len(pitches),
        'velocity': {
            'avg': sum(velocities) / len(velocities) if velocities else 0,
            'max': max(velocities) if velocities else 0,
            'min': min(velocities) if velocities else 0
        },
        'spin': {
            'avg': sum(spin_rates) / len(spin_rates) if spin_rates else 0,
            'max': max(spin_rates) if spin_rates else 0,
            'min': min(spin_rates) if spin_rates else 0
        },
        'pitchTypes': {}
    }

    # Count by pitch type
    for pitch in pitches:
        if pitch.pitch_type:
            stats['pitchTypes'][pitch.pitch_type] = stats['pitchTypes'].get(pitch.pitch_type, 0) + 1

    return jsonify(stats)

def _get_or_create_player(player_id):
    """Helper function to get or create player."""
    if not player_id:
        return None

    player = Player.query.filter_by(player_id=player_id).first()

    if not player:
        try:
            player_data = mlb_api.get_player_info(player_id)
            people = player_data.get('people', [])
            if people:
                person = people[0]
                player = Player(
                    player_id=player_id,
                    full_name=person.get('fullName', 'Unknown'),
                    position=person.get('primaryPosition', {}).get('abbreviation')
                )
                db.session.add(player)
        except:
            # If API call fails, create minimal player record
            player = Player(
                player_id=player_id,
                full_name='Unknown'
            )
            db.session.add(player)

    return player
