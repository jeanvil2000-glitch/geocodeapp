from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Enable CORS for cross-origin requests

@app.route('/location', methods=['POST'])
def receive_location():
    data = request.get_json()
    latitude = data.get('latitude')
    longitude = data.get('longitude')
    print('Received location:')
    print('Latitude:', latitude)
    print('Longitude:', longitude)
    return jsonify({'status': 'success'}), 200

if __name__ == '__main__':
    app.run(port=3000, debug=True)