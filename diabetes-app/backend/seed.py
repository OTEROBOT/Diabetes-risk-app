# ==============================================================================
# ไฟล์: backend/seed.py
# ขอบเขตระบบที่เกี่ยวข้อง:
#   - ขอบเขต 1.3.1.2: จัดการข้อมูลผู้ใช้งาน (สร้างบัญชีเริ่มต้นของผู้ดูแลระบบ Admin)
#   - ขอบเขต 1.3.1.3: จัดการข้อมูลความรู้ (สร้างบทความสาระความรู้เริ่มต้นเกี่ยวกับโรคเบาหวาน)
#   - ขอบเขต 1.3.2.2: ศึกษาข้อมูลความรู้เกี่ยวกับโรคเบาหวาน ปัจจัยเสี่ยง และแนวทางดูแลสุขภาพ
#   - ขอบเขต 1.3.4.2: ประมวลผลการทำนายด้วยแบบจำลอง Logistic Regression ที่ผ่านการฝึกด้วยชุดข้อมูล BRFSS 2015
#   - ขอบเขต 1.3.4.4: จัดเก็บแบบจำลองที่ผ่านการฝึกเพื่อนำไปใช้ในการทำนายจริง (Model Deployment)
#   - ขอบเขต 1.3.4.5: แบ่งชุดข้อมูลแบบ Train 80% / Test 20% และตรวจสอบด้วย 5-Fold Cross-validation
#   - บทที่ 3 กระบวนการที่ 4: กระบวนการจัดการแบบจำลอง (Process 4.0 / รูปที่ 3.20 - 3.22 / ตารางที่ 3.19 - 3.22)
# หน้าที่ของไฟล์:
#   สคริปต์เตรียมความพร้อมของฐานข้อมูล (Database Seeding) ประกอบด้วย:
#   1) ตรวจสอบและสร้างบัญชีผู้ดูแลระบบ (Admin) เริ่มต้น
#   2) บันทึกบทความสาระสุขภาพมาตรฐาน 5 หมวดหมู่ลงตาราง articles
#   3) นำเข้าชุดข้อมูล BRFSS 2015 (70,692 ระเบียน) ลงตาราง datasets
#   4) เรียกฝึกสอนโมเดลเริ่มต้นด้วย 11 ตัวแปรคุณลักษณะสุขภาพ และเปิดใช้งาน (Active Model)
# ==============================================================================

import sys                        # โมดูลตรวจสอบอาร์กิวเมนต์จาก Command Line (เช่น ตรวจสอบแฟล็ก --demo)
import os                         # โมดูลจัดการพาธไฟล์และไดเรกทอรีบนระบบปฏิบัติการ
import numpy as np                # ไลบรารีคำนวณตัวเลขทางวิทยาศาสตร์และการสร้างตัวเลขสุ่ม
import pandas as pd               # ไลบรารีจัดการโครงสร้างข้อมูลแบบตาราง (DataFrame)
from werkzeug.security import generate_password_hash # ฟังก์ชันแฮชรหัสผ่านเพื่อความปลอดภัยตามมาตรฐานความปลอดภัย
import app as A                   # นำเข้าโมดูลแอปพลิเคชันหลัก (app.py) เพื่อเรียกใช้ฐานข้อมูลและโมเดล

