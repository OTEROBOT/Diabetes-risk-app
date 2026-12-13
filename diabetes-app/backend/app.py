# ==============================================================================
# โครงงาน: เว็บแอปพลิเคชันทำนายความเสี่ยงโรคเบาหวานด้วยการถดถอยโลจิสติก
#          (Web Application for Diabetes Risk Prediction Using Logistic Regression)
# สาขาวิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์ มหาวิทยาลัยราชภัฏอุดรธานี
# ผู้จัดทำ: นายยศวริศ อาจนนท์ลา และ นายพีรพัฒน์ ธงศรี
# ------------------------------------------------------------------------------
# ไฟล์: backend/app.py (RESTful API Server & Machine Learning Backend)
# แผนที่ขอบเขตการศึกษา (Section 1.3 Scope of Study):
#   1.3.1 ความสามารถของผู้ดูแลระบบ (Admin)
#     - 1.3.1.1: เข้าสู่ระบบและออกจากระบบของผู้ดูแลระบบได้
#     - 1.3.1.2: จัดการข้อมูลผู้ใช้งานได้ (เพิ่ม, ลบ, แก้ไข, ค้นหา, ตรวจสอบ)
#     - 1.3.1.3: จัดการข้อมูลความรู้ได้ (เพิ่ม, ลบ, แก้ไข)
#     - 1.3.1.4: ฝึกแบบจำลอง บันทึกแบบจำลอง และแสดงค่าสถิติ (Accuracy, Precision, Recall, F1-score, ROC-AUC, 5-Fold CV)
#     - 1.3.1.5: แสดงสถิติและภาพรวมการใช้งานระบบ (Dashboard: สมาชิก, ชุดข้อมูล, แบบจำลอง, การทำนาย)
#   1.3.2 ความสามารถของสมาชิก (Member)
#     - 1.3.2.1: สมัครสมาชิก, เข้าสู่ระบบ และออกจากระบบได้
#     - 1.3.2.2: ศึกษาข้อมูลความรู้เกี่ยวกับโรคเบาหวาน ปัจจัยเสี่ยง และแนวทางการดูแลสุขภาพ
#     - 1.3.2.3: ป้อนข้อมูลสุขภาพ 11 ปัจจัย (GenHlth, HighBP, BMI, HighChol, Age, DiffWalk, PhysHlth, HeartDiseaseorAttack, Stroke, CholCheck, PhysActivity)
#     - 1.3.2.4: ส่งข้อมูลเพื่อวิเคราะห์ความเสี่ยงโรคเบาหวาน
#     - 1.3.2.5: แสดงผลการประเมินความเสี่ยงและค่าความน่าจะเป็น (Probability Score: 0.00 - 1.00)
#     - 1.3.2.6: แสดงคำแนะนำในการดูแลสุขภาพตามผลการประเมิน
#     - 1.3.2.7: ดูประวัติการประเมินความเสี่ยงย้อนหลังได้
#   1.3.3 ความสามารถของผู้ใช้งานทั่วไป (User / Visitor)
#     - 1.3.3.1: สมัครสมาชิกและเข้าสู่ระบบเพื่อใช้งานระบบ
#     - 1.3.3.2: ศึกษาข้อมูลความรู้เกี่ยวกับโรคเบาหวาน
#     - 1.3.3.3: ดูข้อมูลภาพรวมและคู่มือการใช้งานระบบ
#   1.3.4 ความสามารถของระบบ (System)
#     - 1.3.4.1: ทำนายและแสดงผลการประเมินความเสี่ยง 2 ระดับ: ปกติ (No Diabetes) / มีความเสี่ยง (Prediabetes / Diabetes)
#     - 1.3.4.2: ประมวลผลการทำนายด้วยแบบจำลอง Logistic Regression ที่ฝึกด้วยชุดข้อมูล BRFSS 2015 (70,692 ระเบียน, 11 ตัวแปร)
#     - 1.3.4.3: บันทึกผลการประเมินความเสี่ยงเพื่อนำไปใช้แสดงผลสถิติใน Dashboard ของผู้ดูแลระบบ
#     - 1.3.4.4: บันทึกแบบจำลองที่ผ่านการฝึกเพื่อนำไปใช้ทำนายผลจริง
#     - 1.3.4.5: แบ่งชุดข้อมูล Train 80% / Test 20% และตรวจสอบด้วย 5-Fold Cross-validation
# ------------------------------------------------------------------------------
# แผนที่กระบวนการตามบทที่ 3 (Data Flow Diagrams & Flowcharts):
#   - Process 1.0: ระบบสมัครสมาชิก (ตารางที่ 3.6 / รูปที่ 3.14)
#   - Process 2.0: ระบบตรวจสอบสิทธิ์การใช้งาน (ตารางที่ 3.7 / รูปที่ 3.15)
#     - Process 2.1: เข้าสู่ระบบ / ออกจากระบบ (ตารางที่ 3.8 / รูปที่ 3.16)
#     - Process 2.2: ลืมรหัสผ่านและรีเซ็ตรหัสผ่าน (ตารางที่ 3.9 / รูปที่ 3.17)
#   - Process 3.0: ระบบจัดการข้อมูลพื้นฐาน
#     - Process 3.1: จัดการข้อมูลผู้ใช้งาน (ตารางที่ 3.10 - 3.14 / รูปที่ 3.18)
#     - Process 3.2: จัดการข้อมูลความรู้โรคเบาหวาน (ตารางที่ 3.15 - 3.18 / รูปที่ 3.19)
#   - Process 4.0: ระบบจัดการแบบจำลอง
#     - Process 4.1: ตรวจสอบแบบจำลองด้วย 5-Fold Cross-validation (ตารางที่ 3.19 / รูปที่ 3.20)
#     - Process 4.2: สร้างแบบจำลองและบันทึกโมเดล (ตารางที่ 3.20, 3.21 / รูปที่ 3.21)
#     - Process 4.3: ทดสอบประสิทธิภาพแบบจำลองและเปิดใช้งาน (ตารางที่ 3.22 / รูปที่ 3.22)
#   - Process 5.0: ระบบทำนายความเสี่ยงโรคเบาหวาน (ตารางที่ 3.23 / รูปที่ 3.23 - 3.24)
#   - Process 6.0: ระบบสารสนเทศเว็บไซต์ (ตารางที่ 3.24 - 3.27 / รูปที่ 3.25 - 3.27)
#   - Process 7.0: ระบบแสดงผลสถิติและภาพรวม (ตารางที่ 3.28 - 3.30 / รูปที่ 3.28)
# ==============================================================================

import os                          # โมดูลจัดการเส้นทางไฟล์ ไดเรกทอรี และ Environment Variables
import io                          # โมดูลจัดการสตรีมข้อมูลในหน่วยความจำ (CSV / Image Bytes)
import re                          # โมดูล Regular Expressions สำหรับตรวจสอบรูปแบบอีเมล (RFC 5322)
import json                        # โมดูลเข้ารหัส/ถอดรหัส JSON สำหรับการจัดเก็บข้อมูลโครงสร้างในฐานข้อมูล
import sqlite3                     # ไลบรารีจัดการฐานข้อมูลเชิงสัมพันธ์ SQLite (สำหรับรันบนเครื่อง Local)
import secrets                     # โมดูลสร้างโทเค็นความปลอดภัยสูง (Cryptographically Secure Tokens)
import hashlib                     # โมดูลคำนวณค่าแฮช SHA-256 สำหรับตรวจสอบโทเค็นรีเซ็ตรหัสผ่าน
import datetime as dt              # โมดูลจัดการวันและเวลาสำหรับประทับเวลา (Timestamp) ในระบบ
from functools import wraps        # มิดเดิลแวร์เดคอเรเตอร์สำหรับการสร้างตัวกรองสิทธิ์ (Auth Decorator)

import mailer                      # โมดูลส่งอีเมลรีเซ็ตรหัสผ่าน (Brevo HTTPS REST API / SMTP / Console)
import numpy as np                 # ไลบรารีการคำนวณเชิงตัวเลข อาร์เรย์มิติเดียว และหลายมิติ
import pandas as pd                # ไลบรารีจัดการข้อมูลในรูปแบบ DataFrame สำหรับ Machine Learning

from flask import Flask, request, jsonify, session, g, send_from_directory, Response # เฟรมเวิร์กสร้างเว็บเซิร์ฟเวอร์และ API
from werkzeug.security import generate_password_hash, check_password_hash             # ฟังก์ชันแฮชรหัสผ่านความปลอดภัยสูง (Scrypt / PBKDF2)
from werkzeug.middleware.proxy_fix import ProxyFix                                    # รองรับ HTTPS Reverse Proxy บน Render / Cloud Hosting

# นำเข้าโมดูล Scikit-Learn สำหรับสร้างและประเมินแบบจำลอง Logistic Regression (บทที่ 2 และบทที่ 3)
from sklearn.linear_model import LogisticRegression                                 # อัลกอริทึมการถดถอยโลจิสติก (บทที่ 2 หัวข้อ 2.2.3)
from sklearn.preprocessing import StandardScaler                                     # การปรับมาตรฐานข้อมูลให้มีเฉลี่ย=0 ส่วนเบี่ยงเบน=1 (Feature Scaling)
from sklearn.model_selection import train_test_split, StratifiedKFold               # การแบ่งชุดข้อมูล Train/Test (80/20) และ 5-Fold Stratified Cross-Validation (ขอบเขต 1.3.4.5)
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score # ตัวชี้วัดประสิทธิภาพแบบจำลอง (ขอบเขต 1.3.1.4)
from sklearn.neighbors import NearestNeighbors                                      # ตัวคำนวณระยะห่างเพื่อใช้ในการเพิ่มตัวอย่างคลาสส่วนน้อย SMOTE (เทคนิคทางเลือก)

# ------------------------------------------------------------------------------
# การกำหนดค่าสภาพแวดล้อมและไดเรกทอรีจัดเก็บข้อมูล (Environment & Directory Configuration)
# ------------------------------------------------------------------------------
BASE = os.path.dirname(os.path.abspath(__file__)) # พาธโฟลเดอร์ backend

