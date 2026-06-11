from flask import Flask, request, jsonify
from flask_cors import CORS
from cryptography.fernet import Fernet

app = Flask(__name__)
CORS(app)

# =========================
# ENCRYPTION
# =========================

key = Fernet.generate_key()
cipher = Fernet(key)

messages = []
connected_users = []

# =========================
# REGISTER USER
# =========================

@app.route('/register', methods=['POST'])
def register_user():

    data = request.json

    username = data.get('username')
    ip = request.remote_addr

    user_exists = False

    for user in connected_users:

        if user['ip'] == ip:
            user['username'] = username
            user_exists = True

    if not user_exists:

        connected_users.append({
            'username': username,
            'ip': ip
        })

    return jsonify({
        'status': 'registered'
    })

# =========================
# GET USERS
# =========================

@app.route('/users', methods=['GET'])
def get_users():

    return jsonify(connected_users)

# =========================
# SEND MESSAGE
# =========================

@app.route('/send', methods=['POST'])
def send_message():

    data = request.json

    sender = data.get('sender')
    text = data.get('text')

    encrypted = cipher.encrypt(
        text.encode()
    )

    messages.append({
        'sender': sender,
        'encrypted': encrypted.decode()
    })

    return jsonify({
        'status': 'Message Sent'
    })

# =========================
# GET MESSAGES
# =========================

@app.route('/messages', methods=['GET'])
def get_messages():

    decrypted_messages = []

    for msg in messages:

        decrypted_text = cipher.decrypt(
            msg['encrypted'].encode()
        ).decode()

        decrypted_messages.append({
            'sender': msg['sender'],
            'text': decrypted_text
        })

    return jsonify(decrypted_messages)

# =========================
# START SERVER
# =========================

if __name__ == '__main__':

    app.run(
        host='0.0.0.0',
        debug=False,
        port=5000
    )