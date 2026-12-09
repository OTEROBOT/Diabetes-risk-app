# เอกสารการจับคู่ขอบเขตการศึกษาและกระบวนการทำงานกับซอร์สโค้ด (Scope & Process Code Mapping)

**โครงงาน:** เว็บแอปพลิเคชันทำนายความเสี่ยงโรคเบาหวานด้วยการถดถอยโลจิสติก  
*(Web Application for Diabetes Risk Prediction Using Logistic Regression)*  
**สาขาวิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์ มหาวิทยาลัยราชภัฏอุดรธานี**  
**ผู้จัดทำ:** นายยศวริศ อาจนนท์ลา และ นายพีรพัฒน์ ธงศรี  

---

## 1. ตารางสังเคราะห์การจับคู่ขอบเขตการศึกษา (Section 1.3) สู่ซอร์สโค้ด

| ขอบเขตข้อที่ | รายละเอียดขอบเขตการศึกษา (ตามเอกสารข้อเสนอโครงงาน) | กระบวนการในบทที่ 3 (DFD / Flowchart) | ไฟล์ Backend และฟังก์ชัน API ที่รับผิดชอบ | ไฟล์ Frontend และคอมโพเนนต์ที่รับผิดชอบ |
|---|---|---|---|---|
| **1.3.1.1** | ผู้ดูแลระบบเข้าสู่ระบบและออกจากระบบได้ | กระบวนการที่ 2.1 (ตารางที่ 3.8 / รูปที่ 3.16) | `backend/app.py`<br>• `POST /api/login`<br>• `POST /api/logout`<br>• `GET /api/me` | `frontend/src/App.jsx`<br>• `Login()`<br>• `App.out()` |
| **1.3.1.2** | ผู้ดูแลระบบจัดการข้อมูลผู้ใช้งานได้ (เพิ่ม, ลบ, แก้ไข, ค้นหา, ตรวจสอบ) | กระบวนการที่ 3.1 (ตารางที่ 3.10 - 3.14 / รูปที่ 3.18) | `backend/app.py`<br>• `GET /api/users`<br>• `POST /api/users`<br>• `PUT /api/users/<id>`<br>• `DELETE /api/users/<id>` | `frontend/src/Admin.jsx`<br>• `Users()` |
| **1.3.1.3** | ผู้ดูแลระบบจัดการข้อมูลความรู้ได้ (เพิ่ม, ลบ, แก้ไข, อัปโหลดรูป) | กระบวนการที่ 3.2 (ตารางที่ 3.15 - 3.18 / รูปที่ 3.19) | `backend/app.py`<br>• `GET /api/articles`<br>• `POST /api/articles`<br>• `PUT /api/articles/<id>`<br>• `DELETE /api/articles/<id>`<br>• `POST /api/upload-image`<br>• `GET /api/images/<name>` | `frontend/src/Admin.jsx`<br>• `ArticleAdmin()` |
| **1.3.1.4** | ฝึกแบบจำลอง บันทึกแบบจำลอง และแสดงค่าสถิติประสิทธิภาพ (Accuracy, Precision, Recall, F1-score, ROC-AUC, 5-Fold CV) | กระบวนการที่ 4.1, 4.2, 4.3 (ตารางที่ 3.19 - 3.22 / รูปที่ 3.20 - 3.22) | `backend/app.py`<br>• `POST /api/models/train`<br>• `GET /api/models`<br>• `POST /api/models/<id>/test`<br>• `DELETE /api/models/<id>` | `frontend/src/Admin.jsx`<br>• `TrainModel()`<br>• `TestModel()` |
| **1.3.1.5** | แสดงสถิติและภาพรวมการใช้งานระบบ (Dashboard: สมาชิก, ชุดข้อมูล, แบบจำลอง, การทำนาย) | กระบวนการที่ 7.0 (ตารางที่ 3.28 - 3.30 / รูปที่ 3.28) | `backend/app.py`<br>• `GET /api/dashboard` | `frontend/src/Admin.jsx`<br>• `Dashboard()` |
| **1.3.2.1** | สมาชิกสมัครสมาชิก, เข้าสู่ระบบ, ออกจากระบบ, กู้คืนรหัสผ่าน และแก้ไขข้อมูลส่วนตัว | กระบวนการที่ 1.0 (ตาราง 3.6), 2.1 (ตาราง 3.8), 2.2 (ตาราง 3.9) | `backend/app.py`<br>• `POST /api/register`<br>• `POST /api/login`<br>• `POST /api/logout`<br>• `POST /api/forgot`<br>• `POST /api/reset`<br>• `PUT /api/me`<br>`backend/mailer.py`<br>• `send_mail()` | `frontend/src/App.jsx`<br>• `Login()`<br>• `Reset()`<br>• `Profile()` |
| **1.3.2.2** | สมาชิกศึกษาข้อมูลความรู้เกี่ยวกับโรคเบาหวาน ปัจจัยเสี่ยง และแนวทางดูแลสุขภาพ | กระบวนการที่ 6.1 (ตาราง 3.24, 3.25), 6.3 (ตาราง 3.27) | `backend/app.py`<br>• `GET /api/articles`<br>• `GET /api/articles/<id>` | `frontend/src/App.jsx`<br>• `Articles()`<br>• `ArticleView()` |
| **1.3.2.3** | สมาชิกป้อนข้อมูลสุขภาพ 11 ปัจจัย (GenHlth, HighBP, BMI, HighChol, Age, DiffWalk, PhysHlth, HeartDisease, Stroke, CholCheck, PhysActivity) | กระบวนการที่ 5.0 (ตารางที่ 3.23 / รูปที่ 3.23) | `backend/app.py`<br>• ตัวแปร `FEATURES11`<br>• ตรวจสอบข้อมูลใน `predict()` | `frontend/src/Predict.jsx`<br>• `Predict()` (ฟอร์ม 11 ปัจจัย, Auto-BMI, PhysHlth guide) |
| **1.3.2.4** | ส่งข้อมูลสุขภาพเพื่อวิเคราะห์และประมวลผลความเสี่ยงโรคเบาหวาน | กระบวนการที่ 5.0 (ตารางที่ 3.23 / รูปที่ 3.23) | `backend/app.py`<br>• `POST /api/predict` | `frontend/src/Predict.jsx`<br>• `Predict.submit()` |
| **1.3.2.5** | แสดงผลการประเมินความเสี่ยงและค่าความน่าจะเป็น (Probability Score: 0.00 – 1.00) ด้วยสมการ Logistic Regression (Threshold P ≥ 0.50) | กระบวนการที่ 5.0 (ตารางที่ 3.23 / รูปที่ 3.23) | `backend/app.py`<br>• `sigmoid()`<br>• `predict()` คืนค่า `probability`, `risk_score` | `frontend/src/Predict.jsx`<br>• ส่วนแสดงผลลัพธ์การประเมิน `res.probability` |
| **1.3.2.6** | แสดงคำแนะนำในการดูแลสุขภาพตามผลการประเมินเฉพาะบุคคล | กระบวนการที่ 5.0 (ตารางที่ 3.23) | `backend/app.py`<br>• `advice(x, risk)` | `frontend/src/Predict.jsx`<br>• ส่วนแสดงผลคำแนะนำ `res.advice` |
| **1.3.2.7** | ดูประวัติการประเมินความเสี่ยงย้อนหลังได้ พร้อมตรวจสอบข้อมูล 11 ตัวแปร และค้นหาอัจฉริยะ | กระบวนการที่ 5.0 (รูปที่ 3.24) | `backend/app.py`<br>• `GET /api/predictions`<br>• `DELETE /api/predictions/<id>`<br>• `DELETE /api/predictions/clear-all` | `frontend/src/Predict.jsx`<br>• `History()`<br>• `buildSearchIndex()`<br>• `smartMatch()`<br>• 11 Factors Inspector Modal |
| **1.3.3.1** | ผู้ใช้งานทั่วไปสมัครสมาชิกและเข้าสู่ระบบเพื่อใช้งานระบบ | กระบวนการที่ 1.0, 2.1 | `backend/app.py`<br>• `POST /api/register`<br>• `POST /api/login` | `frontend/src/App.jsx`<br>• `Login()` |
| **1.3.3.2** | ผู้ใช้งานทั่วไปศึกษาข้อมูลความรู้เกี่ยวกับโรคเบาหวานได้โดยไม่ต้องเข้าสู่ระบบ | กระบวนการที่ 6.1, 6.3 | `backend/app.py`<br>• `GET /api/articles` | `frontend/src/App.jsx`<br>• `Articles()`<br>• `ArticleView()` |
| **1.3.3.3** | ผู้ใช้งานทั่วไปดูข้อมูลภาพรวมระบบและคู่มือการใช้งานระบบ (PDF 13 หน้า สำหรับผู้เยี่ยมชมและสมาชิก) | กระบวนการที่ 6.2 (ตารางที่ 3.26 / รูปที่ 3.26) | `backend/app.py`<br>• `GET /manual.pdf` ผ่าน `spa()` | `frontend/src/App.jsx`<br>• `Home()`<br>• `Guide()` (Embedded PDF 13 หน้า) |
| **1.3.4.1** | ระบบทำนายและแสดงผลการประเมิน 2 ระดับ: ปกติ (No Diabetes) / มีความเสี่ยง (Prediabetes / Diabetes) | บทที่ 2 สมการซิกมอยด์และเกณฑ์การจำแนก | `backend/app.py`<br>• เกณฑ์ `risk = p >= 0.50`<br>• `res = "มีความเสี่ยง" if risk else "ปกติ"` | `frontend/src/Predict.jsx`<br>• Badge แสดงผล `ปกติ` (สีเขียว) / `มีความเสี่ยง` (สีแดง) |
| **1.3.4.2** | ประมวลผลการทำนายด้วยแบบจำลอง Logistic Regression ที่ผ่านการฝึกด้วยชุดข้อมูล BRFSS 2015 (70,692 ระเบียน, 11 ตัวแปร) | บทที่ 3 ตารางที่ 3.4 และระเบียบวิธีวิจัย | `backend/seed.py`<br>• เตรียมชุดข้อมูล BRFSS 2015<br>`backend/app.py`<br>• `POST /api/models/train`<br>• `POST /api/predict` | `frontend/src/Admin.jsx`<br>• `Datasets()`<br>• `TrainModel()` |
| **1.3.4.3** | บันทึกผลการประเมินความเสี่ยงลงฐานข้อมูล เพื่อนำไปใช้แสดงผลสถิติใน Dashboard | บทที่ 3 ฐานข้อมูลตาราง predictions | `backend/app.py`<br>• `INSERT INTO predictions ...`<br>• `GET /api/dashboard` | `frontend/src/Admin.jsx`<br>• `Dashboard()` (สถิติ predictions) |
| **1.3.4.4** | จัดเก็บแบบจำลองที่ผ่านการฝึกเพื่อนำไปใช้ทำนายผลจริง (Model Deployment) | กระบวนการที่ 4.2, 4.3 (ตารางที่ 3.20, 3.22) | `backend/app.py`<br>• ตาราง `models`<br>• `POST /api/models/<id>/activate` | `frontend/src/Admin.jsx`<br>• `TestModel()` (ปุ่ม Active) |
| **1.3.4.5** | แบ่งชุดข้อมูล Train 80% / Test 20% และตรวจสอบด้วย 5-Fold Cross-validation | กระบวนการที่ 4.1, 4.2 (ตารางที่ 3.19) | `backend/app.py`<br>• `train_test_split(..., test_size=0.2)`<br>• `StratifiedKFold(n_splits=5, ...)` | `frontend/src/Admin.jsx`<br>• `TrainModel()` (ตัวเลือก Train/Test 80/20 และ 5-Fold) |