# โหลดค่าตัวแปรสภาพแวดล้อมจากไฟล์ .env (ถ้ามี)
for _p in [os.path.join(BASE, ".env"), os.path.join(BASE, "..", ".env")]:
    if os.path.exists(_p):
        try:
            with open(_p, "r", encoding="utf-8") as _f:
                for _line in _f:
                    _line = _line.strip()
                    if _line and not _line.startswith("#") and "=" in _line:
                        _k, _v = _line.split("=", 1)
                        os.environ.setdefault(_k.strip(), _v.strip())
            break
        except Exception:
            pass

# กำหนดโฟลเดอร์จัดเก็บฐานข้อมูล รูปภาพ และไฟล์ชุดข้อมูล CSV
DATA = os.environ.get("DATA_DIR") or os.path.join(BASE, "data")
os.makedirs(os.path.join(DATA, "images"), exist_ok=True)
DB = os.path.join(DATA, "diabetes.db") # ไฟล์ฐานข้อมูล SQLite หลัก (ใช้เมื่อไม่ได้ตั้งค่า DATABASE_URL)

# รองรับการทำงานคู่กับ Supabase PostgreSQL (เมื่อตั้งค่า DATABASE_URL) และ SQLite (เมื่อไม่ตั้งค่า)
DATABASE_URL = (os.environ.get("DATABASE_URL") or "").strip()
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = "postgresql://" + DATABASE_URL[len("postgres://"):]
IS_PG = DATABASE_URL.startswith("postgresql://")

def resolve_data_path(p):
    """ฟังก์ชันช่วยตรวจสอบและค้นหาพาธไฟล์ข้อมูลจริง ทั้งแบบ Relative, DATA และ seed_data"""
    if not p: return ""
    if os.path.exists(p): return p
    bn = os.path.basename(p.replace("\\", "/"))
    for folder in (DATA, os.path.join(BASE, "seed_data"), os.path.join(BASE, "data")):
        candidate = os.path.join(folder, bn)
        if os.path.exists(candidate):
            return candidate
    return p

APP_URL = (os.environ.get("APP_URL") or os.environ.get("RENDER_EXTERNAL_URL") or "http://localhost:5173").rstrip("/") # ที่อยู่ URL หน้าเว็บ (รองรับ Render อัตโนมัติ)
DIST = os.path.join(BASE, "..", "frontend", "dist")                     # ที่อยู่โฟลเดอร์ Build ของ Frontend
TARGET = "Diabetes_binary"                                              # ตัวแปรเป้าหมาย (0 = ไม่เป็นเบาหวาน, 1 = เป็นเบาหวาน/กลุ่มเสี่ยง)

# รายชื่อ 11 ตัวแปรปัจจัยสุขภาพที่นำมาใช้ทำนายความเสี่ยงโรคเบาหวาน (ตรงตามขอบเขต 1.3.2.3 และบทที่ 3 ตารางที่ 3.4)
FEATURES11 = [
    "GenHlth",               # 1. สุขภาพโดยรวม (General Health: 1-5)
    "HighBP",                # 2. ภาวะความดันโลหิตสูง (High Blood Pressure: 0/1)
    "BMI",                   # 3. ดัชนีมวลกาย (Body Mass Index: 12-98)
    "HighChol",              # 4. ภาวะคอเลสเตอรอลสูง (High Cholesterol: 0/1)
    "Age",                   # 5. กลุ่มอายุ 13 ช่วง (Age Group: 1-13)
    "DiffWalk",              # 6. ความยากลำบากในการเดินหรือขึ้นบันได (Difficulty Walking: 0/1)
    "PhysHlth",              # 7. จำนวนวันไม่สบายกายในรอบ 30 วัน (Physical Health: 0-30 วัน)
    "HeartDiseaseorAttack",  # 8. ประวัติโรคหัวใจหรือกล้ามเนื้อหัวใจตาย (0/1)
    "Stroke",                # 9. ประวัติโรคหลอดเลือดสมอง/อัมพฤกษ์อัมพาต (0/1)
    "CholCheck",             # 10. ได้รับการตรวจระดับคอเลสเตอรอลใน 5 ปีที่ผ่านมา (0/1)
    "PhysActivity"           # 11. การออกกำลังกายหรือกิจกรรมทางกายใน 30 วันที่ผ่านมา (0/1)
]

# รายชื่อตัวแปรสุขภาพทั้งหมด 21 ปัจจัยในชุดข้อมูล BRFSS 2015
ALL21 = [
    "HighBP", "HighChol", "CholCheck", "BMI", "Smoker", "Stroke", "HeartDiseaseorAttack",
    "PhysActivity", "Fruits", "Veggies", "HvyAlcoholConsump", "AnyHealthcare", "NoDocbcCost",
    "GenHlth", "MentHlth", "PhysHlth", "DiffWalk", "Sex", "Age", "Education", "Income"
]

# เริ่มต้นสร้างแอปพลิเคชัน Flask
app = Flask(__name__, static_folder=None)
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1) # จัดการโปรโตคอล HTTPS จาก Reverse Proxy ของ Render
app.secret_key = os.environ.get("SECRET_KEY", "change-me-in-production") # กุญแจความลับสำหรับเข้ารหัส Session Cookie
app.config.update(SESSION_COOKIE_SAMESITE="Lax", MAX_CONTENT_LENGTH=200*1024*1024) # รองรับการอัปโหลดไฟล์ขนาดใหญ่สุด 200MB

# ------------------------------------------------------------------------------
# สคีมาฐานข้อมูล SQLite (ตรงตามโครงสร้าง Entity Relationship Diagram รูปที่ 3.2)
# ประกอบด้วย 5 ตารางหลัก:
#   1. users: บัญชีผู้ใช้งาน สมาชิก และผู้ดูแลระบบ (ตาราง 3.6, ตาราง 3.10)
#   2. articles: บทความสาระความรู้เกี่ยวกับโรคเบาหวาน (ตาราง 3.15)
#   3. datasets: ข้อมูลชุดข้อมูลและระเบียน (Dataset Management)
#   4. models: แบบจำลองการถดถอยโลจิสติก น้ำหนักตัวแปร และประสิทธิภาพ (ตาราง 3.20 - 3.22)
#   5. predictions: ประวัติการประเมินความเสี่ยงและผลลัพธ์ (ตาราง 3.23)
# ------------------------------------------------------------------------------
SCHEMA = """
CREATE TABLE IF NOT EXISTS users(
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    username TEXT UNIQUE NOT NULL, 
    fullname TEXT NOT NULL, 
    password TEXT NOT NULL, 
    birthdate TEXT, 
    email TEXT, 
    gender TEXT, 
    diabetes_history TEXT, 
    role TEXT NOT NULL DEFAULT 'user', 
    reset_token TEXT, 
    reset_expires TEXT, 
    createdate TEXT
);

CREATE TABLE IF NOT EXISTS articles(
    article_id INTEGER PRIMARY KEY AUTOINCREMENT, 
    imagepath TEXT, 
    title TEXT NOT NULL, 
    category TEXT, 
    content TEXT, 
    createdate TEXT
);

CREATE TABLE IF NOT EXISTS datasets(
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    filename TEXT, 
    path TEXT, 
    rows INTEGER, 
    cols INTEGER, 
    columns TEXT, 
    createdate TEXT
);

CREATE TABLE IF NOT EXISTS models(
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    name TEXT, 
    dataset_id INTEGER, 
    algorithm TEXT, 
    features TEXT, 
    weights TEXT, 
    intercept REAL, 
    test_size REAL, 
    k INTEGER, 
    smote INTEGER, 
    accuracy REAL, 
    precision REAL, 
    recall REAL, 
    f1 REAL, 
    auc REAL, 
    cv REAL, 
    risk_q TEXT, 
    test_path TEXT, 
    test_csv TEXT,
    is_active INTEGER DEFAULT 0, 
    createdate TEXT
);

CREATE TABLE IF NOT EXISTS predictions(
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    user_id INTEGER, 
    model_id INTEGER, 
    inputs TEXT, 
    probability REAL, 
    result TEXT, 
    createdate TEXT
);

CREATE TABLE IF NOT EXISTS images(
    filename TEXT PRIMARY KEY,
    content_type TEXT,
    data BLOB,
    createdate TEXT
);
"""

# สคีมาสำหรับฐานข้อมูล Supabase PostgreSQL (เมื่อตั้งค่า DATABASE_URL)
SCHEMA_PG = """
CREATE TABLE IF NOT EXISTS users(
    id SERIAL PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    fullname TEXT NOT NULL,
    password TEXT NOT NULL,
    birthdate TEXT,
    email TEXT,
    gender TEXT,
    diabetes_history TEXT,
    role TEXT NOT NULL DEFAULT 'user',
    reset_token TEXT,
    reset_expires TEXT,
    createdate TEXT
);

CREATE TABLE IF NOT EXISTS articles(
    article_id SERIAL PRIMARY KEY,
    imagepath TEXT,
    title TEXT NOT NULL,
    category TEXT,
    content TEXT,
    createdate TEXT
);

CREATE TABLE IF NOT EXISTS datasets(
    id SERIAL PRIMARY KEY,
    filename TEXT,
    path TEXT,
    rows INTEGER,
    cols INTEGER,
    columns TEXT,
    createdate TEXT
);

CREATE TABLE IF NOT EXISTS models(
    id SERIAL PRIMARY KEY,
    name TEXT,
    dataset_id INTEGER,
    algorithm TEXT,
    features TEXT,
    weights TEXT,
    intercept DOUBLE PRECISION,
    test_size DOUBLE PRECISION,
    k INTEGER,
    smote INTEGER,
    accuracy DOUBLE PRECISION,
    precision DOUBLE PRECISION,
    recall DOUBLE PRECISION,
    f1 DOUBLE PRECISION,
    auc DOUBLE PRECISION,
    cv DOUBLE PRECISION,
    risk_q TEXT,
    test_path TEXT,
    test_csv TEXT,
    is_active INTEGER DEFAULT 0,
    createdate TEXT
);

CREATE TABLE IF NOT EXISTS predictions(
    id SERIAL PRIMARY KEY,
    user_id INTEGER,
    model_id INTEGER,
    inputs TEXT,
    probability DOUBLE PRECISION,
    result TEXT,
    createdate TEXT
);

CREATE TABLE IF NOT EXISTS images(
    filename TEXT PRIMARY KEY,
    content_type TEXT,
    data BYTEA,
    createdate TEXT
);
"""

