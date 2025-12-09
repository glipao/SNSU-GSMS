from flask import Flask, request, jsonify, render_template
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_login import LoginManager, login_user, current_user, login_required
from flask_migrate import Migrate
from datetime import date, datetime
import os

from models import db, User, Entry, Stock

bcrypt = Bcrypt()
login_manager = LoginManager()

def create_app():
    app = Flask(__name__)
    
    # Config
    app.secret_key = "your_secret_key_here"
    basedir = os.path.abspath(os.path.dirname(__file__))
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'instance/database.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Init extensions
    db.init_app(app)
    bcrypt.init_app(app)
    login_manager.init_app(app)
    login_manager.login_view = "login"
    migrate = Migrate(app, db)

    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))

    # ====== ROUTES ======
    @app.route('/')
    def index():
        return render_template('auth_page/auth.html')

    @app.route('/api/login', methods=['POST'])
    def login():
        try:
            data = request.get_json() or {}
            email = data.get('email')
            password = data.get('password')
            if not email or not password:
                return jsonify({"error": "Email and password are required"}), 400

            user = User.query.filter_by(email=email).first()
            if user and bcrypt.check_password_hash(user.password, password):
                login_user(user)
                return jsonify({"success": True, "role": user.role, "message": "Login successful"})
            return jsonify({"error": "Invalid email or password"}), 401
        except Exception:
            import traceback; traceback.print_exc()
            return jsonify({"error": "Server error"}), 500

    @app.route("/api/signup", methods=["POST"])
    def signup():
        data = request.get_json() or {}
        username = data.get("username")
        email = data.get("email")
        password = data.get("password")
        if not username or not email or not password:
            return jsonify({"error": "All fields are required"}), 400
        if User.query.filter((User.username==username)|(User.email==email)).first():
            return jsonify({"error": "User already exists"}), 400
        hashed_pw = bcrypt.generate_password_hash(password).decode("utf-8")
        new_user = User(username=username, email=email, password=hashed_pw, role="user")
        db.session.add(new_user)
        db.session.commit()
        return jsonify({"success": True, "message": "Account created successfully! Please log in."})

    @app.route('/admin')
    @login_required
    def admin_home():
        if current_user.role != "admin":
            return "Access denied", 403
        return render_template('home_admin/admin.html')

    @app.route('/home')
    @login_required
    def users_home():
        return render_template('home_users/users.html')

    @app.route("/dashboard/admin", methods=["GET"])
    @login_required
    def dashboard_admin():
        if current_user.role != "admin":
            return jsonify({"error": "Access denied"}), 403

        date_str = request.args.get("date")
        try:
            query_date = datetime.strptime(date_str, "%Y-%m-%d").date() if date_str else date.today()
        except ValueError:
            query_date = date.today()

        entries = Entry.query.filter_by(date=query_date).all()
        response = {"entries":[{
            "id": e.id,
            "student_id": e.student_id,
            "student_name": e.student_name,
            "year": e.year,
            "gender": e.gender,
            "polo_size": e.polo_size,
            "slacks_size": e.slacks_size,
            "shirt_size": e.shirt_size,
            "jp_size": e.jp_size,
            "blouse_size": e.blouse_size,
            "skirt_size": e.skirt_size,
            "claimed": e.claimed,
            "unclaimed": e.unclaimed,
            "waiting_list": e.waiting_list,
            "date": e.date.isoformat()
        } for e in entries]}
        return jsonify(response)

    @app.route("/api/entry/add", methods=["POST"])
    @login_required
    def add_entry():
        if current_user.role != "admin":
            return jsonify({"error": "Access denied"}), 403
        try:
            data = request.get_json() or {}
            if Entry.query.filter_by(student_id=data.get("student_id")).first():
                return jsonify({"error": "Student already exists"}), 400

            entry_date = datetime.strptime(data.get("scheduled_date"), "%Y-%m-%d").date() if data.get("scheduled_date") else date.today()
            stock = Stock.query.first() or Stock()
            if not Stock.query.first():
                db.session.add(stock)
                db.session.commit()

            gender = data.get("gender")
            waiting_list = False

            def check_avail(col_name):
                return getattr(stock, col_name, 0) > 0

            if gender=="male":
                for s in ["polo_size","slacks_size","shirt_size","jp_size"]:
                    val = data.get(s)
                    if val and not check_avail(f"{s.split('_')[0]}_{val}"):
                        waiting_list = True
            else:
                size_map = {"blouse_size":"blouse","slacks_size":"slacks","skirt_size":"skirt","shirt_size":"shirt","jp_size":"jp"}
                for k,prefix in size_map.items():
                    val = data.get(k)
                    if val:
                        col = f"{prefix}_{val}_g" if k=="slacks_size" else f"{prefix}_{val}"
                        if not check_avail(col):
                            waiting_list = True

            entry = Entry(
                student_name=data.get("student_name"),
                student_id=data.get("student_id"),
                year=data.get("year"),
                gender=gender,
                polo_size=data.get("polo_size"),
                slacks_size=data.get("slacks_size"),
                shirt_size=data.get("shirt_size"),
                jp_size=data.get("jp_size"),
                blouse_size=data.get("blouse_size"),
                skirt_size=data.get("skirt_size"),
                date=entry_date,
                waiting_list=waiting_list,
                claimed=0,
                unclaimed=0 if waiting_list else 1
            )
            db.session.add(entry)
            db.session.commit()
            return jsonify({"success": True, "message": "Entry added successfully!", "entry": {
                "id": entry.id,
                "student_name": entry.student_name,
                "student_id": entry.student_id,
                "gender": entry.gender,
                "year": entry.year,
                "waiting_list": entry.waiting_list
            }})
        except Exception:
            import traceback; traceback.print_exc()
            return jsonify({"error": "Server error"}), 500

    @app.route("/api/entry/claim/<int:entry_id>", methods=["POST"])
    @login_required
    def claim_entry(entry_id):
        if current_user.role != "admin":
            return jsonify({"error": "Access denied"}), 403
        try:
            entry = Entry.query.get_or_404(entry_id)
            stock = Stock.query.first() or Stock()
            if not Stock.query.first():
                db.session.add(stock)
                db.session.commit()

            def dec(col):
                val = getattr(stock, col, 0)
                if val>0: setattr(stock,col,val-1)

            if entry.gender=="male":
                for attr in ["polo_size","slacks_size","shirt_size","jp_size"]:
                    val = getattr(entry,attr)
                    if val: dec(f"{attr.split('_')[0]}_{val}")
            else:
                size_map={"blouse_size":"blouse","slacks_size":"slacks","skirt_size":"skirt","shirt_size":"shirt","jp_size":"jp"}
                for k,prefix in size_map.items():
                    val=getattr(entry,k)
                    if val:
                        col=f"{prefix}_{val}_g" if k=="slacks_size" else f"{prefix}_{val}"
                        dec(col)

            entry.claimed += 1
            entry.unclaimed = 0
            entry.waiting_list = False
            db.session.commit()

            # Move waiting list
            waiting_entries = Entry.query.filter_by(waiting_list=True).all()
            for w in waiting_entries:
                can_move=True
                if w.gender=="male":
                    for attr in ["polo_size","slacks_size","shirt_size","jp_size"]:
                        val=getattr(w,attr)
                        if val and getattr(stock,f"{attr.split('_')[0]}_{val}",0)<=0:
                            can_move=False
                else:
                    size_map={"blouse_size":"blouse","slacks_size":"slacks","skirt_size":"skirt","shirt_size":"shirt","jp_size":"jp"}
                    for k,prefix in size_map.items():
                        val=getattr(w,k)
                        if val:
                            col=f"{prefix}_{val}_g" if k=="slacks_size" else f"{prefix}_{val}"
                            if getattr(stock,col,0)<=0: can_move=False
                if can_move:
                    w.waiting_list=False
                    w.unclaimed=1
                    w.date=date.today()
            db.session.commit()
            return jsonify({"success": True, "message": "Entry claimed successfully!"})
        except Exception:
            import traceback; traceback.print_exc()
            return jsonify({"error": "Server error"}), 500

    @app.route("/api/unclaimed", methods=["GET"])
    @login_required
    def get_unclaimed():
        if current_user.role != "admin":
            return jsonify({"error": "Access denied"}), 403
        
        entries = Entry.query.filter_by(unclaimed=1).all()
        return jsonify({
            "entries": [{
                "id": e.id,
                "student_id": e.student_id,
                "student_name": e.student_name,
                "gender": e.gender,
                "year": e.year,
                "polo_size": e.polo_size,
                "slacks_size": e.slacks_size,
                "shirt_size": e.shirt_size,
                "jp_size": e.jp_size,
                "blouse_size": e.blouse_size,
                "skirt_size": e.skirt_size,
                "date": e.date.isoformat()
            } for e in entries]
        })

    @app.route("/api/stock/add", methods=["POST"])
    def add_stock():
        data = request.get_json()
        garment = data.get("garment")
        size = data.get("size")
        quantity = int(data.get("quantity"))

        stock = Stock.query.first()  # Assuming single row
        if not stock:
            stock = Stock()
            db.session.add(stock)
            db.session.commit()

        field_map = {
            "boys-polo": f"polo_{size}",
            "boys-slacks": f"slacks_{size}",
            "girls-blouse": f"blouse_{size}",
            "girls-slacks": f"slacks_{size}_g",
            "girls-skirt": f"skirt_{size}",
            "shirt": f"shirt_{size}",
            "jp": f"jp_{size}"
        }

        field = field_map.get(garment)
        if not field or not hasattr(stock, field):
            return jsonify({"message": "Invalid garment or size"}), 400

        setattr(stock, field, getattr(stock, field, 0) + quantity)
        db.session.commit()

        return jsonify({"new_quantity": getattr(stock, field)})

    @app.route("/api/stock", methods=["GET"])
    @login_required
    def get_stock():
        stock = Stock.query.first()
        if not stock:
            stock = Stock()
            db.session.add(stock)
            db.session.commit()

        # Return all stock values as a dictionary
        stock_dict = {c.name: getattr(stock, c.name) for c in stock.__table__.columns if c.name != "id"}
        return jsonify(stock_dict)

    return app

if __name__=="__main__":
    app = create_app()
    app.run(debug=True)
