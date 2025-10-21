from flask import Flask
from flask_cors import CORS
from config import Config
from extensions import db

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

# Initialize extensions
db.init_app(app)

# Import routes
from routes import games, pitches, players

# Register blueprints
app.register_blueprint(games.bp)
app.register_blueprint(pitches.bp)
app.register_blueprint(players.bp)

@app.route('/api/health')
def health():
    return {'status': 'healthy'}

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, host='0.0.0.0', port=5173)