---

## 2. โครงสร้างไฟล์ในระบบและความสัมพันธ์กับขอบเขตการศึกษา

```
Diabetes risk app/
├── SCOPE_MAPPING.md              <-- เอกสารการจับคู่ขอบเขตและซอร์สโค้ดฉบับสมบูรณ์
├── README.md                     <-- เอกสารแนะนำการติดตั้งและเรียกใช้งานระบบ
├── start.bat / start.ps1         <-- สคริปต์สั่งรันเซิร์ฟเวอร์แบบพร้อมใช้งาน (Production)
├── start_dev.bat / start_dev.ps1 <-- สคริปต์สั่งรันเซิร์ฟเวอร์ในโหมดพัฒนา (Development)
└── diabetes-app/
    ├── backend/
    │   ├── app.py                <-- เซิร์ฟเวอร์ REST API หลัก (ขอบเขต 1.3.1, 1.3.2, 1.3.3, 1.3.4, กระบวนการ 1-7)
    │   ├── mailer.py             <-- บริการส่งอีเมลรีเซ็ตรหัสผ่าน Brevo REST API / SMTP (กระบวนการ 2.2 / ขอบเขต 1.3.2.1)
    │   ├── seed.py               <-- สคริปต์สร้างข้อมูลเริ่มต้น Admin, บทความ, BRFSS 2015, แบบจำลอง (ขอบเขต 1.3.4.2)
    │   ├── requirements.txt      <-- รายการไลบรารี Python (Flask, scikit-learn, pandas, numpy)
    │   └── data/
    │       ├── diabetes.db       <-- ฐานข้อมูล SQLite (users, articles, datasets, models, predictions)
    │       └── images/           <-- โฟลเดอร์จัดเก็บรูปภาพประกอบบทความความรู้
    └── frontend/
        ├── package.json          <-- กำหนดค่าการติดตั้ง React, Vite, React Router
        ├── vite.config.js        <-- การตั้งค่า Vite และ Reverse Proxy สำหรับ API
        ├── public/
        │   └── manual.pdf        <-- ไฟล์เอกสารคู่มือการใช้งานระบบฉบับสมบูรณ์ (PDF 13 หน้า สำหรับผู้เยี่ยมชมและสมาชิก ขอบเขต 1.3.3.3)
        └── src/
            ├── main.jsx          <-- จุดเริ่มต้นของ React SPA และการกำหนด BrowserRouter
            ├── styles.css        <-- สไตล์ชีตหลัก Responsive UI
            ├── api.js            <-- ฟังก์ชันเชื่อมต่อ RESTful API และวงจร Request-Response (บทที่ 2)
            ├── App.jsx           <-- หน้าหลัก, บทความ, คู่มือ, เข้าสู่ระบบ, โปรไฟล์ (ขอบเขต 1.3.1.1, 1.3.2.1, 1.3.3)
            ├── Predict.jsx       <-- ฟอร์มประเมิน 11 ปัจจัย, Auto-BMI, ผลลัพธ์, ประวัติ (ขอบเขต 1.3.2.3 - 1.3.2.7)
            └── Admin.jsx         <-- Dashboard, จัดการผู้ใช้, บทความ, ชุดข้อมูล, ฝึกและทดสอบโมเดล (ขอบเขต 1.3.1.2 - 1.3.1.5)
```

