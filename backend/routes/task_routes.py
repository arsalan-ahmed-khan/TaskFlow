
from flask import jsonify, request
from bson import ObjectId
from datetime import datetime, timezone


def register_task_routes(app, mongo):

    # CREATE TASK
    @app.route("/api/tasks", methods=["POST"])
    def create_task():

        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({"error": "Invalid JSON data"}), 400

        title = data.get("title", "").strip()

        if not title:
            return jsonify({"error": "Task title is required"}), 400

        priority = data.get("priority", "Medium")
        status = data.get("status", "Pending")

        if priority not in ["Low", "Medium", "High"]:
            return jsonify({"error": "Invalid priority"}), 400

        if status not in ["Pending", "In Progress", "Completed"]:
            return jsonify({"error": "Invalid status"}), 400

        task = {
            "title": title,
            "description": data.get("description", ""),
            "priority": priority,
            "status": status,
            "due_date": data.get("due_date", ""),
            "created_at": datetime.now(timezone.utc).isoformat()
        }

        result = mongo.db.tasks.insert_one(task)

        return jsonify({
            "message": "Task created successfully",
            "task_id": str(result.inserted_id)
        }), 201

    # GET ALL TASKS
    @app.route("/api/tasks", methods=["GET"])
    def get_tasks():

        tasks = list(mongo.db.tasks.find())

        for task in tasks:
            task["_id"] = str(task["_id"])

        return jsonify(tasks), 200

    # GET SINGLE TASK
    @app.route("/api/tasks/<task_id>", methods=["GET"])
    def get_task(task_id):

        if not ObjectId.is_valid(task_id):
            return jsonify({"error": "Invalid task ID"}), 400

        task = mongo.db.tasks.find_one({
            "_id": ObjectId(task_id)
        })

        if not task:
            return jsonify({"error": "Task not found"}), 404

        task["_id"] = str(task["_id"])

        return jsonify(task), 200

    # UPDATE TASK
    @app.route("/api/tasks/<task_id>", methods=["PUT"])
    def update_task(task_id):

        if not ObjectId.is_valid(task_id):
            return jsonify({"error": "Invalid task ID"}), 400

        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({"error": "Invalid JSON data"}), 400

        allowed_fields = [
            "title", "description", "priority", "status", "due_date"
        ]

        updates = {
            key: data[key]
            for key in allowed_fields
            if key in data
        }

        if not updates:
            return jsonify({"error": "No valid fields provided"}), 400

        if "title" in updates:
            if not isinstance(updates["title"], str) or not updates["title"].strip():
                return jsonify({"error": "Task title cannot be empty"}), 400
            updates["title"] = updates["title"].strip()

        if "priority" in updates:
            if updates["priority"] not in ["Low", "Medium", "High"]:
                return jsonify({"error": "Invalid priority"}), 400

        if "status" in updates:
            if updates["status"] not in ["Pending", "In Progress", "Completed"]:
                return jsonify({"error": "Invalid status"}), 400

        updates["updated_at"] = datetime.now(timezone.utc).isoformat()

        result = mongo.db.tasks.update_one(
            {"_id": ObjectId(task_id)},
            {"$set": updates}
        )

        if result.matched_count == 0:
            return jsonify({"error": "Task not found"}), 404

        return jsonify({"message": "Task updated successfully"}), 200

    # UPDATE TASK STATUS
    @app.route("/api/tasks/<task_id>/status", methods=["PATCH"])
    def update_task_status(task_id):

        if not ObjectId.is_valid(task_id):
            return jsonify({"error": "Invalid task ID"}), 400

        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({"error": "Invalid JSON data"}), 400

        status = data.get("status")

        if status not in ["Pending", "In Progress", "Completed"]:
            return jsonify({"error": "Invalid status"}), 400

        result = mongo.db.tasks.update_one(
            {"_id": ObjectId(task_id)},
            {
                "$set": {
                    "status": status,
                    "updated_at": datetime.now(timezone.utc).isoformat()
                }
            }
        )

        if result.matched_count == 0:
            return jsonify({"error": "Task not found"}), 404

        return jsonify({"message": "Task status updated successfully"}), 200

    # DELETE TASK
    @app.route("/api/tasks/<task_id>", methods=["DELETE"])
    def delete_task(task_id):

        if not ObjectId.is_valid(task_id):
            return jsonify({"error": "Invalid task ID"}), 400

        result = mongo.db.tasks.delete_one({
            "_id": ObjectId(task_id)
        })

        if result.deleted_count == 0:
            return jsonify({"error": "Task not found"}), 404

        return jsonify({"message": "Task deleted successfully"}), 200