# ฟังก์ชันดึงเวลาปัจจุบันในรูปแบบมาตรฐาน YYYY-MM-DD HH:MM:SS
def now(): return dt.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

def _pg_connect():
    """เปิดการเชื่อมต่อ Supabase PostgreSQL ด้วย psycopg (รองรับทั้ง Session และ Transaction Pooler)"""
    import psycopg
    from psycopg.rows import dict_row
    dsn = DATABASE_URL
    if "sslmode=" not in dsn:
        dsn += ("&" if "?" in dsn else "?") + "sslmode=require"
    return psycopg.connect(dsn, row_factory=dict_row, prepare_threshold=None, connect_timeout=15)

# ฟังก์ชันเชื่อมต่อฐานข้อมูลสำหรับแต่ละ Request Cycle (สลับอัตโนมัติระหว่าง Supabase Postgres และ SQLite)
def db():
    if "db" not in g:
        if IS_PG:
            g.db = _pg_connect()
        else:
            g.db = sqlite3.connect(DB, timeout=30.0)
            g.db.row_factory = sqlite3.Row # เข้าถึงคอลัมน์ด้วยชื่อฟิลด์แบบ Dictionary
            g.db.execute("PRAGMA busy_timeout=30000;")
    return g.db

@app.teardown_appcontext
def close(_):
    """ปิดการเชื่อมต่อฐานข้อมูลเมื่อเสร็จสิ้นการประมวลผล Request"""
    d = g.pop("db", None)
    if d:
        try: d.close()
        except Exception: pass

def init_db():
    """สร้างตารางในฐานข้อมูล (Supabase PostgreSQL หรือ SQLite) และอัปเกรดคอลัมน์อัตโนมัติ"""
    if IS_PG:
        c = _pg_connect()
        try:
            with c.cursor() as cur:
                for stmt in [s.strip() for s in SCHEMA_PG.split(";") if s.strip()]:
                    cur.execute(stmt)
                cur.execute("ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_expires TEXT")
                cur.execute("ALTER TABLE models ADD COLUMN IF NOT EXISTS risk_q TEXT")
                cur.execute("ALTER TABLE models ADD COLUMN IF NOT EXISTS test_csv TEXT")
            c.commit()
        finally:
            c.close()
        return

    c = sqlite3.connect(DB, timeout=30.0)
    c.execute("PRAGMA journal_mode=WAL;")
    c.execute("PRAGMA synchronous=NORMAL;")
    c.executescript(SCHEMA)
    for t, col, typ in (("users", "reset_expires", "TEXT"), ("models", "risk_q", "TEXT"), ("models", "test_csv", "TEXT")):
        cols = [r[1] for r in c.execute(f"PRAGMA table_info({t})")]
        if col not in cols:
            c.execute(f"ALTER TABLE {t} ADD COLUMN {col} {typ}")
    c.commit()
    c.close()

def _pg_sql(sql, is_query=False):
    """แปลง SQL Placeholder '?' เป็น '%s' (และ LIKE -> ILIKE สำหรับค้นหาบน PostgreSQL)"""
    s = sql.replace("?", "%s")
    if is_query:
        s = s.replace(" LIKE ", " ILIKE ")
    return s

# ฟังก์ชันช่วยสั่งคำสั่งคิวรี SQL อ่านข้อมูล (Query) ใช้ได้ทั้ง SQLite และ PostgreSQL
def q(sql, a=(), one=False):
    if IS_PG:
        with db().cursor() as cur:
            cur.execute(_pg_sql(sql, is_query=True), a)
            r = cur.fetchall()
        return (r[0] if r else None) if one else r
    r = db().execute(sql, a).fetchall()
    return (r[0] if r else None) if one else r

# ฟังก์ชันช่วยสั่งคำสั่งคิวรี SQL เขียนข้อมูล (Execute INSERT/UPDATE/DELETE) ใช้ได้ทั้ง SQLite และ PostgreSQL
def ex(sql, a=()):
    if IS_PG:
        pg = _pg_sql(sql, is_query=False).strip().rstrip(";")
        low = pg.lower()
        ret_col = None
        if low.startswith("insert into articles"):
            ret_col = "article_id"
        elif low.startswith(("insert into users", "insert into datasets", "insert into models", "insert into predictions")):
            ret_col = "id"
        if ret_col and "returning " not in low:
            pg = f"{pg} RETURNING {ret_col}"
        try:
            with db().cursor() as cur:
                cur.execute(pg, a)
                row = cur.fetchone() if ret_col else None
            db().commit()
            return row[ret_col] if row else None
        except Exception:
            db().rollback()
            raise

    c = db().execute(sql, a)
    db().commit()
    return c.lastrowid

# แปลงผลลัพธ์ของ SQLite Rows เป็น List of Dictionaries
def rows(r): return [dict(x) for x in r]

# ส่งข้อความ Error พร้อม HTTP Status Code กลับไปยังไคลเอนต์
def err(m, c=400): return jsonify(error=m), c

# ------------------------------------------------------------------------------
# มิดเดิลแวร์ตรวจสอบสิทธิ์การใช้งาน (Authentication & Authorization Guard)
# สอดคล้องกับ: กระบวนการที่ 2.0 ตรวจสอบสิทธิ์การใช้งาน (รูปที่ 3.15 / ตารางที่ 3.7)
# ------------------------------------------------------------------------------
def auth(role=None):
    """
    ตรวจสอบว่ามีเซสชันผู้ใช้งานเข้าสู่ระบบหรือไม่ และมีบทบาทสิทธิ์ (Role) ตรงตามกำหนดหรือไม่
    - role='admin': อนุญาตเฉพาะผู้ดูแลระบบ (ขอบเขต 1.3.1)
    - role=None: อนุญาตสมาชิกทุกคนที่ล็อกอินแล้ว (ขอบเขต 1.3.2)
    """
    def deco(f):
        @wraps(f)
        def w(*a, **k):
            if "uid" not in session: return err("กรุณาเข้าสู่ระบบ", 401)
            u = q("SELECT * FROM users WHERE id=?", (session["uid"],), one=True)
            if not u: session.clear(); return err("กรุณาเข้าสู่ระบบ", 401)
            if role and u["role"] != role: return err("ไม่มีสิทธิ์เข้าถึง", 403)
            g.user = u
            return f(*a, **k)
        return w
    return deco

def pub(u):
    """กรองเฉพาะข้อมูลสาธารณะของผู้ใช้เพื่อส่งไปยัง Frontend ป้องกันการรั่วไหลของรหัสผ่าน"""
    return {k: u[k] for k in ("id","username","fullname","email","birthdate","gender","diabetes_history","role","createdate")}

# ==============================================================================
# กลุ่ม API ที่ 1: ระบบสมาชิกและการตรวจสอบสิทธิ์ (Authentication & Profile Management)
# ขอบเขต: 1.3.1.1, 1.3.2.1, 1.3.3.1
# กระบวนการ: 1.0 (สมัครสมาชิก), 2.1 (เข้าสู่ระบบ), 2.2 (ลืมรหัสผ่าน)
# ==============================================================================

GENDERS = ("ชาย", "หญิง", "อื่นๆ")
HISTORY = ("ไม่เคยเป็น", "เคยเป็นภาวะก่อนเบาหวาน", "เคยเป็นเบาหวาน")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

@app.post("/api/register")
def register():
    """
    [ขอบเขต 1.3.2.1, 1.3.3.1] [กระบวนการที่ 1.0 สมัครสมาชิก (ตารางที่ 3.6 / รูปที่ 3.14)]
    รับข้อมูลลงทะเบียน: username, fullname, password, birthdate, email, gender, diabetes_history
    ตรวจสอบความถูกต้อง แฮชรหัสผ่าน บันทึกลงตาราง users และล็อกอินให้อัตโนมัติทันที
    """
    d = request.json or {}
    fn = (d.get("fullname") or "").strip()
    un = (d.get("username") or "").strip()
    pw = d.get("password") or ""
    em = (d.get("email") or "").strip().lower()
    bd = (d.get("birthdate") or "").strip()
    gd = d.get("gender")
    dh = d.get("diabetes_history")

    # ตรวจสอบความสมบูรณ์ของข้อมูลที่จำเป็น
    if not (fn and un and em and bd and gd and dh) or len(pw) < 6:
        return err("กรุณากรอกข้อมูลให้ครบ (รหัสผ่านอย่างน้อย 6 ตัวอักษร)")
    if pw != d.get("confirm"):
        return err("รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน")
    if not EMAIL_RE.match(em):
        return err("รูปแบบอีเมลไม่ถูกต้อง")
    try:
        if dt.date.fromisoformat(bd) > dt.date.today(): raise ValueError
    except ValueError:
        return err("วันเกิดไม่ถูกต้อง")
    if gd not in GENDERS or dh not in HISTORY:
        return err("กรุณาเลือกเพศและประวัติโรคเบาหวานให้ถูกต้อง")
    if q("SELECT 1 FROM users WHERE username=?", (un,), one=True):
        return err("ชื่อผู้ใช้งานนี้ถูกใช้งานแล้ว")
    if q("SELECT 1 FROM users WHERE email=?", (em,), one=True):
        return err("อีเมลนี้ถูกใช้งานแล้ว")

    # แฮชรหัสผ่านด้วย Secure Hash Algorithm ก่อนจัดเก็บลงฐานข้อมูล
    hashed_pwd = generate_password_hash(pw)
    uid = ex(
        "INSERT INTO users(username,fullname,password,birthdate,email,gender,diabetes_history,role,createdate) VALUES(?,?,?,?,?,?,?,?,?)",
        (un, fn, hashed_pwd, bd, em, gd, dh, "user", now())
    )
    u = q("SELECT * FROM users WHERE id=?", (uid,), one=True)
    session["uid"] = uid # เข้าสู่ระบบอัตโนมัติทันทีเมื่อสมัครสมาชิกสำเร็จ
    return jsonify(ok=True, message="สมัครสมาชิกและเข้าสู่ระบบสำเร็จ", user=pub(u))

