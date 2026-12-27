"""Flask server for CampusMate, an unofficial MMU student helper."""
import os
from flask import Flask, jsonify, request, send_from_directory
import assistant

app = Flask(__name__, static_folder="static", static_url_path="/static")
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024


@app.after_request
def headers(response):
    response.headers["Content-Security-Policy"] = "default-src 'self'; style-src 'self' 'unsafe-inline'"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@app.get("/")
def index():
    return send_from_directory("static", "index.html")


@app.get("/api/home")
def home():
    kb = assistant.KB
    return jsonify(calendar=kb["calendar"], calendar_source=kb["calendar_source"], checked=kb["checked"], topics=assistant.topics())


@app.post("/api/ask")
def ask():
    data = request.get_json(silent=True)
    question = data.get("question") if isinstance(data, dict) else None
    if not isinstance(question, str) or not question.strip():
        return jsonify(error="Type a question first."), 400
    return jsonify(assistant.ask(question.strip()[:500], data.get("topic")))


if __name__ == "__main__":
    app.run(port=int(os.environ.get("PORT", 5050)))
