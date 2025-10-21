import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    SQLALCHEMY_DATABASE_URI = os.getenv(
        'DATABASE_URL',
        'postgresql://localhost/mlb_visualizer'
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    MLB_API_BASE_URL = os.getenv('MLB_API_BASE_URL', 'http://statsapi.mlb.com/api')
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key')