@app.post("/api/login")
def login():
    """
    [ขอบเขต 1.3.1.1, 1.3.2.1, 1.3.3.1] [กระบวนการที่ 2.1 ตรวจสอบการเข้าสู่ระบบ (ตารางที่ 3.8 / รูปที่ 3.16)]
    ตรวจสอบชื่อผู้ใช้งานและรหัสผ่าน หากถูกต้องจะสร้าง Session เข้าสู่ระบบ
    """
    d = request.json or {}
    un = (d.get("username") or "").strip()
    pw = d.get("password") or ""
    u = q("SELECT * FROM users WHERE username=?", (un,), one=True)
    if not u or not check_password_hash(u["password"], pw):
        return err("Username หรือ Password ไม่ถูกต้อง", 401)
    session["uid"] = u["id"]
    return jsonify(user=pub(u))

@app.post("/api/logout")
def logout():
    """
    [ขอบเขต 1.3.1.1, 1.3.2.1] [กระบวนการที่ 2.1 ออกจากระบบ]
    เคลียร์ Session ของผู้ใช้งานออกจากระบบ
    """
    session.clear()
    return jsonify(ok=True)

@app.get("/api/me")
def me():
    """
    [ขอบเขต 1.3.2.1] ดึงข้อมูลส่วนตัวของผู้ใช้งานปัจจุบันที่ล็อกอินอยู่
    """
    u = q("SELECT * FROM users WHERE id=?", (session.get("uid"),), one=True)
    return jsonify(user=pub(u) if u else None)

@app.put("/api/me")
@auth()
def me_update():
    """
    [ขอบเขต 1.3.2.1] สมาชิกแก้ไขข้อมูลโปรไฟล์ส่วนตัว และเปลี่ยนรหัสผ่าน
    """
    d = request.json or {}
    fn = (d.get("fullname") or "").strip()
    em = (d.get("email") or "").strip().lower()
    bd = (d.get("birthdate") or "").strip()
    gd = d.get("gender")
    dh = d.get("diabetes_history")
    if not (fn and em and bd and gd and dh): return err("กรุณากรอกข้อมูลให้ครบ")
    if not EMAIL_RE.match(em): return err("รูปแบบอีเมลไม่ถูกต้อง")
    try:
        if dt.date.fromisoformat(bd) > dt.date.today(): raise ValueError
    except ValueError: return err("วันเกิดไม่ถูกต้อง")
    if gd not in GENDERS or dh not in HISTORY: return err("กรุณาเลือกเพศและประวัติโรคเบาหวานให้ถูกต้อง")
    
    dup = q("SELECT 1 FROM users WHERE email=? AND id!=?", (em, g.user["id"]), one=True)
    if dup: return err("อีเมลนี้ถูกใช้งานแล้ว")
    
    ex("UPDATE users SET fullname=?, email=?, birthdate=?, gender=?, diabetes_history=? WHERE id=?",
       (fn, em, bd, gd, dh, g.user["id"]))
    
    pw = d.get("password") or ""
    if pw:
        if len(pw) < 6: return err("รหัสผ่านอย่างน้อย 6 ตัวอักษร")
        if pw != d.get("confirm"): return err("รหัสผ่านใหม่และยืนยันไม่ตรงกัน")
        ex("UPDATE users SET password=? WHERE id=?", (generate_password_hash(pw), g.user["id"]))
        
    u = q("SELECT * FROM users WHERE id=?", (g.user["id"],), one=True)
    return jsonify(ok=True, message="บันทึกข้อมูลส่วนตัวสำเร็จ", user=pub(u))

def _h(t): return hashlib.sha256(t.encode()).hexdigest()

@app.post("/api/forgot")
def forgot():
    """
    [ขอบเขต 1.3.2.1] [กระบวนการที่ 2.2 ระบบลืมรหัสผ่าน (ตารางที่ 3.9 / รูปที่ 3.17)]
    ตรวจสอบอีเมลในระบบ สร้าง Secure Token แบบจำกัดเวลา 30 นาที และส่งลิงก์รีเซ็ตผ่านอีเมล
    """
    em = ((request.json or {}).get("email") or "").strip().lower()
    u = q("SELECT * FROM users WHERE email=?", (em,), one=True) if em else None
    if not u: return err("ไม่พบอีเมลในระบบ", 404)
    
    t = secrets.token_urlsafe(24) # สร้างสุ่มโทเค็นที่มีความปลอดภัยสูง
    exp = (dt.datetime.now() + dt.timedelta(minutes=30)).strftime("%Y-%m-%d %H:%M:%S")
    ex("UPDATE users SET reset_token=?, reset_expires=? WHERE id=?", (_h(t), exp, u["id"]))
    
    link = f"{APP_URL}/reset?token={t}&email={em}"
    html = f"""
    <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
      <h2 style="color: #2563eb;">เว็บแอปทำนายความเสี่ยงโรคเบาหวาน</h2>
      <p>สวัสดีคุณ <b>{u['fullname']}</b>,</p>
      <p>เราได้รับคำขอรีเซ็ตรหัสผ่านสำหรับบัญชีของท่าน กรุณากดปุ่มด้านล่างเพื่อตั้งรหัสผ่านใหม่ (ลิงก์มีอายุ 30 นาที):</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="{link}" style="background: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">ตั้งรหัสผ่านใหม่</a>
      </div>
      <p style="color: #64748b; font-size: 13px;">หากปุ่มด้านบนไม่ทำงาน สามารถคัดลอกลิงก์นี้ไปวางในเบราว์เซอร์ได้:<br><a href="{link}">{link}</a></p>
      <p style="color: #94a3b8; font-size: 12px; margin-top: 30px;">หากคุณไม่ได้เป็นผู้ร้องขอรีเซ็ตรหัสผ่าน สามารถละเว้นอีเมลฉบับนี้ได้อย่างปลอดภัย</p>
    </div>
    """
    try:
        m = mailer.send_mail(em, "รีเซ็ตรหัสผ่าน - เว็บแอปทำนายความเสี่ยงโรคเบาหวาน", html, f"ลิงก์ตั้งรหัสผ่านใหม่ (30 นาที): {link}")
    except mailer.MailError as e:
        print("[MAIL ERROR]", e)
        return jsonify(ok=True, message=f"ส่งอีเมลจริงไม่สำเร็จ ({e}) แต่สร้างลิงก์สำหรับรีเซ็ตให้แล้ว", dev_link=link)
        
    return jsonify(ok=True, message="ส่งอีเมลรีเซ็ตรหัสผ่านแล้ว กรุณาตรวจสอบกล่องจดหมาย", dev_link=link if m == "console" else None)

@app.post("/api/reset")
def reset():
    """
    [ขอบเขต 1.3.2.1] [กระบวนการที่ 2.2 บันทึกรหัสผ่านใหม่จากการรีเซ็ต (รูปที่ 3.17)]
    ตรวจสอบ Token และเวลาหมดอายุ แล้วอัปเดตรหัสผ่านใหม่ลงฐานข้อมูล
    """
    d = request.json or {}
    em = (d.get("email") or "").strip().lower()
    tok = d.get("token") or ""
    pw = d.get("password") or ""
    u = q("SELECT * FROM users WHERE email=?", (em,), one=True)
    if not u or not u["reset_token"] or not tok or not secrets.compare_digest(u["reset_token"], _h(tok)) or (u["reset_expires"] or "") < now():
        return err("ลิงก์รีเซ็ตไม่ถูกต้องหรือหมดอายุการใช้งานแล้ว")
    if len(pw) < 6: return err("รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร")
    ex("UPDATE users SET password=?, reset_token=NULL, reset_expires=NULL WHERE id=?", (generate_password_hash(pw), u["id"]))
    return jsonify(ok=True, message="รีเซ็ตรหัสผ่านใหม่สำเร็จ สามารถเข้าสู่ระบบได้ทันที")

# ==============================================================================
# กลุ่ม API ที่ 2: ระบบจัดการบทความและความรู้ (Article Knowledge Management)
# ขอบเขต: 1.3.1.3 (แอดมินจัดการความรู้), 1.3.2.2 (สมาชิกอ่านความรู้), 1.3.3.2 (ผู้เยี่ยมชมอ่านความรู้)
# กระบวนการ: 3.2 (จัดการข้อมูลความรู้ / รูปที่ 3.19), 6.1 (แสดงบทความ), 6.3 (ค้นหาบทความ)
# ==============================================================================

@app.get("/api/articles")
def articles():
    """
    [ขอบเขต 1.3.2.2, 1.3.3.2] [กระบวนการที่ 6.1 และ 6.3 ค้นหาบทความความรู้ (ตารางที่ 3.24, 3.27)]
    ดึงรายการบทความทั้งหมด พร้อมรองรับการค้นหาตามหัวข้อ (title) หรือหมวดหมู่ (category)
    """
    s = f"%{request.args.get('q','').strip()}%"
    return jsonify(rows(q("SELECT * FROM articles WHERE title LIKE ? OR category LIKE ? ORDER BY article_id DESC", (s, s))))

@app.get("/api/articles/<int:i>")
def article(i):
    """
    [ขอบเขต 1.3.2.2, 1.3.3.2] [กระบวนการที่ 6.1 แสดงรายละเอียดบทความฉบับเต็ม]
    """
    a = q("SELECT * FROM articles WHERE article_id=?", (i,), one=True)
    return jsonify(dict(a)) if a else err("ไม่พบข้อมูลบทความ", 404)

@app.post("/api/articles")
@auth("admin")
def art_add():
    """
    [ขอบเขต 1.3.1.3] [กระบวนการที่ 3.2 เพิ่มข้อมูลความรู้ (ตารางที่ 3.16 / รูปที่ 3.19)]
    """
    d = request.json or {}
    if not (d.get("title") or "").strip(): return err("กรุณากรอกหัวข้อเรื่อง")
    i = ex("INSERT INTO articles(imagepath,title,category,content,createdate) VALUES(?,?,?,?,?)", 
           (d.get("imagepath"), d["title"], d.get("category"), d.get("content"), now()))
    return jsonify(ok=True, message="เพิ่มบทความความรู้สำเร็จ", id=i)

