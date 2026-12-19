"""
User Profile Card Generator - Flask Backend
-----------------------------------------
Serves the web interface and provides a POST /profile API endpoint
that validates user input on the server and returns JSON.
"""

from urllib.parse import urlparse
from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

# Maximum allowed length for the user's bio
MAX_BIO_LENGTH = 200


@app.route("/", methods=["GET"])
def index():
    """Render the main profile card generator page."""
    return render_template("index.html")


@app.route("/profile", methods=["POST"])
def create_profile():
    """
    Validate submitted profile data and return it as JSON.

    Expected JSON payload:
        {
            "name": "Pranitha",
            "bio": "Computer Science Enthusiast",
            "image_url": "https://example.com/profile.jpg"
        }

    Returns:
        200 OK with validated profile JSON when all checks pass.
        400 Bad Request with a clear error message when validation fails.
    """
    data = request.get_json(silent=True)

    # Ensure the request body is a valid JSON object
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request. Please send valid JSON data."}), 400

    # Extract fields safely (must be strings)
    raw_name = data.get("name", "")
    raw_bio = data.get("bio", "")
    raw_image_url = data.get("image_url", "")

    if not isinstance(raw_name, str):
        return jsonify({"error": "Please enter your full name.", "field": "name"}), 400
    if not isinstance(raw_bio, str):
        return jsonify({"error": "Bio is required.", "field": "bio"}), 400
    if not isinstance(raw_image_url, str):
        return jsonify(
            {"error": "Please provide a valid HTTPS image URL.", "field": "image_url"}
        ), 400

    # Trim leading/trailing whitespace without altering HTML characters
    # so the frontend can safely display literal text such as "<b>hi</b>"
    name = raw_name.strip()
    bio = raw_bio.strip()
    image_url = raw_image_url.strip()

    # 1. Validate full name
    if not name:
        return jsonify({"error": "Please enter your full name.", "field": "name"}), 400

    # 2. Validate bio presence and maximum length
    if not bio:
        return jsonify({"error": "Bio is required.", "field": "bio"}), 400

    if len(bio) > MAX_BIO_LENGTH:
        return jsonify(
            {
                "error": f"Bio cannot exceed {MAX_BIO_LENGTH} characters.",
                "field": "bio",
            }
        ), 400

    # 3. Validate HTTPS image URL
    if not image_url or not image_url.startswith("https://"):
        return jsonify(
            {"error": "Please provide a valid HTTPS image URL.", "field": "image_url"}
        ), 400

    # Ensure the URL contains a valid host and no whitespace
    parsed_url = urlparse(image_url)
    if parsed_url.scheme != "https" or not parsed_url.netloc or any(ch.isspace() for ch in image_url):
        return jsonify(
            {"error": "Please provide a valid HTTPS image URL.", "field": "image_url"}
        ), 400

    # Return validated profile information with HTTP 200
    return jsonify(
        {
            "label": "PROFILE CREATED",
            "message": "Profile created successfully!",
            "name": name,
            "bio": bio,
            "image_url": image_url,
        }
    ), 200


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
