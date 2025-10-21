from datetime import datetime
from extensions import db

class Team(db.Model):
    __tablename__ = 'teams'

    id = db.Column(db.Integer, primary_key=True)
    team_id = db.Column(db.Integer, unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    abbreviation = db.Column(db.String(10))

    def to_dict(self):
        return {
            'id': self.id,
            'teamId': self.team_id,
            'name': self.name,
            'abbreviation': self.abbreviation
        }

class Player(db.Model):
    __tablename__ = 'players'

    id = db.Column(db.Integer, primary_key=True)
    player_id = db.Column(db.Integer, unique=True, nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    team_id = db.Column(db.Integer, db.ForeignKey('teams.team_id'))
    position = db.Column(db.String(20))

    team = db.relationship('Team', backref='players')

    def to_dict(self):
        return {
            'id': self.id,
            'playerId': self.player_id,
            'fullName': self.full_name,
            'teamId': self.team_id,
            'position': self.position
        }

class Game(db.Model):
    __tablename__ = 'games'

    id = db.Column(db.Integer, primary_key=True)
    game_pk = db.Column(db.Integer, unique=True, nullable=False)
    game_date = db.Column(db.Date, nullable=False)
    home_team_id = db.Column(db.Integer, db.ForeignKey('teams.team_id'))
    away_team_id = db.Column(db.Integer, db.ForeignKey('teams.team_id'))
    status = db.Column(db.String(20))
    abstract_game_code = db.Column(db.String(10))

    home_team = db.relationship('Team', foreign_keys=[home_team_id])
    away_team = db.relationship('Team', foreign_keys=[away_team_id])

    def to_dict(self):
        return {
            'id': self.id,
            'gamePk': self.game_pk,
            'gameDate': self.game_date.isoformat() if self.game_date else None,
            'homeTeam': self.home_team.to_dict() if self.home_team else None,
            'awayTeam': self.away_team.to_dict() if self.away_team else None,
            'status': self.status,
            'abstractGameCode': self.abstract_game_code
        }

class Pitch(db.Model):
    __tablename__ = 'pitches'

    id = db.Column(db.Integer, primary_key=True)
    game_pk = db.Column(db.Integer, db.ForeignKey('games.game_pk'), nullable=False)
    play_id = db.Column(db.String(50))
    pitcher_id = db.Column(db.Integer, db.ForeignKey('players.player_id'))
    batter_id = db.Column(db.Integer, db.ForeignKey('players.player_id'))

    # Pitch details
    pitch_type = db.Column(db.String(10))
    pitch_number = db.Column(db.Integer)
    inning = db.Column(db.Integer)

    # Coordinates
    px = db.Column(db.Float)  # Horizontal position
    pz = db.Column(db.Float)  # Vertical position
    pfx_x = db.Column(db.Float)  # Horizontal movement
    pfx_z = db.Column(db.Float)  # Vertical movement

    # Velocity
    start_speed = db.Column(db.Float)
    end_speed = db.Column(db.Float)

    # Spin
    spin_rate = db.Column(db.Float)
    spin_direction = db.Column(db.Float)

    # Break
    break_angle = db.Column(db.Float)
    break_length = db.Column(db.Float)

    # Acceleration
    ay = db.Column(db.Float)
    az = db.Column(db.Float)
    ax = db.Column(db.Float)

    # Hit data (if applicable)
    launch_speed = db.Column(db.Float)  # Exit velocity
    launch_angle = db.Column(db.Float)

    # Result
    description = db.Column(db.String(200))
    result_type = db.Column(db.String(50))
    event_type = db.Column(db.String(50))

    # Count
    balls = db.Column(db.Integer)
    strikes = db.Column(db.Integer)

    # Relationships
    game = db.relationship('Game', backref='pitches')
    pitcher = db.relationship('Player', foreign_keys=[pitcher_id])
    batter = db.relationship('Player', foreign_keys=[batter_id])

    def to_dict(self):
        return {
            'id': self.id,
            'gamePk': self.game_pk,
            'playId': self.play_id,
            'pitcher': self.pitcher.to_dict() if self.pitcher else None,
            'batter': self.batter.to_dict() if self.batter else None,
            'pitchType': self.pitch_type,
            'pitchNumber': self.pitch_number,
            'inning': self.inning,
            'coordinates': {
                'pX': self.px,
                'pZ': self.pz,
                'pfxX': self.pfx_x,
                'pfxZ': self.pfx_z
            },
            'velocity': {
                'startSpeed': self.start_speed,
                'endSpeed': self.end_speed
            },
            'spin': {
                'rate': self.spin_rate,
                'direction': self.spin_direction
            },
            'break': {
                'angle': self.break_angle,
                'length': self.break_length
            },
            'acceleration': {
                'aY': self.ay,
                'aZ': self.az,
                'aX': self.ax
            },
            'hitData': {
                'launchSpeed': self.launch_speed,
                'launchAngle': self.launch_angle
            },
            'result': {
                'description': self.description,
                'type': self.result_type,
                'eventType': self.event_type
            },
            'count': {
                'balls': self.balls,
                'strikes': self.strikes
            }
        }
