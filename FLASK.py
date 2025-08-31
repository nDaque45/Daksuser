from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import mysql.connector


class Database:
    """Handles database connection and queries."""

    def __init__(self, host="127.0.0.1", user="root", password="mypassword", database="sales"):
        self.host = host
        self.user = user
        self.password = password
        self.database = database

    def connect(self):
        return mysql.connector.connect(
            host=self.host,
            user=self.user,
            password=self.password,
            database=self.database
        )

    def fetch_movies(self, query=""):
        db = self.connect()
        cursor = db.cursor(dictionary=True)

        if query:
            sql = """
            SELECT 
                p.product_name,
                p.price,
                b.branch_name
            FROM branch_products bp
            JOIN products p ON p.product_id = bp.product_id
            JOIN branches b ON b.branch_id = bp.branch_id
            WHERE LOWER(p.product_name) LIKE CONCAT('%', %s, '%')
               OR LOWER(b.branch_name) LIKE CONCAT('%', %s, '%')
            """
            cursor.execute(sql, (query.lower(), query.lower()))
        else:
            sql = """
            SELECT 
                p.product_name,
                p.price,
                b.branch_name
            FROM branch_products bp
            JOIN products p ON p.product_id = bp.product_id
            JOIN branches b ON b.branch_id = bp.branch_id
            """
            cursor.execute(sql)

        results = cursor.fetchall()
        cursor.close()
        db.close()
        return results


class MovieApp:
    """Flask app with OOP structure."""

    def __init__(self):
        self.app = Flask(__name__)
        CORS(self.app)
        self.db = Database()
        self.setup_routes()

    def setup_routes(self):
        @self.app.route('/')
        def home():
            return render_template('Hm.html')

        @self.app.route('/movies', methods=['GET', 'POST'])
        def movies():
            query = ""
            if request.method == 'POST':
                data = request.get_json(silent=True) or {}
                query = data.get('query', '').strip()
            else:
                data = {}  # safe default
                query = request.args.get('query', '').strip()

            # DEBUG LOG
            print("==== DEBUG START ====")
            print("Raw data from request:", data if request.method == 'POST' else request.args)
            print("Query received (repr):", repr(query))
            print("Query lower():", query.lower() if query else "")
            print("==== DEBUG END ====")

            results = self.db.fetch_movies(query)
            print("DB RESULTS:", results)
            return jsonify(results)

    def run(self, debug=True, port=5000):
        self.app.run(debug=debug, port=port)


if __name__ == "__main__":
    movie_app = MovieApp()
    movie_app.run()