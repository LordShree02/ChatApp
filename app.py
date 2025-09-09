from flask import Flask, render_template, request
from flask_socketio import SocketIO, emit
import random

app = Flask(__name__)
app.config["SECRET_KEY"] = "secret!"
socketio = SocketIO(app)

users = {}          # session ID → username
user_colors = {}    # session ID → color
chat_history = []   # store chat & system messages

@app.route("/")
def index():
    return render_template("chat.html")

# --- user joins ---
@socketio.on("join")
def handle_join(username):
    users[request.sid] = username
    # assign a random color
    if request.sid not in user_colors:
        color = "#{:06x}".format(random.randint(0, 0xFFFFFF))
        user_colors[request.sid] = color
    # send previous chat history
    for msg in chat_history:
        if msg["type"] == "chat":
            emit("chat_message", msg["data"])
        else:
            emit("system_message", msg["data"])
    # announce join
    text = f"🔵 {username} joined the chat"
    chat_history.append({"type":"system", "data":text})
    emit("system_message", text, broadcast=True)

# --- user leaves ---
@socketio.on("disconnect")
def handle_disconnect():
    username = users.pop(request.sid, "A user")
    user_colors.pop(request.sid, None)
    text = f"🔴 {username} left the chat"
    chat_history.append({"type":"system", "data":text})
    emit("system_message", text, broadcast=True)

# --- user sends chat message ---
@socketio.on("chat_message")
def handle_chat(data):
    color = user_colors.get(request.sid, "#00b0f4")
    message = {"user": data["user"], "text": data["text"], "color": color}
    chat_history.append({"type":"chat", "data": message})
    emit("chat_message", message, broadcast=True)

# --- typing indicators ---
@socketio.on("typing")
def handle_typing(username):
    emit("user_typing", username, broadcast=True, include_self=False)

@socketio.on("stop_typing")
def handle_stop_typing(username):
    emit("user_stop_typing", username, broadcast=True, include_self=False)

if __name__ == "__main__":
    socketio.run(app, host="0.0.0.0", port=5000, debug=True)