---

## 3. ทฤษฎีและสมการทางสถิติที่ใช้ในระบบ (Chapter 2 Reference)

1. **สมการถดถอยโลจิสติก (Logit Equation):**
   $$z = \beta_0 + \sum_{i=1}^{n} \beta_i x_i$$
   *(คำนวณในฟังก์ชัน `raw()` และ `predict()` ในไฟล์ `backend/app.py`)*

2. **ฟังก์ชันซิกมอยด์ (Sigmoid Activation Function):**
   $$P(y=1) = \frac{1}{1 + e^{-z}}$$
   *(คำนวณในฟังก์ชัน `sigmoid(z)` ในไฟล์ `backend/app.py`)*

3. **เกณฑ์ตัดสินความเสี่ยง (Decision Threshold):**
   - $P \ge 0.50 \longrightarrow$ **มีความเสี่ยง (Prediabetes / Diabetes)**
   - $P < 0.50 \longrightarrow$ **ปกติ (No Diabetes)**

4. **การประเมินประสิทธิภาพแบบจำลอง (Model Performance Metrics):**
   - $\text{Accuracy} = \frac{TP + TN}{TP + TN + FP + FN}$
   - $\text{Precision} = \frac{TP}{TP + FP}$
   - $\text{Recall} = \frac{TP}{TP + FN}$
   - $\text{F1-score} = 2 \times \frac{\text{Precision} \times \text{Recall}}{\text{Precision} + \text{Recall}}$
   - $\text{ROC-AUC} = \text{Area under the Receiver Operating Characteristic curve}$
   - $CV_{(K)} = \frac{1}{K}\sum_{i=1}^{K} E_i \quad (K=5)$
