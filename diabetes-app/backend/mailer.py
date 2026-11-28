# ==============================================================================
# ไฟล์: backend/mailer.py
# ขอบเขตระบบที่เกี่ยวข้อง:
#   - ขอบเขต 1.3.2.1: การเข้าสู่ระบบและการกู้คืนรหัสผ่านของสมาชิก
#   - บทที่ 3 กระบวนการที่ 2.2: ระบบลืมรหัสผ่านและรีเซ็ตรหัสผ่าน (Password Recovery Process)
#   - แผนภาพ DFD ระดับ 2: กระบวนการที่ 2.2 ตรวจสอบและส่งลิงก์รีเซ็ตรหัสผ่าน (รูปที่ 3.17)
#   - พจนานุกรมข้อมูล (Data Dictionary): ตารางที่ 3.9 รายละเอียด DFD ระดับ 2 ลืมรหัสผ่าน
# หน้าที่ของไฟล์:
#   จัดการบริการส่งอีเมล (Transactional Email Service) สำหรับการรีเซ็ตรหัสผ่านผู้ใช้งาน
#   รองรับ 3 โหมด:
#     1) Brevo HTTPS REST API (Port 443 - แนะนำสำหรับการทำงานบนคลาวด์ เช่น Render / Heroku)
#     2) SMTP Relay (Brevo SMTP หรือผู้ให้บริการภายนอก พอร์ต 587)
#     3) Console Mode (สำหรับสภาพแวดล้อม Development เมื่อยังไม่ได้ตั้งค่า API Key)
# ==============================================================================

import os             # โมดูลเข้าถึงระบบปฏิบัติการและตัวแปรสภาพแวดล้อม (Environment Variables)
import json           # โมดูลจัดการแปลงข้อมูลเป็นรูปแบบ JSON เพื่อส่งไปยัง REST API
import smtplib        # โมดูลมาตรฐานของ Python สำหรับเชื่อมต่อส่งอีเมลผ่านโปรโตคอล SMTP
import urllib.request # โมดูลมาตรฐานสำหรับส่งคำขอ HTTP/HTTPS ไปยัง Brevo API Endpoint
import urllib.error   # โมดูลจัดการข้อผิดพลาดจากการเรียกใช้งาน HTTP/HTTPS

from email.message import EmailMessage # คลาสสร้างข้อความอีเมลตามมาตรฐาน MIME และ RFC 5322

# ------------------------------------------------------------------------------
# คลาส Custom Exception สำหรับแจ้งเตือนข้อผิดพลาดในการส่งอีเมล
# ------------------------------------------------------------------------------
class MailError(Exception):
    """ข้อยกเว้นสำหรับข้อผิดพลาดในการเชื่อมต่อหรือส่งอีเมลไปยังผู้ใช้งาน"""
    pass

# ------------------------------------------------------------------------------
# ฟังก์ชันตรวจสอบโหมดการส่งอีเมล (Mail Delivery Mode Detection)
# ------------------------------------------------------------------------------
def mode():
    """
    ตรวจสอบการตั้งค่าเพื่อเลือกว่าจะส่งผ่าน Brevo REST API, SMTP หรือพิมพ์ลง Console:
    - ถ้ามี BREVO_API_KEY -> ใช้โหมด brevo_api (ปลอดภัยและผ่านไฟร์วอลล์พอร์ต 443)
    - ถ้ามี SMTP_HOST -> ใช้โหมด smtp
    - ถ้าไม่มีการตั้งค่า -> โหมด console (จำลองการส่งในเครื่องทดสอบ)
    """
    if os.environ.get("BREVO_API_KEY"):
        return "brevo_api"
    if os.environ.get("SMTP_HOST"):
        return "smtp"
    return "console"

