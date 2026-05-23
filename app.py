from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

def get_db_connection():
    return mysql.connector.connect(
        host="localhost",
        user="root",
        password="pragya19", # <--- Apna Password yahan likhein
        database="blood_bank"
    )

@app.route('/add-donor', methods=['POST'])
def add_donor():
    data = request.json
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO donors (name, mobile, dob, city, address, bloodGroup) VALUES (%s, %s, %s, %s, %s, %s)",
                   (data['name'], data['mobile'], data['dob'], data['city'], data['address'], data['bloodGroup']))
    conn.commit()
    conn.close()
    return jsonify({"message": "Donor Saved!"})

@app.route('/add-request', methods=['POST'])
def add_request():
    data = request.json
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("INSERT INTO requests (patient_name, age, mobile, address, bloodGroup, units) VALUES (%s, %s,%s, %s, %s, %s)",
                   (data['patient_name'], data['age'], data['mobile'], data['address'], data['bloodGroup'], data['units']))
    conn.commit()
    conn.close()
    return jsonify({"message": "Request Sent!"})

@app.route('/get-donors', methods=['GET'])
def get_donors():
    bg = request.args.get('bg')
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    if bg:
        cursor.execute("SELECT * FROM donors WHERE bloodGroup = %s", (bg,))
    else:
        cursor.execute("SELECT * FROM donors")
    data = cursor.fetchall()
    conn.close()
    return jsonify(data)

@app.route('/get-requests', methods=['GET'])
def get_requests():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM requests")
    data = cursor.fetchall()
    conn.close()
    return jsonify(data)
# ... purane routes ke niche ...

@app.route('/delete-donor/<int:id>', methods=['DELETE'])
def delete_donor(id):
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("DELETE FROM donors WHERE id = %s", (id,))
        conn.commit()
        cursor.close()
        conn.close()
        return jsonify({"message": "Donor deleted successfully!"}), 200
    except Exception as e:
        return jsonify({"message": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)