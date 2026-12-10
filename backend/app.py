
from flask import Flask, jsonify
from flask_pymongo import PyMongo
from flask_cors import CORS
from routes.task_routes import register_task_routes

from config import Config

# Create Flask application
app = Flask(__name__)

# Load configuration
app.config.from_object(Config)

# Enable frontend-backend communication
CORS(app)

# Connect MongoDB
mongo = PyMongo(app)
register_task_routes(app, mongo)


# Home route
@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to TaskFlow API!",
        "status": "Running"
    })


# Database connection test
@app.route("/api/health")
def health():

    try:
        mongo.cx.admin.command("ping")

        return jsonify({
            "status": "success",
            "message": "Flask and MongoDB connected successfully!"
        }), 200

    except Exception as e:
        return jsonify({
            "status": "error",
            "message": "MongoDB connection failed",
            "error": str(e)
        }), 500


# Run application
if __name__ == "__main__":
    app.run(debug=True, port=8000)