# ------------------------------------------------------------------------------
# รายการบทความความรู้เริ่มต้น 5 หัวข้อหลัก ตามข้อกำหนดขอบเขต 1.3.2.2
# ------------------------------------------------------------------------------
ARTS = [
    (
        "/api/images/cc93f00d14cff5f6.jpg",
        "โรคเบาหวานคืออะไร", 
        "ความรู้ทั่วไป", 
        "โรคเบาหวานเป็นโรคไม่ติดต่อเรื้อรัง เกิดจากร่างกายผลิตหรือใช้ฮอร์โมนอินซูลินได้ไม่เพียงพอ ทำให้ระดับน้ำตาลในเลือดสูงเป็นเวลานาน และอาจนำไปสู่ภาวะแทรกซ้อนต่อหัวใจ ไต ตา และเส้นประสาท"
    ),
    (
        "/api/images/b32cac4baa0f3878.jpg",
        "ประเภทของโรคเบาหวาน", 
        "ความรู้ทั่วไป", 
        "แบ่งเป็น 3 ประเภทหลัก ได้แก่ ชนิดที่ 1 (ภูมิคุ้มกันทำลายเซลล์ตับอ่อน) ชนิดที่ 2 (ดื้อต่ออินซูลิน พบมากที่สุดมากกว่าร้อยละ 90) และเบาหวานขณะตั้งครรภ์"
    ),
    (
        "/api/images/d92c3434b7892f1c.jpg",
        "อาการเตือนของโรคเบาหวาน", 
        "อาการ", 
        "ปัสสาวะบ่อย หิวน้ำบ่อย อ่อนเพลีย น้ำหนักลดโดยไม่ทราบสาเหตุ สายตาพร่ามัว แผลหายช้า และชาปลายมือปลายเท้า ในระยะเริ่มต้นอาจไม่มีอาการชัดเจน"
    ),
    (
        "/api/images/a49f638dc7d0ccc0.jpg",
        "ปัจจัยเสี่ยงของโรคเบาหวาน", 
        "ปัจจัยเสี่ยง", 
        "น้ำหนักเกิน ความดันโลหิตสูง คอเลสเตอรอลสูง ขาดการออกกำลังกาย อายุที่เพิ่มขึ้น และประวัติโรคหัวใจหรือหลอดเลือดสมอง เป็นปัจจัยที่เพิ่มโอกาสเกิดโรคเบาหวาน"
    ),
    (
        "/api/images/1036300a2b3495c5.jpg",
        "แนวทางดูแลสุขภาพเพื่อลดความเสี่ยง", 
        "การดูแลสุขภาพ", 
        "ควบคุมน้ำหนัก ออกกำลังกายสม่ำเสมออย่างน้อย 150 นาทีต่อสัปดาห์ เลือกรับประทานอาหารที่มีน้ำตาลและไขมันต่ำ และตรวจสุขภาพประจำปี"
    ),
]