@app.put("/api/articles/<int:i>")
@auth("admin")
def art_edit(i):
    """
    [ขอบเขต 1.3.1.3] [กระบวนการที่ 3.2 แก้ไขข้อมูลความรู้ (ตารางที่ 3.17 / รูปที่ 3.19)]
    """
    d = request.json or {}
    ex("UPDATE articles SET imagepath=?,title=?,category=?,content=? WHERE article_id=?", 
       (d.get("imagepath"), d.get("title"), d.get("category"), d.get("content"), i))
    return jsonify(ok=True, message="แก้ไขบทความความรู้สำเร็จ")

@app.delete("/api/articles/<int:i>")
@auth("admin")
def art_del(i):
    """
    [ขอบเขต 1.3.1.3] [กระบวนการที่ 3.2 ลบข้อมูลความรู้ (ตารางที่ 3.18 / รูปที่ 3.19)]
    """
    ex("DELETE FROM articles WHERE article_id=?", (i,))
    return jsonify(ok=True, message="ลบบทความเรียบร้อยแล้ว")

MAGIC = ((b"\xff\xd8\xff", "jpg", "image/jpeg"), (b"\x89PNG\r\n\x1a\n", "png", "image/png"), (b"GIF8", "gif", "image/gif"))
@app.post("/api/upload-image")
@auth("admin")
def upload_image():
    """
    [ขอบเขต 1.3.1.3] อัปโหลดไฟล์รูปภาพประกอบบทความความรู้ (ตรวจสอบขนาดไม่เกิน 3MB และบันทึกลงฐานข้อมูลด้วยเพื่อป้องกันรูปหายบน Render)
    """
    f = request.files.get("file")
    raw = f.read(3 * 1024 * 1024 + 1) if f else b""
    if not raw or len(raw) > 3 * 1024 * 1024: return err("ไฟล์รูปภาพต้องมีขนาดไม่เกิน 3 MB")
    hit = next(((e, mtype) for m, e, mtype in MAGIC if raw.startswith(m)), None)
    if not hit and raw[:4] == b"RIFF" and raw[8:12] == b"WEBP":
        hit = ("webp", "image/webp")
    if not hit: return err("รองรับเฉพาะไฟล์รูปภาพนามสกุล JPG, PNG, GIF, WEBP เท่านั้น")
    ext, mime = hit
    n = f"{secrets.token_hex(8)}.{ext}"
    with open(os.path.join(DATA, "images", n), "wb") as img_f:
        img_f.write(raw)
    ex("INSERT INTO images(filename, content_type, data, createdate) VALUES(?,?,?,?)", (n, mime, raw, now()))
    return jsonify(url=f"/api/images/{n}")

@app.get("/api/images/<name>")
def get_image(name):
    """ส่งไฟล์รูปภาพประกอบบทความความรู้ (ตรวจสอบจากดิสก์, seed_data และฐานข้อมูล Supabase/SQLite)"""
    safe = os.path.basename(name)
    for d in (os.path.join(DATA, "images"), os.path.join(BASE, "seed_data", "images"), os.path.join(BASE, "data", "images")):
        if os.path.exists(os.path.join(d, safe)):
            return send_from_directory(d, safe)
    row = q("SELECT content_type, data FROM images WHERE filename=?", (safe,), one=True)
    if row:
        return Response(bytes(row["data"]), mimetype=row["content_type"] or "image/jpeg")
    return err("ไม่พบรูปภาพ", 404)

# ==============================================================================
# กลุ่ม API ที่ 3: ระบบจัดการผู้ใช้งาน (User Management for Admin)
# ขอบเขต: 1.3.1.2 (เพิ่ม, ลบ, แก้ไข, ค้นหา, ตรวจสอบข้อมูลผู้ใช้งาน)
# กระบวนการ: 3.1 (จัดการข้อมูลผู้ใช้งาน / ตารางที่ 3.10 - 3.14 / รูปที่ 3.18)
# ==============================================================================

@app.get("/api/users")
@auth("admin")
def users():
    """
    [ขอบเขต 1.3.1.2] [กระบวนการที่ 3.1 ค้นหาและแสดงรายการข้อมูลผู้ใช้งาน (ตารางที่ 3.10)]
    ค้นหาผู้ใช้งานตาม username, ชื่อ-นามสกุล หรือรหัสประจำตัว (ID)
    """
    s = f"%{request.args.get('q','').strip()}%"
    return jsonify([pub(u) for u in q("SELECT * FROM users WHERE username LIKE ? OR fullname LIKE ? OR CAST(id AS TEXT) LIKE ? ORDER BY id", (s, s, s))])

@app.post("/api/users")
@auth("admin")
def user_add():
    """
    [ขอบเขต 1.3.1.2] [กระบวนการที่ 3.1 เพิ่มข้อมูลผู้ใช้งานโดยผู้ดูแลระบบ (ตารางที่ 3.11 / รูปที่ 3.18)]
    """
    d = request.json or {}
    fn = (d.get("fullname") or "").strip()
    un = (d.get("username") or "").strip()
    pw = d.get("password") or ""
    em = (d.get("email") or "").strip().lower()
    bd = (d.get("birthdate") or "").strip()
    gd = d.get("gender")
    dh = d.get("diabetes_history")
    role = "admin" if d.get("role") == "admin" else "user"
    if not (fn and un and em and bd and gd and dh) or len(pw) < 6:
        return err("กรุณากรอกข้อมูลให้ครบ (รหัสผ่านอย่างน้อย 6 ตัวอักษร)")
    if not EMAIL_RE.match(em): return err("รูปแบบอีเมลไม่ถูกต้อง")
    try:
        if dt.date.fromisoformat(bd) > dt.date.today(): raise ValueError
    except ValueError: return err("วันเกิดไม่ถูกต้อง")
    if gd not in GENDERS or dh not in HISTORY: return err("กรุณาเลือกเพศและประวัติโรคเบาหวานให้ถูกต้อง")
    if q("SELECT 1 FROM users WHERE username=?", (un,), one=True): return err("username ซ้ำกับในระบบ")
    if q("SELECT 1 FROM users WHERE email=?", (em,), one=True): return err("อีเมลนี้ถูกใช้งานแล้ว")
    i = ex("INSERT INTO users(username,fullname,password,birthdate,email,gender,diabetes_history,role,createdate) VALUES(?,?,?,?,?,?,?,?,?)",
           (un, fn, generate_password_hash(pw), bd, em, gd, dh, role, now()))
    return jsonify(ok=True, message="เพิ่มผู้ใช้งานสำเร็จ", id=i)

@app.put("/api/users/<int:i>")
@auth("admin")
def user_edit(i):
    """
    [ขอบเขต 1.3.1.2] [กระบวนการที่ 3.1 แก้ไขข้อมูลผู้ใช้งาน (ตารางที่ 3.12 / รูปที่ 3.18)]
    """
    d = request.json or {}
    ex("UPDATE users SET fullname=?,email=?,birthdate=?,gender=?,diabetes_history=?,role=? WHERE id=?", 
       (d.get("fullname"), (d.get("email") or "").strip().lower() or None, d.get("birthdate"), d.get("gender"), d.get("diabetes_history"), "admin" if d.get("role") == "admin" else "user", i))
    if d.get("password"):
        if len(d["password"]) < 6: return err("รหัสผ่านใหม่อย่างน้อย 6 ตัวอักษร")
        ex("UPDATE users SET password=? WHERE id=?", (generate_password_hash(d["password"]), i))
    return jsonify(ok=True, message="แก้ไขข้อมูลผู้ใช้งานสำเร็จ")

@app.delete("/api/users/<int:i>")
@auth("admin")
def user_del(i):
    """
    [ขอบเขต 1.3.1.2] [กระบวนการที่ 3.1 ลบข้อมูลผู้ใช้งาน (ตารางที่ 3.13 / รูปที่ 3.18)]
    ลบข้อมูลผู้ใช้งานและประวัติการประเมินของผู้ใช้นั้น (Cascade Delete)
    """
    if i == g.user["id"]: return err("ไม่สามารถลบบัญชีของตนเองได้")
    ex("DELETE FROM predictions WHERE user_id=?", (i,))
    ex("DELETE FROM users WHERE id=?", (i,))
    return jsonify(ok=True, message="ลบข้อมูลผู้ใช้งานสำเร็จ")

# ==============================================================================
# กลุ่ม API ที่ 4: ระบบรายงานสถิติและ Dashboard (Dashboard Statistics)
# ขอบเขต: 1.3.1.5 (แสดงสถิติจำนวนสมาชิก, ชุดข้อมูล, แบบจำลอง, ประวัติการประเมิน)
# กระบวนการ: 7.0 (ระบบแสดงผลสถิติและภาพรวม / ตารางที่ 3.28 - 3.30 / รูปที่ 3.28)
# ==============================================================================