# ------------------------------------------------------------------------------
# ฟังก์ชันหลักในการส่งอีเมล (Send Email)
# สอดคล้องกับ: กระบวนการ 2.2 ลืมรหัสผ่าน (รูปที่ 3.17 / ตารางที่ 3.9)
# ------------------------------------------------------------------------------
def send_mail(to, subject, html, text=""):
    """
    ส่งอีเมลรีเซ็ตรหัสผ่านไปยังอีเมลปลายทางของผู้ใช้งาน:
    - to: อีเมลของผู้ใช้งานที่ร้องขอรีเซ็ตรหัสผ่าน (อ้างอิงฟิลด์ email ในตาราง users)
    - subject: หัวข้ออีเมล
    - html: ข้อความเนื้อหาแบบ HTML ที่มีลิงก์และโทเค็นรีเซ็ต (Token อายุ 30 นาที)
    - text: ข้อความเนื้อหาแบบ Plain Text สำหรับโปรแกรมอ่านอีเมลที่ไม่รองรับ HTML
    """
    # ดึงค่าอีเมลผู้ส่งและชื่อผู้ส่งจากตัวแปรสภาพแวดล้อม
    sender = os.environ.get("MAIL_FROM_EMAIL", "")
    name = os.environ.get("MAIL_FROM_NAME", "เว็บแอปทำนายความเสี่ยงโรคเบาหวาน")
    
    # ตรวจสอบโหมดปัจจุบัน
    m = mode()

    # กรณีโหมดพัฒนา (Console Mode): พิมพ์รายละเอียดข้อความลงหน้าจอ Terminal
    if m == "console":
        print(f"\n[MAIL:console] ถึง: {to} | หัวข้อ: {subject}\n{text or html}\n")
        return m

    # ตรวจสอบว่าได้กำหนดที่อยู่อีเมลผู้ส่ง (Sender) แล้วหรือยัง
    if not sender:
        raise MailError("ยังไม่ได้ตั้งค่า MAIL_FROM_EMAIL (ต้องเป็นอีเมลผู้ส่งที่ยืนยันแล้วใน Brevo)")

    try:
        # ----------------------------------------------------------------------
        # โหมดที่ 1: ส่งผ่าน Brevo HTTPS API (v3 Transactional Email Endpoint)
        # ปลอดภัยสูง ไม่ถูกบล็อกพอร์ต ทำงานได้เสถียรบน Cloud Host
        # ----------------------------------------------------------------------
        if m == "brevo_api":
            # จัดเตรียม Payload ข้อมูลตามสเปกของ Brevo API v3
            payload = {
                "sender": {"email": sender, "name": name},
                "to": [{"email": to}],
                "subject": subject,
                "htmlContent": html,
                "textContent": text or None
            }
            body = json.dumps(payload).encode("utf-8")
            
            # สร้างคำขอ HTTP POST ไปยัง Endpoint ของ Brevo
            req = urllib.request.Request(
                "https://api.brevo.com/v3/smtp/email",
                data=body,
                method="POST",
                headers={
                    "api-key": os.environ["BREVO_API_KEY"],
                    "content-type": "application/json",
                    "accept": "application/json"
                }
            )
            # ส่งคำขอและรอรับการตอบกลับ (Timeout 20 วินาที)
            urllib.request.urlopen(req, timeout=20).read()

        # ----------------------------------------------------------------------
        # โหมดที่ 2: ส่งผ่านโปรโตคอลมาตรฐาน SMTP (Brevo SMTP Relay)
        # ----------------------------------------------------------------------
        else:
            msg = EmailMessage()
            msg["From"] = f"{name} <{sender}>"
            msg["To"] = to
            msg["Subject"] = subject
            msg.set_content(text or "กรุณาเปิดอีเมลนี้ด้วยโปรแกรมที่รองรับ HTML")
            msg.add_alternative(html, subtype="html")
            
            # เชื่อมต่อไปยัง SMTP Server พร้อมเปิดใช้การเข้ารหัส TLS
            smtp_host = os.environ["SMTP_HOST"]
            smtp_port = int(os.environ.get("SMTP_PORT", 587))
            with smtplib.SMTP(smtp_host, smtp_port, timeout=20) as s:
                s.starttls()
                s.login(os.environ["SMTP_USER"], os.environ["SMTP_PASS"])
                s.send_message(msg)

    except urllib.error.HTTPError as e:
        # กรณี Brevo API ตอบกลับด้วยสถานะ Error (เช่น 401 Unauthorized, 403 Forbidden IP)
        err_msg = e.read().decode("utf-8", "ignore")[:200]
        raise MailError(f"Brevo API ตอบกลับรหัส {e.code}: {err_msg}")
    except Exception as e:
        # กรณีข้อผิดพลาดอื่น ๆ เช่น เครือข่ายขัดข้อง
        raise MailError(f"ส่งอีเมลไม่สำเร็จ: {e}")

    return m