# ------------------------------------------------------------------------------
# ฟังก์ชันสร้างชุดข้อมูลจำลอง (Synthetic Demo Dataset Generator)
# ใช้สำหรับทดสอบระบบในกรณีที่ยังไม่มีไฟล์ชุดข้อมูลขนาดใหญ่ 70,692 ระเบียน
# ------------------------------------------------------------------------------
def demo_csv(path, n=3000, seed=1):
    """
    สร้างข้อมูลสังเคราะห์ตามการกระจายความน่าจะเป็นแบบ Logistic Regression:
    - path: พาธไฟล์ CSV ที่ต้องการบันทึก
    - n: จำนวนตัวอย่างในแต่ละกลุ่ม (Class 0: ไม่เป็นเบาหวาน, Class 1: เป็นเบาหวาน)
    - seed: ค่าสุ่มคงที่เพื่อให้ผลลัพธ์สามารถทำซ้ำได้ (Reproducibility)
    """
    # ตัวสร้างเลขสุ่มตาม NumPy Generator
    r = np.random.default_rng(seed)
    N = n * 8
    
    # ฟังก์ชันสุ่มตัวแปรแบบไบนารี (0 หรือ 1) ตามความน่าจะเป็น p
    b = lambda p: (r.random(N) < p).astype(int)
    
    # สุ่มค่าอายุ (1-13) และดัชนีมวลกาย BMI (14-70)
    age = r.integers(1, 14, N)
    bmi = np.clip(r.normal(28, 6, N), 14, 70).round()
    
    # สร้าง DataFrame ครบทั้ง 21 ตัวแปรตามโครงสร้าง BRFSS 2015
    d = pd.DataFrame(dict(
        HighBP=b(.43) | ((age > 9) & b(.3)),
        HighChol=b(.42),
        CholCheck=b(.96),
        BMI=bmi,
        Smoker=b(.44),
        Stroke=b(.05),
        HeartDiseaseorAttack=b(.09),
        PhysActivity=b(.75),
        Fruits=b(.63),
        Veggies=b(.81),
        HvyAlcoholConsump=b(.06),
        AnyHealthcare=b(.95),
        NoDocbcCost=b(.09),
        GenHlth=r.integers(1, 6, N),
        MentHlth=r.integers(0, 31, N),
        PhysHlth=np.minimum(30, r.poisson(4, N)),
        DiffWalk=b(.17),
        Sex=b(.45),
        Age=age,
        Education=r.integers(1, 7, N),
        Income=r.integers(1, 9, N)
    ))
    
    # คำนวณสมการ Logit (z) อิงตามค่าน้ำหนักสัมประสิทธิ์ของสมการถดถอยโลจิสติก (บทที่ 2)
    # z = β0 + Σ βi * xi
    z = (-7.2 
         + 0.75 * d.HighBP 
         + 0.55 * d.HighChol 
         + 0.06 * d.BMI 
         + 0.17 * d.GenHlth 
         + 0.13 * d.Age 
         + 0.25 * d.DiffWalk 
         + 0.01 * d.PhysHlth 
         + 0.30 * d.HeartDiseaseorAttack 
         + 0.20 * d.Stroke 
         + 0.80 * d.CholCheck 
         - 0.25 * d.PhysActivity)
    
    # คำนวณค่าฟังก์ชันซิกมอยด์: P(y=1) = 1 / (1 + e^-z)
    prob = 1 / (1 + np.exp(-z))
    d[TARGET] = (r.random(N) < prob).astype(int)
    
    # สุ่มเลือกข้อมูลให้ได้สัดส่วนสมดุล 50:50 (Balanced Class)
    out = pd.concat([d[d[TARGET] == 1].head(n), d[d[TARGET] == 0].head(n)]).sample(frac=1, random_state=1)
    out = out[[TARGET] + A.ALL21].astype(float)
    out.to_csv(path, index=False)
    return out

TARGET = A.TARGET

