import os


class Config:
    DEBUG = os.environ.get('FLASK_DEBUG', '0') == '1'
    TESTING = False


class TestingConfig(Config):
    TESTING = True