@app.get("/api/dashboard")
@auth("admin")
def dashboard():
    """
    [ขอบเขต 1.3.1.5] [กระบวนการที่ 7.0 สรุปผลสถิติระบบทั้งหมด]
    รายงานจำนวนสมาชิก, ไฟล์ชุดข้อมูล, ระเบียนข้อมูลรวม, แบบจำลอง, จำนวนครั้งที่ประเมิน,
    แบบจำลองที่เปิดใช้งาน, สัดส่วนผลความเสี่ยง (ปกติ/มีความเสี่ยง),
    แนวโน้มการประเมินรายวัน และประวัติการประเมินล่าสุด 5 รายการ
    """
    c = lambda t: int(q(f"SELECT COUNT(*) n FROM {t}", one=True)["n"] or 0)
    recs = int(q("SELECT COALESCE(SUM(rows),0) n FROM datasets", one=True)["n"] or 0)

    # ข้อมูลแบบจำลองที่เปิดใช้งานอยู่ปัจจุบัน (Active Model)
    am = q("SELECT id, name, accuracy, auc FROM models WHERE is_active=1 ORDER BY id DESC LIMIT 1", one=True)
    active_model = dict(am) if am else None

    # สัดส่วนผลลัพธ์การประเมินทั้งหมด (ปกติ vs มีความเสี่ยง) สำหรับ Doughnut Chart
    normal_cnt = int(q("SELECT COUNT(*) n FROM predictions WHERE result='ปกติ'", one=True)["n"] or 0)
    risk_cnt = int(q("SELECT COUNT(*) n FROM predictions WHERE result!='ปกติ'", one=True)["n"] or 0)

    # สถิติจำนวนครั้งการประเมินแยกตามวันที่ สำหรับ Line Chart
    daily_rows = rows(q("""
        SELECT SUBSTR(createdate, 1, 10) AS date,
               COUNT(*) AS total,
               SUM(CASE WHEN result='ปกติ' THEN 1 ELSE 0 END) AS normal,
               SUM(CASE WHEN result!='ปกติ' THEN 1 ELSE 0 END) AS risk
        FROM predictions
        WHERE createdate IS NOT NULL AND LENGTH(createdate) >= 10
        GROUP BY SUBSTR(createdate, 1, 10)
        ORDER BY date ASC
    """))
    daily_map = {
        r["date"]: {
            "date": r["date"],
            "total": int(r["total"] or 0),
            "normal": int(r["normal"] or 0),
            "risk": int(r["risk"] or 0),
        }
        for r in daily_rows
    }
    today = dt.date.today()
    recent_dates = [(today - dt.timedelta(days=i)).strftime("%Y-%m-%d") for i in range(6, -1, -1)]
    # รวมวันที่ย้อนหลัง 7 วันล่าสุดเข้ากับวันที่เคยมีประวัติจริง (สูงสุด 10 จุดล่าสุด) เพื่อให้กราฟแสดงข้อมูลจริงครบถ้วน
    all_dates = sorted(set(recent_dates) | set(daily_map.keys()))[-10:]
    daily_trend = [
        daily_map.get(d, {"date": d, "total": 0, "normal": 0, "risk": 0})
        for d in all_dates
    ]

    # ประวัติการประเมินล่าสุด 5 รายการ สำหรับตาราง Recent Activity
    recent_predictions = rows(q("""
        SELECT p.id, p.user_id, COALESCE(u.username, '-') AS username,
               COALESCE(u.fullname, 'ไม่ระบุ') AS fullname,
               COALESCE(m.name, 'Logistic Regression') AS model_name,
               p.probability, p.result, p.createdate
        FROM predictions p
        LEFT JOIN users u ON p.user_id = u.id
        LEFT JOIN models m ON p.model_id = m.id
        ORDER BY p.id DESC
        LIMIT 5
    """))

    return jsonify(
        members=c("users"),
        datasets=c("datasets"),
        records=recs,
        models=c("models"),
        predictions=c("predictions"),
        active_model=active_model,
        risk_summary={"normal": normal_cnt, "risk": risk_cnt},
        daily_trend=daily_trend,
        recent_predictions=recent_predictions,
    )

# ==============================================================================
# กลุ่ม API ที่ 5: ระบบจัดการชุดข้อมูล (Dataset Management)
# ขอบเขต: 1.3.4.2 (ชุดข้อมูล BRFSS 2015 70,692 แถว มีคอลัมน์เป้าหมาย Diabetes_binary)
# กระบวนการ: 4.0 (การนำเข้าและจัดเตรียมข้อมูลสำหรับสร้างแบบจำลอง)
# ==============================================================================

@app.get("/api/datasets")
@auth("admin")
def ds_list():
    """
    [ขอบเขต 1.3.1.4] แสดงรายการชุดข้อมูลทั้งหมดที่อัปโหลดไว้ในระบบ
    """
    return jsonify(rows(q("SELECT id,filename,rows,cols,columns,createdate FROM datasets ORDER BY id DESC")))

@app.post("/api/datasets")
@auth("admin")
def ds_up():
    """
    [ขอบเขต 1.3.4.2] อัปโหลดไฟล์ชุดข้อมูล CSV เข้าสู่ระบบ ตรวจสอบคอลัมน์ Diabetes_binary และจำนวนแถว
    """
    f = request.files.get("file")
    if not f or not f.filename.lower().endswith(".csv"): return err("กรุณาเลือกไฟล์นามสกุล .csv")
    p = os.path.join(DATA, f"{secrets.token_hex(4)}_{os.path.basename(f.filename)}")
    f.save(p)
    try: 
        df = pd.read_csv(p)
    except Exception: 
        os.remove(p)
        return err("ไม่สามารถอ่านโครงสร้างไฟล์ CSV ได้")
    if TARGET not in df.columns or len(df) < 100: 
        os.remove(p)
        return err(f"ไฟล์ชุดข้อมูลต้องมีคอลัมน์เป้าหมาย '{TARGET}' และมีข้อมูลอย่างน้อย 100 แถว")
    i = ex("INSERT INTO datasets(filename,path,rows,cols,columns,createdate) VALUES(?,?,?,?,?,?)", 
           (f.filename, p, len(df), df.shape[1], json.dumps(list(df.columns)), now()))
    return jsonify(ok=True, message="อัปโหลดชุดข้อมูลสำเร็จ", id=i)

@app.delete("/api/datasets/<int:i>")
@auth("admin")
def ds_del(i):
    """
    [ขอบเขต 1.3.1.4] ลบชุดข้อมูลและไฟล์ CSV ออกจากเซิร์ฟเวอร์
    """
    d = q("SELECT path FROM datasets WHERE id=?", (i,), one=True)
    if d and d["path"]:
        p = resolve_data_path(d["path"])
        if p and os.path.exists(p): os.remove(p)
    ex("DELETE FROM datasets WHERE id=?", (i,))
    return jsonify(ok=True, message="ลบชุดข้อมูลเรียบร้อยแล้ว")

# ==============================================================================
# กลุ่ม API ที่ 6: การฝึก ทดสอบ และเปิดใช้งานแบบจำลอง (Machine Learning Pipeline)
# ขอบเขต: 1.3.1.4, 1.3.4.2, 1.3.4.4, 1.3.4.5
# กระบวนการ: 4.1 (5-Fold CV), 4.2 (สร้างแบบจำลอง), 4.3 (ทดสอบประสิทธิภาพและเปิดใช้งาน)
# ทฤษฎีและสมการตามบทที่ 2:
#   สมการซิกมอยด์: P(y=1) = 1 / (1 + e^-z)
#   สมการ Logit:   z = β0 + Σ βi * xi
#   ตัวชี้วัด: Accuracy, Precision, Recall, F1-score, ROC-AUC
# ==============================================================================

def sigmoid(z):
    """
    ฟังก์ชันซิกมอยด์ (Sigmoid Activation Function): แปลงค่า z (-∞ ถึง +∞) ให้เป็นค่าความน่าจะเป็น 0.00 ถึง 1.00
    ตามสูตรในบทที่ 2 หัวข้อ 2.2.3: P(y=1) = 1 / (1 + e^-z)
    """
    return 1 / (1 + np.exp(-z))

def smote(X, y):
    """
    เทคนิคสังเคราะห์ข้อมูลคลาสส่วนน้อย (Synthetic Minority Over-sampling Technique)
    เพื่อแก้ปัญหาความไม่สมดุลของข้อมูล (Class Imbalance) ตามระเบียบวิธีวิจัย
    """
    y = np.asarray(y)
    mi = 1 if y.sum() < len(y) - y.sum() else 0
    Xm = X[y == mi]
    need = int((y != mi).sum() - len(Xm))
    if need <= 0 or len(Xm) < 6: return X, y
    idx = NearestNeighbors(n_neighbors=6).fit(Xm).kneighbors(Xm, return_distance=False)[:, 1:]
    r = np.random.default_rng(42)
    i = r.integers(0, len(Xm), need)
    j = idx[i, r.integers(0, 5, need)]
    return np.vstack([X, Xm[i] + r.random((need, 1)) * (Xm[j] - Xm[i])]), np.concatenate([y, np.full(need, mi)])

def metrics(X, y, w, b):
    """
    [ขอบเขต 1.3.1.4] คำนวณตัวชี้วัดประสิทธิภาพของแบบจำลองจาก Confusion Matrix:
    - Accuracy = (TP + TN) / (TP + TN + FP + FN)
    - Precision = TP / (TP + FP)
    - Recall = TP / (TP + FN)
    - F1-Score = 2 * (Precision * Recall) / (Precision + Recall)
    - ROC-AUC = Area under the ROC Curve
    """
    p = sigmoid(np.asarray(X, float) @ np.asarray(w) + b)
    yp = (p >= 0.5).astype(int) # ตัดสินผลด้วยเกณฑ์ Threshold P >= 0.50
    y = np.asarray(y)
    tp = int(((yp == 1) & (y == 1)).sum())
    tn = int(((yp == 0) & (y == 0)).sum())
    fp = int(((yp == 1) & (y == 0)).sum())
    fn = int(((yp == 0) & (y == 1)).sum())
    return dict(
        accuracy=accuracy_score(y, yp),
        precision=precision_score(y, yp, zero_division=0),
        recall=recall_score(y, yp, zero_division=0),
        f1=f1_score(y, yp, zero_division=0),
        auc=roc_auc_score(y, p) if len(set(y)) > 1 else None,
        tp=tp, tn=tn, fp=fp, fn=fn
    )

