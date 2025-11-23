from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import time

app = Flask(__name__)
CORS(app)  # Allows your React app to talk to this Python script

# --- CONFIGURATION ---
CLIENT_ID = "92f39193-7525-4ee2-88ce-96794c7b0cdd"
CLIENT_SECRET = "v2FTkVntqGuzJJwL3J6pZC3RuAgEmMfOkTMNHOqj"

# Token Caching
token_cache = {"token": None, "expires_at": 0}

def get_access_token():
    global token_cache
    if token_cache["token"] and time.time() < token_cache["expires_at"]:
        return token_cache["token"]

    url = "https://api.prokerala.com/token"
    data = {
        "grant_type": "client_credentials",
        "client_id": CLIENT_ID,
        "client_secret": CLIENT_SECRET
    }
    resp = requests.post(url, data=data)
    
    if resp.status_code != 200:
        print("Token Error:", resp.text)
        return None
        
    json_data = resp.json()
    token_cache["token"] = json_data["access_token"]
    token_cache["expires_at"] = time.time() + json_data["expires_in"] - 60
    return token_cache["token"]

# --- ROUTE 1: GET CHARTS (SVG) ---
@app.route('/get-kundli', methods=['GET'])
def get_kundli():
    datetime = request.args.get('datetime')
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    chart_type = request.args.get('type', 'lagna') 
    
    token = get_access_token()
    if not token: return jsonify({"error": "Token Failed"}), 500

    url = "https://api.prokerala.com/v2/astrology/chart"
    headers = {"Authorization": f"Bearer {token}"}
    params = {
        "ayanamsa": 1,
        "coordinates": f"{lat},{lon}",
        "datetime": datetime,
        "chart_type": chart_type,
        "chart_style": "north-indian",
        "format": "svg"
    }

    resp = requests.get(url, headers=headers, params=params)
    
    if resp.status_code == 200:
        try:
            data = resp.json()
            if 'data' in data: return jsonify({"svg": data['data']})
            else: return jsonify({"svg": str(data)})
        except:
            return jsonify({"svg": resp.text})
    else:
        return jsonify({"error": resp.text}), resp.status_code

# --- ROUTE 2: GET PLANETARY POSITIONS ---
@app.route('/get-planets', methods=['GET'])
def get_planets():
    datetime = request.args.get('datetime')
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    token = get_access_token()
    if not token: return jsonify({"error": "Token Failed"}), 500

    url = "https://api.prokerala.com/v2/astrology/planet-position"
    headers = {"Authorization": f"Bearer {token}"}
    params = {"ayanamsa": 1, "coordinates": f"{lat},{lon}", "datetime": datetime}

    resp = requests.get(url, headers=headers, params=params)
    return jsonify(resp.json())

# --- ROUTE 3: GET VIMSHOTTARI DASHA ---
@app.route('/get-dasha', methods=['GET'])
def get_dasha():
    datetime = request.args.get('datetime')
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    token = get_access_token()
    if not token: return jsonify({"error": "Token Failed"}), 500

    url = "https://api.prokerala.com/v2/astrology/vimsottari-dasha"
    headers = {"Authorization": f"Bearer {token}"}
    params = {"ayanamsa": 1, "coordinates": f"{lat},{lon}", "datetime": datetime}

    resp = requests.get(url, headers=headers, params=params)
    return jsonify(resp.json())

if __name__ == '__main__':
    print("✅ Python Server Started on http://127.0.0.1:5000")
    app.run(debug=True, port=5000)