import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    DEBUG = True
    TESTING = False

class TestingConfig(Config):
    TESTING = True
