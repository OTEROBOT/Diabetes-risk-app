// ==============================================================================
// ไฟล์: frontend/src/api.js
// ขอบเขตระบบที่เกี่ยวข้อง:
//   - บทที่ 2 หัวข้อ 2.2.1.7: รูปแบบสถาปัตยกรรม Client-Server และวงจรการแลกเปลี่ยนข้อมูล (Request-Response Cycle)
//   - การเชื่อมต่อสื่อสารระหว่าง React Single Page Application (Client) กับ Flask RESTful API (Server)
// หน้าที่ของไฟล์:
//   โมดูลฟังก์ชันหลักสำหรับส่งคำขอ HTTP Request (GET, POST, PUT, DELETE) ไปยัง Backend API
//   พร้อมจัดการ Session Credentials (Cookie), Content-Type Header และการแปลงผลลัพธ์ JSON
// ==============================================================================

/**
 * ฟังก์ชันกลางสำหรับเรียกใช้งาน RESTful API ฝั่งเซิร์ฟเวอร์
 * @param {string} path - เส้นทาง API Endpoint (เช่น '/login', '/predict', '/articles')
 * @param {string} method - โปรโตคอล HTTP Method ('GET', 'POST', 'PUT', 'DELETE')
 * @param {object|FormData} body - ข้อมูล Payload ที่ต้องการส่งไปประมวลผล (JSON Object หรือ FormData สำหรับอัปโหลดไฟล์)
 * @returns {Promise<any>} - ข้อมูลผลลัพธ์ JSON จากเซิร์ฟเวอร์
 */
export async function api(path, method = 'GET', body) {
  // ตั้งค่า Request Options: รองรับการส่ง Cookie สำหรับระบุตัวตน (credentials: 'same-origin')
  const o = { method, credentials: 'same-origin', headers: {} }

  // กรณีเป็นการอัปโหลดไฟล์ (Multipart/Form-Data เช่น รูปภาพบทความ หรือไฟล์ CSV ชุดข้อมูล)
  if (body instanceof FormData) {
    o.body = body
  } 
  // กรณีเป็นการส่งข้อมูลแบบ JSON ทั่วไป
  else if (body !== undefined) {
    o.headers['Content-Type'] = 'application/json'
    o.body = JSON.stringify(body)
  }

  // ส่ง HTTP Request ไปยัง URL /api + path
  const r = await fetch('/api' + path, o)

  // แปลงผลลัพธ์เป็น Object (ถ้าถอดรหัสไม่ได้ให้ใช้ Object ว่าง)
  const d = await r.json().catch(() => ({}))

  // หากสถานะการตอบกลับไม่ใช่ 2xx (เช่น 400 Bad Request, 401 Unauthorized, 404 Not Found)
  if (!r.ok) {
    throw new Error(d.error || 'เกิดข้อผิดพลาดในการเชื่อมต่อกับเซิร์ฟเวอร์')
  }

  return d
}

/**
 * ฟังก์ชันช่วยแปลงค่าทศนิยม (0.00 – 1.00) ให้เป็นเปอร์เซ็นต์พร้อมทศนิยม 2 ตำแหน่ง
 * ใช้สำหรับแสดงค่าความน่าจะเป็น (Probability Score) และตัวชี้วัดประสิทธิภาพของโมเดล
 * @param {number|null} v - ค่าตัวเลขทศนิยม
 * @returns {string} - ข้อความเปอร์เซ็นต์ เช่น "78.50%"
 */
export const pct = (v) => (v == null ? '-' : (v * 100).toFixed(2) + '%')