@app.post("/api/models/train")
@auth("admin")
def train():
    """
    [ขอบเขต 1.3.1.4, 1.3.4.4, 1.3.4.5] [กระบวนการที่ 4.1 และ 4.2 ฝึกและบันทึกโมเดล (ตารางที่ 3.19, 3.20 / รูปที่ 3.20, 3.21)]
    ขั้นตอนการประมวลผล:
      1. ดึงชุดข้อมูล CSV ที่แอดมินเลือก
      2. แบ่งข้อมูล Train 80% / Test 20% (ขอบเขต 1.3.4.5) แบบแบ่งแยกตามสัดส่วนคลาส (Stratified)
      3. ทำ 5-Fold Cross-validation บนชุดฝึก เพื่อประเมินเสถียรภาพของแบบจำลอง (Process 4.1)
      4. ฝึก Logistic Regression เต็มรูปแบบ และแปลงสัมประสิทธิ์น้ำหนัก βi และ β0 กลับเป็น Raw Scale
      5. ประเมินประสิทธิภาพบนชุดทดสอบ Test Set (Accuracy, Precision, Recall, F1, ROC-AUC)
      6. บันทึกผลลัพธ์และชุดทดสอบลงตาราง models (Process 4.2)
    """
    d = request.json or {}
    ds = q("SELECT * FROM datasets WHERE id=?", (d.get("dataset_id"),), one=True)
    if not ds: return err("กรุณาเลือกชุดข้อมูล")
    feats = d.get("features") or []
    k = int(d.get("k") or 5)            # K-Fold Cross Validation (ค่ามาตรฐาน = 5 ตามขอบเขต 1.3.4.5)
    ts = float(d.get("test_size") or 0.2) # Test Split (ค่ามาตรฐาน = 0.2 หรือ 20% ตามขอบเขต 1.3.4.5)
    sm = bool(d.get("smote"))
    
    p = resolve_data_path(ds["path"])
    if not p or not os.path.exists(p): return err("ไม่พบไฟล์ชุดข้อมูลบนเซิร์ฟเวอร์")
    df = pd.read_csv(p)
    miss = [f for f in feats if f not in df.columns]
    if not feats or miss: return err("เลือกตัวแปรไม่ถูกต้องหรือไม่มีในชุดข้อมูล: " + ", ".join(miss))
    if not (0.05 <= ts <= 0.5) or not (2 <= k <= 10): return err("ค่า Test Split ต้องอยู่ในช่วง 5–50% และ K ต้องอยู่ในช่วง 2–10")
    
    # สกัดตัวแปรคุณลักษณะ (X) และตัวแปรเป้าหมาย (y)
    df = df[feats + [TARGET]].dropna()
    X, y = df[feats].astype(float), df[TARGET].astype(int)
    
    # แบ่งชุดข้อมูลแบบ Stratified Train / Test Split 80:20 (ขอบเขต 1.3.4.5)
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=ts, stratify=y, random_state=42)
    
    def fit(Xa, ya):
        """ฟังก์ชันย่อยสำหรับปรับมาตรฐานและฝึกแบบจำลอง Logistic Regression"""
        sc = StandardScaler().fit(Xa)
        Xs, ys = sc.transform(Xa), np.asarray(ya)
        if sm: Xs, ys = smote(Xs, ys)
        clf = LogisticRegression(max_iter=2000, tol=1e-4).fit(Xs, ys)
        return sc, clf
        
    def raw(sc, m):
        """แปลงค่าน้ำหนักสัมประสิทธิ์กลับเป็นค่าบนข้อมูลดิบ เพื่อใช้ในสมการ z = β0 + Σ βi * xi ตามบทที่ 2"""
        w = m.coef_[0] / sc.scale_
        b0 = float(m.intercept_[0] - np.sum(w * sc.mean_))
        return w, b0
        
    # ดำเนินการ 5-Fold Stratified Cross-validation บนชุดฝึก (ขอบเขต 1.3.4.5 / กระบวนการ 4.1)
    cv = []
    for a, b in StratifiedKFold(k, shuffle=True, random_state=42).split(Xtr, ytr):
        sc, m = fit(Xtr.iloc[a], ytr.iloc[a])
        w, b0 = raw(sc, m)
        cv.append(metrics(Xtr.iloc[b], ytr.iloc[b], w, b0)["accuracy"])
        
    # ฝึกแบบจำลองสุดท้ายบนชุดฝึกทั้งหมด (Full Train Set)
    sc, m = fit(Xtr, ytr)
    w, b0 = raw(sc, m)
    
    # ประเมินประสิทธิภาพบนชุดทดสอบที่ไม่เคยเห็นมาก่อน (Unseen Test Set 20%)
    mt = metrics(Xte, yte, w, b0)
    
    # คำนวณเปอร์เซ็นไทล์ของคะแนนความเสี่ยง (Empirical Distribution) สำหรับใช้จัดระดับความเสี่ยง
    rq = np.percentile(sigmoid(X.to_numpy(float) @ w + b0), np.arange(101)).tolist()
    
    # บันทึกข้อมูลแบบจำลองลงตาราง models (Process 4.2 / ตารางที่ 3.20)
    mid = ex(
        "INSERT INTO models(name,dataset_id,algorithm,features,weights,intercept,test_size,k,smote,accuracy,precision,recall,f1,auc,cv,risk_q,createdate) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
        ("", ds["id"], "Logistic Regression", json.dumps(feats), json.dumps(list(map(float, w))), b0, ts, k, int(sm), mt["accuracy"], mt["precision"], mt["recall"], mt["f1"], mt["auc"], float(np.mean(cv)), json.dumps(rq), now())
    )
    
    # บันทึกชุดทดสอบแยกเป็นไฟล์ CSV และเก็บสำรองลงฐานข้อมูลเพื่อรองรับการกดทดสอบซ้ำ (Process 4.3)
    tp = os.path.join(DATA, f"model_{mid}_test.csv")
    test_df = pd.concat([Xte, yte], axis=1)
    test_csv_text = test_df.to_csv(index=False)
    test_df.to_csv(tp, index=False)
    ex("UPDATE models SET name=?, test_path=?, test_csv=? WHERE id=?", (f"LogReg #{mid}" + (" +SMOTE" if sm else ""), tp, test_csv_text, mid))
    
    return jsonify(ok=True, message="ฝึกแบบจำลองสำเร็จ", id=mid, **mt, cv=float(np.mean(cv)), cv_folds=cv)

@app.get("/api/models")
@auth("admin")
def models():
    """
    [ขอบเขต 1.3.1.4] [กระบวนการที่ 4.3 แสดงรายการแบบจำลองทั้งหมดพร้อมสถิติประสิทธิภาพ (ตารางที่ 3.22)]
    """
    return jsonify(rows(q("SELECT id,name,dataset_id,algorithm,features,test_size,k,smote,accuracy,precision,recall,f1,auc,cv,is_active,createdate FROM models ORDER BY id DESC")))

@app.post("/api/models/<int:i>/test")
@auth("admin")
def model_test(i):
    """
    [ขอบเขต 1.3.1.4] [กระบวนการที่ 4.3 ทดสอบประสิทธิภาพแบบจำลองซ้ำบนชุดทดสอบ Test Set (รูปที่ 3.22)]
    ส่งคืนค่า Accuracy, Precision, Recall, F1, ROC-AUC และ Confusion Matrix (TP, TN, FP, FN)
    """
    m = q("SELECT * FROM models WHERE id=?", (i,), one=True)
    if not m: return err("ไม่พบแบบจำลอง", 404)
    tp = resolve_data_path(m["test_path"])
    if tp and os.path.exists(tp):
        t = pd.read_csv(tp)
    elif m["test_csv"]:
        t = pd.read_csv(io.StringIO(m["test_csv"]))
    else:
        return err("ไม่พบไฟล์ชุดทดสอบของแบบจำลองนี้", 404)
    f = json.loads(m["features"])
    return jsonify(metrics(t[f], t[TARGET], json.loads(m["weights"]), m["intercept"]) | {"n_test": len(t)})

@app.post("/api/models/<int:i>/activate")
@auth("admin")
def activate(i):
    """
    [ขอบเขต 1.3.4.4] [กระบวนการที่ 4.3 เปิดใช้งานแบบจำลอง (Active Model Deployment)]
    ตั้งค่าให้โมเดลที่เลือกเป็นโมเดลหลักที่จะถูกเรียกใช้ในหน้าทำนายความเสี่ยงโรคเบาหวานของสมาชิก
    ตรวจสอบว่าต้องใช้ 11 ตัวแปรตามแบบฟอร์มประเมิน (ขอบเขต 1.3.2.3)
    """
    m = q("SELECT features FROM models WHERE id=?", (i,), one=True)
    if not m: return err("ไม่พบข้อมูลแบบจำลอง", 404)
    if not set(json.loads(m["features"])) <= set(FEATURES11): 
        return err("โมเดลนี้ใช้ตัวแปรนอกเหนือจาก 11 ตัวแปรของแบบฟอร์มประเมิน จึงไม่สามารถนำไปใช้ทำนายจริงได้")
    ex("UPDATE models SET is_active=0")
    ex("UPDATE models SET is_active=1 WHERE id=?", (i,))
    return jsonify(ok=True, message="เปิดใช้งานแบบจำลองสำหรับการทำนายเรียบร้อยแล้ว")

@app.delete("/api/models/<int:i>")
@auth("admin")
def model_del(i):
    """
    [ขอบเขต 1.3.1.4] ลบแบบจำลอง ไฟล์ชุดทดสอบ และประวัติการทำนายที่เกี่ยวข้อง
    """
    m = q("SELECT test_path FROM models WHERE id=?", (i,), one=True)
    if m and m["test_path"]:
        tp = resolve_data_path(m["test_path"])
        if tp and os.path.exists(tp):
            try: os.remove(tp)
            except Exception: pass
    ex("DELETE FROM predictions WHERE model_id=?", (i,))
    ex("DELETE FROM models WHERE id=?", (i,))
    return jsonify(ok=True, message="ลบแบบจำลองเรียบร้อยแล้ว")

# ==============================================================================
# กลุ่ม API ที่ 7: ระบบทำนายความเสี่ยงโรคเบาหวาน (Prediction & Health Advisory)
# ขอบเขต: 1.3.2.3, 1.3.2.4, 1.3.2.5, 1.3.2.6, 1.3.2.7, 1.3.4.1, 1.3.4.3
# กระบวนการ: 5.0 (ระบบทำนายความเสี่ยงโรคเบาหวาน / ตารางที่ 3.23 / รูปที่ 3.23, 3.24)
# ==============================================================================

BIN = ["HighBP","HighChol","CholCheck","Stroke","HeartDiseaseorAttack","PhysActivity","DiffWalk"]

