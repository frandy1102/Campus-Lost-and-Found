"""
FindBack — Campus Lost & Found Intelligence System
Academic MongoDB CA-2 Project
"""

__version__ = "1.0.0"
__author__ = "Student Developer"

from flask import Flask
from app.api import api

def create_app():
    app = Flask(__name__)
    app.register_blueprint(api)
    return app