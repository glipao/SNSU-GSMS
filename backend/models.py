from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from datetime import date

db = SQLAlchemy()

class User(db.Model, UserMixin):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(10), nullable=False, default="user")

class Entry(db.Model):
    __tablename__ = 'entries'
    id = db.Column(db.Integer, primary_key=True)
    student_name = db.Column(db.String(120), nullable=False)
    student_id = db.Column(db.String(50), nullable=False, unique=True)
    gender = db.Column(db.String(10), nullable=False, default="male")
    year = db.Column(db.Integer, nullable=False)

    polo_size = db.Column(db.String(20), nullable=True)
    slacks_size = db.Column(db.String(20), nullable=True)
    shirt_size = db.Column(db.String(20), nullable=True)
    jp_size = db.Column(db.String(20), nullable=True)
    blouse_size = db.Column(db.String(20), nullable=True)
    skirt_size = db.Column(db.String(20), nullable=True)

    unclaimed = db.Column(db.Integer, default=0)
    claimed = db.Column(db.Integer, default=0)
    rescheduled = db.Column(db.Integer, default=0)
    date = db.Column(db.Date, nullable=False)
    waiting_list = db.Column(db.Boolean, default=False)

    def __repr__(self):
        return f"<Entry {self.student_name} ({self.student_id})>"

class Stock(db.Model):
    __tablename__ = "stocks"
    id = db.Column(db.Integer, primary_key=True)

    # Boys
    polo_S = db.Column(db.Integer, default=0)
    polo_M = db.Column(db.Integer, default=0)
    polo_L = db.Column(db.Integer, default=0)
    polo_XL = db.Column(db.Integer, default=0)
    polo_XXL = db.Column(db.Integer, default=0)
    polo_XXXL = db.Column(db.Integer, default=0)

    slacks_28 = db.Column(db.Integer, default=0)
    slacks_30 = db.Column(db.Integer, default=0)
    slacks_32 = db.Column(db.Integer, default=0)
    slacks_34 = db.Column(db.Integer, default=0)
    slacks_36 = db.Column(db.Integer, default=0)
    slacks_38 = db.Column(db.Integer, default=0)

    # Girls
    blouse_S = db.Column(db.Integer, default=0)
    blouse_M = db.Column(db.Integer, default=0)
    blouse_L = db.Column(db.Integer, default=0)
    blouse_XL = db.Column(db.Integer, default=0)
    blouse_XXL = db.Column(db.Integer, default=0)
    blouse_XXXL = db.Column(db.Integer, default=0)

    slacks_28_g = db.Column(db.Integer, default=0)
    slacks_30_g = db.Column(db.Integer, default=0)
    slacks_32_g = db.Column(db.Integer, default=0)
    slacks_34_g = db.Column(db.Integer, default=0)
    slacks_36_g = db.Column(db.Integer, default=0)
    slacks_38_g = db.Column(db.Integer, default=0)

    skirt_24 = db.Column(db.Integer, default=0)
    skirt_26 = db.Column(db.Integer, default=0)
    skirt_28 = db.Column(db.Integer, default=0)
    skirt_30 = db.Column(db.Integer, default=0)
    skirt_32 = db.Column(db.Integer, default=0)
    skirt_34 = db.Column(db.Integer, default=0)

    # PE Uniforms
    shirt_S = db.Column(db.Integer, default=0)
    shirt_M = db.Column(db.Integer, default=0)
    shirt_L = db.Column(db.Integer, default=0)
    shirt_XL = db.Column(db.Integer, default=0)
    shirt_XXL = db.Column(db.Integer, default=0)
    shirt_XXXL = db.Column(db.Integer, default=0)

    jp_S = db.Column(db.Integer, default=0)
    jp_M = db.Column(db.Integer, default=0)
    jp_L = db.Column(db.Integer, default=0)
    jp_XL = db.Column(db.Integer, default=0)
    jp_XXL = db.Column(db.Integer, default=0)
    jp_XXXL = db.Column(db.Integer, default=0)

    def __repr__(self):
        return "<Stock>"
