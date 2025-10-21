"""
Database indexing script to improve query performance.
Run this once to add indexes to the database.
"""
from app import app
from extensions import db
from sqlalchemy import text

def add_indexes():
    with app.app_context():
        # Add index on game_pk for fast pitch lookups by game
        db.session.execute(
            text('CREATE INDEX IF NOT EXISTS idx_pitches_game_pk ON pitches (game_pk);')
        )

        # Add index on pitcher_id for fast pitcher queries
        db.session.execute(
            text('CREATE INDEX IF NOT EXISTS idx_pitches_pitcher_id ON pitches (pitcher_id);')
        )

        # Add index on pitch_type for fast filtering
        db.session.execute(
            text('CREATE INDEX IF NOT EXISTS idx_pitches_pitch_type ON pitches (pitch_type);')
        )

        # Add composite index for common query patterns
        db.session.execute(
            text('CREATE INDEX IF NOT EXISTS idx_pitches_game_inning ON pitches (game_pk, inning);')
        )

        db.session.commit()
        print("✅ Database indexes created successfully!")
        print("   - idx_pitches_game_pk")
        print("   - idx_pitches_pitcher_id")
        print("   - idx_pitches_pitch_type")
        print("   - idx_pitches_game_inning")

if __name__ == '__main__':
    print("Adding database indexes for better performance...")
    add_indexes()