# ------------------------------------------------------------------------------
# จุดเริ่มต้นการทำงานของสคริปต์ (Main Entry Point)
# ------------------------------------------------------------------------------
if __name__ == "__main__":
    with A.app.app_context():
        # 1. ตรวจสอบและสร้างผู้ดูแลระบบ Admin (ขอบเขต 1.3.1.2)
        if not A.q("SELECT 1 FROM users WHERE username='admin'", one=True):
            admin_pwd = os.environ.get("ADMIN_PASSWORD", "admin1234")
            A.ex(
                "INSERT INTO users(username, fullname, password, email, role, createdate) VALUES(?,?,?,?,?,?)",
                ("admin", "ผู้ดูแลระบบ", generate_password_hash(admin_pwd), "admin@example.com", "admin", A.now())
            )
            print("สร้างบัญชีผู้ดูแลระบบ (admin) เรียบร้อยแล้ว")

        # 2. คัดลอกรูปภาพประกอบบทความเริ่มต้นไปยัง DATA/images และบันทึกบทความความรู้เริ่มต้น 5 เรื่อง (ขอบเขต 1.3.1.3 & 1.3.2.2)
        SEED_IMG_DIR = os.path.join(A.BASE, "seed_data", "images")
        if os.path.isdir(SEED_IMG_DIR):
            for _fn in os.listdir(SEED_IMG_DIR):
                _src_img = os.path.join(SEED_IMG_DIR, _fn)
                _dst_img = os.path.join(A.DATA, "images", _fn)
                if os.path.isfile(_src_img) and not os.path.exists(_dst_img):
                    __import__("shutil").copy(_src_img, _dst_img)

        if not A.q("SELECT 1 FROM articles", one=True):
            for img, t, c, b in ARTS:
                A.ex(
                    "INSERT INTO articles(imagepath, title, category, content, createdate) VALUES(?,?,?,?,?)",
                    (img, t, c, b, A.now())
                )
            print("สร้างบทความความรู้เริ่มต้น 5 เรื่องพร้อมรูปภาพประกอบเรียบร้อยแล้ว")
        else:
            for img, t, c, b in ARTS:
                A.ex(
                    "UPDATE articles SET imagepath=? WHERE title=? AND (imagepath IS NULL OR imagepath='')",
                    (img, t)
                )

        # 3. จัดการชุดข้อมูล BRFSS 2015 (ขอบเขต 1.3.4.2)
        SRC = os.path.join(A.BASE, "seed_data", "diabetes_binary_5050split_health_indicators_BRFSS2015.csv")
        REAL = os.path.join(A.DATA, os.path.basename(SRC))
        
        # คัดลอกจากโฟลเดอร์ seed_data ไปยังไดเรกทอรี data ถ้ายังไม่มี
        if os.path.exists(SRC) and not os.path.exists(REAL):
            __import__("shutil").copy(SRC, REAL)

        # 4. ตรวจสอบและฝึกโมเดลเริ่มต้นอัตโนมัติ (ขอบเขต 1.3.4.4 & 1.3.4.5)
        if "--demo" in sys.argv or os.path.exists(REAL):
            if "--demo" in sys.argv or not os.path.exists(REAL):
                p = os.path.join(A.DATA, "DEMO_synthetic_diabetes.csv")
                df = demo_csv(p)
                name = "DEMO_synthetic_diabetes.csv (ข้อมูลจำลอง)"
            else:
                p, name = REAL, os.path.basename(REAL)
                df = pd.read_csv(p)

            # บันทึกชุดข้อมูลลงตาราง datasets
            if not A.q("SELECT 1 FROM datasets WHERE path=? OR filename=?", (p, name), one=True):
                ds_id = A.ex(
                    "INSERT INTO datasets(filename, path, rows, cols, columns, createdate) VALUES(?,?,?,?,?,?)",
                    (name, p, len(df), df.shape[1], __import__("json").dumps(list(df.columns)), A.now())
                )
                
                # จำลอง Client ร้องขอการฝึกโมเดลผ่าน API /api/models/train (Process 4.2)
                # ใช้ 11 ตัวแปร, Test Split 20%, 5-Fold Cross-validation
                c = A.app.test_client()
                with c.session_transaction() as s:
                    s["uid"] = A.q("SELECT id FROM users WHERE username='admin'", one=True)["id"]
                
                r = c.post("/api/models/train", json=dict(
                    dataset_id=ds_id,
                    features=A.FEATURES11,
                    test_size=0.2,
                    k=5,
                    smote=False
                )).json
                
                # เปิดใช้งานโมเดลนี้เป็นโมเดลหลักสำหรับการทำนายจริง (Process 4.3 / ขอบเขต 1.3.4.4)
                c.post(f"/api/models/{r['id']}/activate")
                
                print(f"นำเข้าชุดข้อมูล: {name} ({len(df):,} ระเบียน)")
                print(f"ฝึกและเปิดใช้งานโมเดล #{r['id']} สำเร็จ:")
                print(f" - ความถูกต้อง (Accuracy): {round(r['accuracy'], 4)}")
                print(f" - ความไว (Recall): {round(r['recall'], 4)}")
                print(f" - พื้นที่ใต้กราฟ (ROC-AUC): {round(r['auc'], 4)}")
                print(f" - 5-Fold Cross Validation: {round(r['cv'], 4)}")

    print("เสร็จสิ้นการ Seed ข้อมูล: เข้าสู่ระบบด้วย admin / admin1234")
