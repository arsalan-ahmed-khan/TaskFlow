
import os
from flask import Flask, jsonify
from flask_pymongo import PyMongo
from flask_cors import CORS
from routes.task_routes import register_task_routes
from config import Config

app = Flask(__name__)

app.config.from_object(Config)

# Frontend-backend communication
frontend_origin = os.getenv("FRONTEND_ORIGIN", "*")

CORS(app, resources={
    r"/api/*": {"origins": frontend_origin}
})

# MongoDB connection
mongo = PyMongo(app)

register_task_routes(app, mongo)


@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to TaskFlow API!",
        "status": "Running"
    })


@app.route("/api/health")
def health():
    try:
        mongo.cx.admin.command("ping")

        return jsonify({
            "status": "success",
            "message": "Flask and MongoDB connected successfully!"
        }), 200

    except Exception:
        return jsonify({
            "status": "error",
            "message": "MongoDB connection failed"
        }), 500


if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        debug=False
    )