def advice(x, risk):
    """
    [ขอบเขต 1.3.2.6] ระบบให้คำแนะนำการปฏิบัติตนและการดูแลสุขภาพเฉพาะบุคคล
    สร้างคำแนะนำเชิงป้องกันตามค่าตัวแปรสุขภาพของผู้ใช้งาน (เช่น BMI, ความดัน, การออกกำลังกาย)
    """
    t = []
    if risk:
        t.append("ผลประเมินอยู่ในกลุ่มมีความเสี่ยง ควรไปตรวจระดับน้ำตาลในเลือดกับสถานพยาบาลเพื่อยืนยันผล")
    else:
        t.append("ผลประเมินอยู่ในกลุ่มปกติ ควรรักษาพฤติกรรมสุขภาพที่ดีและตรวจสุขภาพประจำปี")
    if x["BMI"] >= 25:
        t.append("ดัชนีมวลกายสูงกว่าเกณฑ์ ควรควบคุมอาหารและลดน้ำหนักอย่างค่อยเป็นค่อยไป")
    if not x["PhysActivity"]:
        t.append("ควรออกกำลังกายระดับปานกลางอย่างน้อย 150 นาทีต่อสัปดาห์")
    if x["HighBP"]:
        t.append("ควบคุมความดันโลหิต ลดอาหารเค็ม และติดตามค่าความดันสม่ำเสมอ")
    if x["HighChol"] or not x["CholCheck"]:
        t.append("ควรตรวจและควบคุมระดับคอเลสเตอรอล ลดอาหารไขมันสูง")
    if x["GenHlth"] >= 4 or x["PhysHlth"] >= 10:
        t.append("สุขภาพโดยรวมไม่ดีนัก แนะนำให้ปรึกษาแพทย์เพื่อประเมินสุขภาพเพิ่มเติม")
    if x["HeartDiseaseorAttack"] or x["Stroke"]:
        t.append("มีประวัติโรคหัวใจ/หลอดเลือดสมอง ควรติดตามการรักษากับแพทย์อย่างต่อเนื่อง")
    t.append("ผลนี้เป็นการประเมินเบื้องต้นด้วยแบบจำลองทางสถิติ ไม่ใช่การวินิจฉัยทางการแพทย์")
    return t

@app.post("/api/predict")
@auth()
def predict():
    """
    [ขอบเขต 1.3.2.3, 1.3.2.4, 1.3.2.5, 1.3.2.6, 1.3.4.1, 1.3.4.2, 1.3.4.3]
    [กระบวนการที่ 5.0 ทำนายความเสี่ยงโรคเบาหวาน (ตารางที่ 3.23 / รูปที่ 3.23)]
    ขั้นตอนการประมวลผล:
      1. ตรวจสอบว่ามีโมเดลที่เปิดใช้งาน (is_active = 1) หรือไม่
      2. ตรวจสอบความถูกต้องของข้อมูล 11 ปัจจัยสุขภาพที่ส่งเข้ามา (ขอบเขต 1.3.2.3)
      3. คำนวณค่า Logit: z = β0 + Σ βi * xi
      4. คำนวณค่าความน่าจะเป็น: P(y=1) = 1 / (1 + e^-z) (ขอบเขต 1.3.2.5)
      5. จำแนกผลลัพธ์ 2 ระดับด้วยเกณฑ์ Threshold P >= 0.50 (ขอบเขต 1.3.4.1):
         - P >= 0.50: "มีความเสี่ยง" (Prediabetes / Diabetes)
         - P < 0.50:  "ปกติ" (No Diabetes)
      6. สร้างคำแนะนำสุขภาพ (ขอบเขต 1.3.2.6)
      7. บันทึกผลลัพธ์ลงตาราง predictions (ขอบเขต 1.3.4.3) เพื่อนำไปแสดงในประวัติและ Dashboard
    """
    m = q("SELECT * FROM models WHERE is_active=1", one=True)
    if not m: return err("ยังไม่มีแบบจำลองที่เปิดใช้งาน กรุณาติดต่อผู้ดูแลระบบ", 503)
    
    d = request.json or {}
    x = {}
    try:
        for f in FEATURES11: x[f] = float(d[f])
    except (KeyError, TypeError, ValueError):
        return err("กรุณากรอกข้อมูลสุขภาพให้ครบถ้วนและถูกต้องตามรูปแบบ")
        
    # ตรวจสอบขอบเขตค่าของตัวแปรตามเกณฑ์ทางการแพทย์และชุดข้อมูล BRFSS
    ok = (all(x[f] in (0, 1) for f in BIN) and 
          12 <= x["BMI"] <= 98 and 
          1 <= x["GenHlth"] <= 5 and 
          0 <= x["PhysHlth"] <= 30 and 
          1 <= x["Age"] <= 13)
    if not ok: return err("ข้อมูลสุขภาพบางค่าอยู่นอกช่วงที่กำหนด")
    
    # โหลดค่าน้ำหนักสัมประสิทธิ์ของโมเดล
    feats = json.loads(m["features"])
    w = json.loads(m["weights"])
    intercept = m["intercept"]
    
    # คำนวณสมการถดถอยโลจิสติก (บทที่ 2)
    z = sum(wi * x[f] for wi, f in zip(w, feats)) + intercept
    p = float(sigmoid(z)) # ค่าความน่าจะเป็น Probability Score (0.00 – 1.00)
    
    # เกณฑ์ตัดสินความเสี่ยง Threshold P >= 0.50 (ขอบเขต 1.3.4.1)
    risk = p >= 0.50
    res = "มีความเสี่ยง" if risk else "ปกติ"
    
    # คำนวณ Risk Score (%) เปรียบเทียบกับกลุ่มประชากรตัวอย่าง
    rq = json.loads(m["risk_q"] or "[]")
    score = int(np.clip(np.searchsorted(rq, p, side="right") - 1, 0, 100)) if rq else round(p * 100)
    
    # บันทึกผลการประเมินลงตาราง predictions (ขอบเขต 1.3.4.3 / กระบวนการ 5.0)
    pid = ex(
        "INSERT INTO predictions(user_id,model_id,inputs,probability,result,createdate) VALUES(?,?,?,?,?,?)",
        (g.user["id"], m["id"], json.dumps(x), p, res, now())
    )
    
    return jsonify(
        id=pid,
        createdate=now(),
        model=m["name"],
        probability=p,
        risk_score=score,
        result=res,
        label="Prediabetes / Diabetes" if risk else "No Diabetes",
        advice=advice(x, risk)
    )

@app.get("/api/predictions")
@auth()
def history():
    """
    [ขอบเขต 1.3.2.7] [กระบวนการที่ 5.0 แสดงประวัติการประเมินความเสี่ยงย้อนหลัง (รูปที่ 3.24)]
    ดึงประวัติการประเมินของผู้ใช้งาน พร้อมรองรับการค้นหาอัจฉริยะ (Smart Search)
    หากเป็นผู้ดูแลระบบและระบุ ?all=1 จะสามารถดูประวัติการประเมินทั้งหมดในระบบได้
    """
    q_str = f"%{request.args.get('q', '').strip()}%"
    show_all = request.args.get("all") == "1" and g.user["role"] == "admin"
    if show_all:
        sql = """
        SELECT p.id, p.user_id, COALESCE(u.username, '-') AS username,
               COALESCE(u.fullname, 'ไม่ระบุ') AS fullname,
               p.model_id, COALESCE(m.name, 'Logistic Regression') AS model_name,
               p.inputs, p.probability, p.result, p.createdate
        FROM predictions p
        LEFT JOIN users u ON p.user_id = u.id
        LEFT JOIN models m ON p.model_id = m.id
        WHERE (p.result LIKE ? OR p.createdate LIKE ? OR CAST(p.id AS TEXT) LIKE ? OR u.username LIKE ? OR u.fullname LIKE ?)
        ORDER BY p.id DESC
        """
        return jsonify(rows(q(sql, (q_str, q_str, q_str, q_str, q_str))))

    sql = """
    SELECT p.id, p.model_id, COALESCE(m.name, 'Logistic Regression') AS model_name,
           p.inputs, p.probability, p.result, p.createdate
    FROM predictions p
    LEFT JOIN models m ON p.model_id = m.id
    WHERE p.user_id = ? AND (p.result LIKE ? OR p.createdate LIKE ? OR CAST(p.id AS TEXT) LIKE ?)
    ORDER BY p.id DESC
    """
    return jsonify(rows(q(sql, (g.user["id"], q_str, q_str, q_str))))

@app.delete("/api/predictions/<int:i>")
@auth()
def prediction_del(i):
    """
    [ขอบเขต 1.3.2.7] ลบรายการประวัติการประเมินรายการใดรายการหนึ่งของผู้ใช้งาน
    """
    pred = q("SELECT * FROM predictions WHERE id=?", (i,), one=True)
    if not pred: return err("ไม่พบข้อมูลประวัติการทำนาย", 404)
    if pred["user_id"] != g.user["id"] and g.user["role"] != "admin":
        return err("ไม่มีสิทธิ์ลบประวัตินี้", 403)
    ex("DELETE FROM predictions WHERE id=?", (i,))
    return jsonify(ok=True, message="ลบประวัติการประเมินเรียบร้อยแล้ว")

@app.delete("/api/predictions/clear-all")
@auth()
def predictions_clear():
    """
    [ขอบเขต 1.3.2.7] ล้างประวัติการประเมินทั้งหมดของผู้ใช้งานปัจจุบัน
    """
    ex("DELETE FROM predictions WHERE user_id=?", (g.user["id"],))
    return jsonify(ok=True, message="ล้างประวัติการประเมินทั้งหมดเรียบร้อยแล้ว")

# ==============================================================================
# กลุ่ม API ที่ 8: ให้บริการหน้าเว็บ Single Page Application (Frontend Delivery)
# ขอบเขต: 1.3.3.3 (บริการส่วนติดต่อผู้ใช้เว็บแอปพลิเคชันและคู่มือการใช้งาน)
# กระบวนการ: 6.2 (คู่มือการใช้งานระบบ)
# ==============================================================================

@app.route("/", defaults={"p": ""})
@app.route("/<path:p>")
def spa(p):
    """
    ให้บริการไฟล์ HTML, CSS, JavaScript และไฟล์ PDF คู่มือการใช้งาน (manual.pdf) ที่ได้จากการ Build Frontend
    รองรับสถาปัตยกรรม Client-Side Routing ของ React Router
    """
    if p.startswith("api/"): return err("API Endpoint ไม่ถูกต้อง", 404)
    if p and os.path.exists(os.path.join(DIST, p)): return send_from_directory(DIST, p)
    if os.path.exists(os.path.join(DIST, "index.html")): return send_from_directory(DIST, "index.html")
    return "ยังไม่ได้ build frontend: รันคำสั่ง npm run build ในโฟลเดอร์ frontend (โปรดดู README.md)", 200

# เรียกใช้คำสั่งเตรียมฐานข้อมูล SQLite ทันทีเมื่อเริ่มต้นแอปพลิเคชัน
init_db()

# จุดเริ่มต้นเมื่อรันไฟล์ app.py โดยตรง
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
