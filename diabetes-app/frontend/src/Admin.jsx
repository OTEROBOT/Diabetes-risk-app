// ==============================================================================
// โครงงาน: เว็บแอปพลิเคชันทำนายความเสี่ยงโรคเบาหวานด้วยการถดถอยโลจิสติก
//          (Web Application for Diabetes Risk Prediction Using Logistic Regression)
// สาขาวิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์ มหาวิทยาลัยราชภัฏอุดรธานี
// ------------------------------------------------------------------------------
// ไฟล์: frontend/src/Admin.jsx (โมดูลส่วนการบริหารจัดการระบบของผู้ดูแลระบบ Admin)
// แผนที่ขอบเขตการศึกษา (Section 1.3 Scope of Study):
//   1.3.1 ความสามารถของผู้ดูแลระบบ (Admin)
//     - 1.3.1.2: จัดการข้อมูลผู้ใช้งานได้ (เพิ่ม, ลบ, แก้ไข, ค้นหา, ตรวจสอบ)
//     - 1.3.1.3: จัดการข้อมูลความรู้ได้ (เพิ่ม, ลบ, แก้ไข, อัปโหลดรูปภาพประกอบ)
//     - 1.3.1.4: ฝึกแบบจำลอง บันทึกแบบจำลอง และแสดงค่าสถิติประสิทธิภาพ
//                (Accuracy, Precision, Recall, F1-score, ROC-AUC, 5-Fold Cross-validation)
//     - 1.3.1.5: แสดงสถิติและภาพรวมการใช้งานระบบ (Dashboard: จำนวนสมาชิก, ชุดข้อมูล, แบบจำลอง, ประวัติการประเมิน)
//   1.3.4 ความสามารถของระบบ (System)
//     - 1.3.4.2: ประมวลผลด้วยแบบจำลอง Logistic Regression จากชุดข้อมูล BRFSS 2015 (70,692 ระเบียน)
//     - 1.3.4.4: จัดเก็บแบบจำลองที่ผ่านการฝึกเพื่อนำไปใช้ในการทำนายจริง (Active Model Deployment)
//     - 1.3.4.5: แบ่งชุดข้อมูล Train 80% / Test 20% และตรวจสอบความถูกต้องด้วย 5-Fold Cross-validation
// ------------------------------------------------------------------------------
// แผนที่กระบวนการตามบทที่ 3 (Data Flow Diagrams & Flowcharts):
//   - Process 3.1: จัดการข้อมูลผู้ใช้งาน (ตารางที่ 3.10 - 3.14 / รูปที่ 3.18)
//   - Process 3.2: จัดการข้อมูลความรู้ (ตารางที่ 3.15 - 3.18 / รูปที่ 3.19)
//   - Process 4.1: ตรวจสอบแบบจำลองด้วย 5-Fold Cross-validation (ตารางที่ 3.19 / รูปที่ 3.20)
//   - Process 4.2: สร้างแบบจำลองและบันทึกโมเดล (ตารางที่ 3.20, 3.21 / รูปที่ 3.21)
//   - Process 4.3: ทดสอบประสิทธิภาพแบบจำลองและเปิดใช้งาน (ตารางที่ 3.22 / รูปที่ 3.22)
//   - Process 7.0: ระบบแสดงผลสถิติและภาพรวม (ตารางที่ 3.28 - 3.30 / รูปที่ 3.28)
// ==============================================================================

import React, { useEffect, useState, useCallback } from 'react'
import { api, pct } from './api.js'
import { Msg } from './App.jsx'

// 11 ตัวแปรคุณลักษณะสุขภาพมาตรฐานตามที่กำหนดในขอบเขต 1.3.2.3 และบทที่ 3 ตารางที่ 3.4
const DEFAULT11 = [
  'GenHlth', 'HighBP', 'BMI', 'HighChol', 'Age', 
  'DiffWalk', 'PhysHlth', 'HeartDiseaseorAttack', 'Stroke', 
  'CholCheck', 'PhysActivity'
]

// ==============================================================================
// ส่วนที่ 1: แผงควบคุมสถิติและภาพรวมระบบ (Dashboard Component)
// ขอบเขต: 1.3.1.5 (แสดงสถิติจำนวนสมาชิก, ชุดข้อมูล, ระเบียนข้อมูลรวม, แบบจำลอง, ประวัติการประเมิน)
// กระบวนการ: 7.0 (ระบบแสดงผลสถิติและภาพรวม / ตารางที่ 3.28 - 3.30 / รูปที่ 3.28)
// ==============================================================================
export function Dashboard() {
  const [d, setD] = useState(null)

  // ดึงข้อมูลสถิติรวมของระบบจาก API /api/dashboard
  useEffect(() => { 
    api('/dashboard').then(setD) 
  }, [])

  if (!d) return <div className="page">กำลังโหลดสถิติภาพรวม...</div>

  // โครงสร้างการ์ดแสดงผลตัวชี้วัด 5 หมวดหมู่ตามการออกแบบในบทที่ 3
  const c = [
    ['จำนวนสมาชิกในระบบ', d.members],
    ['จำนวนชุดข้อมูล (ไฟล์ CSV)', d.datasets],
    ['จำนวนระเบียนข้อมูลรวมทั้งหมด', d.records.toLocaleString()],
    ['จำนวนแบบจำลองที่สร้างขึ้น', d.models],
    ['จำนวนครั้งที่ประเมินความเสี่ยง', d.predictions]
  ]

  return (
    <div className="page">
      <h3>Dashboard สรุปภาพรวมของระบบ</h3>
      <div className="grid">
        {c.map(([a, b]) => (
          <div className="card" key={a}>
            <h4>{a}</h4>
            <div className="big">{b}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ==============================================================================
// ส่วนที่ 2: ระบบจัดการข้อมูลผู้ใช้งาน (Users Management Component)
// ขอบเขต: 1.3.1.2 (เพิ่ม, แก้ไข, ลบ, ค้นหา, ตรวจสอบข้อมูลสมาชิก)
// กระบวนการ: 3.1 (จัดการข้อมูลผู้ใช้งาน / ตารางที่ 3.10 - 3.14 / รูปที่ 3.18)
// ==============================================================================
export function Users({ me }) {
  // ฟอร์มข้อมูลผู้ใช้งานเริ่มต้น
  const blankUser = { 
    username: '', fullname: '', email: '', birthdate: '', 
    gender: '', diabetes_history: '', role: 'user', password: '' 
  }
  
  const [list, setList] = useState([])     // รายการผู้ใช้งาน
  const [s, setS] = useState('')           // คำค้นหา
  const [ed, setEd] = useState(null)       // State สำหรับการแก้ไขหรือเพิ่มผู้ใช้
  const [e, setE] = useState('')           // ข้อความแจ้งเตือน Error
  const [ok, setOk] = useState('')         // ข้อความแจ้งเตือน Success

  // [กระบวนการ 3.1] โหลดรายการผู้ใช้งาน พร้อมระบบค้นหาแบบ Real-time
  const load = useCallback(() => (
    api('/users?q=' + encodeURIComponent(s)).then(setList)
  ), [s])

  useEffect(() => { 
    const t = setTimeout(load, 250)
    return () => clearTimeout(t) 
  }, [load])

  // [กระบวนการ 3.1] บันทึกการเพิ่มหรือแก้ไขข้อมูลผู้ใช้งาน
  const save = async () => {
    try {
      if (ed.id) {
        // อัปเดตข้อมูลผู้ใช้งานเดิม (ตารางที่ 3.12 / รูปที่ 3.18)
        await api('/users/' + ed.id, 'PUT', ed)
        setOk('บันทึกการแก้ไขข้อมูลผู้ใช้งานสำเร็จ')
      } else {
        // เพิ่มข้อมูลผู้ใช้งานใหม่ (ตารางที่ 3.11 / รูปที่ 3.18)
        await api('/users', 'POST', ed)
        setOk('เพิ่มผู้ใช้งานใหม่สำเร็จ')
      }
      setEd(null); setE(''); load()
    } catch (x) { setE(x.message) }
  }

  // [กระบวนการ 3.1] ลบข้อมูลผู้ใช้งานออกจากระบบ (ตารางที่ 3.13 / รูปที่ 3.18)
  const del = async u => { 
    if (!confirm(`ยืนยันการลบผู้ใช้ "${u.username}" ออกจากระบบ?`)) return
    try { 
      await api('/users/' + u.id, 'DELETE')
      setOk('ลบข้อมูลผู้ใช้งานสำเร็จ')
      setE('')
      load() 
    } catch (x) { setE(x.message) } 
  }

  return (
    <div className="page">
      <div className="bar">
        <b>จัดการข้อมูลผู้ใช้งานในระบบ</b>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input 
            style={{ maxWidth: 280 }} 
            placeholder="ค้นหา username / ชื่อ / รหัส" 
            value={s} 
            onChange={x => setS(x.target.value)} 
          />
          <button className="btn sm" onClick={() => { setEd({ ...blankUser }); setOk(''); setE('') }}>
            + เพิ่มผู้ใช้งาน
          </button>
        </div>
      </div>
      <Msg e={e} ok={ok} />

      {/* ฟอร์มเพิ่มหรือแก้ไขผู้ใช้งาน */}
      {ed && (
        <div className="card" style={{ marginBottom: 14 }}>
          <h4>{ed.id ? `แก้ไขข้อมูลผู้ใช้: ${ed.username}` : 'เพิ่มผู้ใช้งานใหม่'}</h4>
          <div className="row">
            <div>
              <label>ชื่อผู้ใช้งาน (Username)</label>
              <input disabled={!!ed.id} value={ed.username || ''} onChange={x => setEd({ ...ed, username: x.target.value })} />
            </div>
            <div>
              <label>ชื่อ-นามสกุลจริง</label>
              <input value={ed.fullname || ''} onChange={x => setEd({ ...ed, fullname: x.target.value })} />
            </div>
            <div>
              <label>อีเมล</label>
              <input value={ed.email || ''} onChange={x => setEd({ ...ed, email: x.target.value })} />
            </div>
            <div>
              <label>วันเกิด</label>
              <input type="date" value={ed.birthdate || ''} onChange={x => setEd({ ...ed, birthdate: x.target.value })} />
            </div>
            <div>
              <label>เพศ</label>
              <select value={ed.gender || ''} onChange={x => setEd({ ...ed, gender: x.target.value })}>
                <option value="">-- เลือกเพศ --</option>
                {['ชาย', 'หญิง', 'อื่นๆ'].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label>ประวัติโรคเบาหวาน</label>
              <select value={ed.diabetes_history || ''} onChange={x => setEd({ ...ed, diabetes_history: x.target.value })}>
                <option value="">-- เลือกประวัติ --</option>
                {['ไม่เคยเป็น', 'เคยเป็นภาวะก่อนเบาหวาน', 'เคยเป็นเบาหวาน'].map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label>บทบาทสิทธิ์ (Role)</label>
              <select value={ed.role} onChange={x => setEd({ ...ed, role: x.target.value })}>
                <option value="user">สมาชิกทั่วไป (Member/User)</option>
                <option value="admin">ผู้ดูแลระบบ (Admin)</option>
              </select>
            </div>
            <div>
              <label>{ed.id ? 'รหัสผ่านใหม่ (เว้นว่างหากไม่ต้องการเปลี่ยน)' : 'รหัสผ่าน (อย่างน้อย 6 ตัวอักษร)'}</label>
              <input type="password" value={ed.password || ''} onChange={x => setEd({ ...ed, password: x.target.value })} />
            </div>
          </div>
          <div className="row" style={{ marginTop: 12, maxWidth: 320 }}>
            <button className="btn" onClick={save}>บันทึกข้อมูล</button>
            <button className="btn sec2" onClick={() => setEd(null)}>ยกเลิก</button>
          </div>
        </div>
      )}

      {/* ตารางแสดงข้อมูลผู้ใช้งาน */}
      {!list.length ? (
        <div className="err">ไม่พบข้อมูลผู้ใช้งาน</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>ชื่อ-นามสกุล</th>
              <th>อีเมล</th>
              <th>วันเกิด</th>
              <th>เพศ</th>
              <th>ประวัติเบาหวาน</th>
              <th>สิทธิ์</th>
              <th>สมัครเมื่อ</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {list.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.username}</td>
                <td>{u.fullname}</td>
                <td>{u.email}</td>
                <td>{u.birthdate}</td>
                <td>{u.gender}</td>
                <td>{u.diabetes_history}</td>
                <td>{u.role}</td>
                <td>{u.createdate}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn sm" onClick={() => { setEd({ ...u, password: '' }); setOk(''); setE('') }}>แก้ไข</button>{' '}
                  <button className="btn sm red" disabled={u.id === me?.id} onClick={() => del(u)}>ลบ</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

// ==============================================================================
// ส่วนที่ 3: ระบบจัดการข้อมูลความรู้โรคเบาหวาน (Article Management Component)
// ขอบเขต: 1.3.1.3 (เพิ่ม, ลบ, แก้ไขข้อมูลความรู้, อัปโหลดรูปภาพ)
// กระบวนการ: 3.2 (จัดการข้อมูลความรู้ / ตารางที่ 3.15 - 3.18 / รูปที่ 3.19)
// ==============================================================================
export function ArticleAdmin() {
  const blank = { title: '', category: '', imagepath: '', content: '' }
  const [list, setList] = useState([])     // รายการบทความ
  const [f, setF] = useState(null)         // State สำหรับฟอร์มบทความ
  const [e, setE] = useState('')
  const [ok, setOk] = useState('')

  const load = () => api('/articles').then(setList)
  useEffect(() => { load() }, [])

  // บันทึกการเพิ่มหรือแก้ไขบทความความรู้ (Process 3.2 / ตารางที่ 3.16, 3.17)
  const save = async () => {
    if (!confirm('ยืนยันการบันทึกข้อมูลบทความความรู้?')) return
    try {
      if (f.article_id) {
        await api('/articles/' + f.article_id, 'PUT', f)
        setOk('แก้ไขบทความความรู้สำเร็จ')
      } else {
        await api('/articles', 'POST', f)
        setOk('เพิ่มบทความความรู้สำเร็จ')
      }
      setE(''); setF(null); load()
    } catch (x) { setE(x.message) }
  }

  // ลบบทความความรู้ (Process 3.2 / ตารางที่ 3.18)
  const del = async a => { 
    if (!confirm(`ยืนยันการลบบทความ "${a.title}"?`)) return
    await api('/articles/' + a.article_id, 'DELETE')
    setOk('ลบข้อมูลบทความสำเร็จ')
    load() 
  }

  const S = k => x => setF({ ...f, [k]: x.target.value })

  // อัปโหลดรูปภาพประกอบบทความ
  const upImg = async x => {
    const file = x.target.files[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    try { 
      const r = await api('/upload-image', 'POST', fd)
      setF(v => ({ ...v, imagepath: r.url }))
      setE('') 
    } catch (err) { setE(err.message) }
  }

  return (
    <div className="page">
      <div className="bar">
        <b>จัดการข้อมูลความรู้โรคเบาหวาน</b>
        <button className="btn" onClick={() => { setF(blank); setOk('') }}>+ เพิ่มข้อมูลความรู้</button>
      </div>
      <Msg e={e} ok={ok} />

      {f && (
        <div className="card" style={{ marginBottom: 14 }}>
          <label>หัวข้อเรื่อง (Title)</label>
          <input value={f.title} onChange={S('title')} />
          <div className="row">
            <div>
              <label>หมวดหมู่ (Category)</label>
              <input value={f.category || ''} onChange={S('category')} />
            </div>
            <div>
              <label>รูปภาพประกอบ (Image URL หรืออัปโหลดไฟล์)</label>
              <input placeholder="https://..." value={f.imagepath || ''} onChange={S('imagepath')} />
              <input type="file" accept="image/png,image/jpeg,image/gif,image/webp" style={{ marginTop: 6 }} onChange={upImg} />
            </div>
          </div>
          {f.imagepath && (
            <div style={{ marginTop: 8, background: '#f8fafc', padding: 8, borderRadius: 8, border: '1px solid #e2e8f0', display: 'inline-block' }}>
              <img src={f.imagepath} alt="" style={{ maxHeight: 260, maxWidth: '100%', objectFit: 'contain', borderRadius: 6, display: 'block' }} />
            </div>
          )}
          <label>เนื้อหาบทความ (Content)</label>
          <textarea rows="8" value={f.content || ''} onChange={S('content')} />
          <div className="row" style={{ marginTop: 12, maxWidth: 320 }}>
            <button className="btn" onClick={save}>บันทึกข้อมูล</button>
            <button className="btn sec2" onClick={() => setF(null)}>ยกเลิก</button>
          </div>
        </div>
      )}

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>หัวข้อบทความ</th>
            <th>หมวดหมู่</th>
            <th>วันที่เผยแพร่</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {list.map(a => (
            <tr key={a.article_id}>
              <td>{a.article_id}</td>
              <td>{a.title}</td>
              <td>{a.category}</td>
              <td>{a.createdate}</td>
              <td style={{ whiteSpace: 'nowrap' }}>
                <button className="btn sm" onClick={() => { setF(a); setOk('') }}>แก้ไข</button>{' '}
                <button className="btn sm red" onClick={() => del(a)}>ลบ</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ==============================================================================
// ส่วนที่ 4: ระบบอัปโหลดและจัดการชุดข้อมูล (Upload Dataset Component)
// ขอบเขต: 1.3.4.2 (ชุดข้อมูล BRFSS 2015 70,692 ระเบียน, คอลัมน์ Diabetes_binary)
// กระบวนการ: 4.0 (การจัดเตรียมชุดข้อมูลสำหรับสร้างแบบจำลอง)
// ==============================================================================
export function Datasets() {
  const [list, setList] = useState([])
  const [file, setFile] = useState(null)
  const [e, setE] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)

  const load = () => api('/datasets').then(setList)
  useEffect(() => { load() }, [])

  // อัปโหลดไฟล์ CSV เข้าสู่ระบบ
  const up = async () => {
    if (!file) return setE('กรุณาเลือกไฟล์ชุดข้อมูล CSV')
    setBusy(true); setE(''); setOk('')
    const fd = new FormData()
    fd.append('file', file)
    try { 
      await api('/datasets', 'POST', fd)
      setOk('อัปโหลดชุดข้อมูลเข้าสู่ระบบสำเร็จ')
      setFile(null)
      load() 
    } catch (x) { setE(x.message) }
    setBusy(false)
  }

  // ลบไฟล์ชุดข้อมูล
  const del = async d => { 
    if (confirm(`ยืนยันการลบชุดข้อมูล "${d.filename}"?`)) { 
      await api('/datasets/' + d.id, 'DELETE')
      load() 
    } 
  }

  return (
    <div className="page">
      <h3>Upload Dataset จัดการชุดข้อมูล</h3>
      <div className="card">
        <input type="file" accept=".csv" onChange={x => setFile(x.target.files[0])} />
        <p className="muted">
          ไฟล์ CSV ต้องมีคอลัมน์เป้าหมาย <b>Diabetes_binary</b> (0 = ไม่เป็นเบาหวาน, 1 = เป็นเบาหวาน) เช่น <i>diabetes_binary_5050split2.csv</i>
        </p>
        <button className="btn" disabled={busy} onClick={up}>
          {busy ? 'กำลังอัปโหลดชุดข้อมูล...' : 'Upload Dataset'}
        </button>
        <Msg e={e} ok={ok} />
      </div>

      <table style={{ marginTop: 16 }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>ชื่อไฟล์ชุดข้อมูล</th>
            <th>จำนวนระเบียน (Rows)</th>
            <th>จำนวนคอลัมน์ (Cols)</th>
            <th>จัดการ</th>
          </tr>
        </thead>
        <tbody>
          {list.map(d => (
            <tr key={d.id}>
              <td>{d.id}</td>
              <td>{d.filename}</td>
              <td>{d.rows.toLocaleString()}</td>
              <td>{d.cols}</td>
              <td><button className="btn sm red" onClick={() => del(d)}>ลบ</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ==============================================================================
// ส่วนที่ 5: ระบบฝึกสอนแบบจำลอง (Train Model Component)
// ขอบเขต: 1.3.1.4 (ฝึกและบันทึกโมเดล), 1.3.4.5 (Train 80% / Test 20%, 5-Fold Cross-validation)
// กระบวนการ: 4.1 (5-Fold CV), 4.2 (สร้างแบบจำลอง / ตารางที่ 3.19, 3.20 / รูปที่ 3.20, 3.21)
// ==============================================================================
export function TrainModel() {
  const [ds, setDs] = useState([])
  const [id, setId] = useState('')
  const [sel, setSel] = useState(DEFAULT11)       // ตัวแปรที่เลือก (ค่าเริ่มต้น 11 ตัวแปรตามขอบเขต 1.3.2.3)
  const [split, setSplit] = useState(0.2)        // สัดส่วน Test Split: 0.2 = 80/20 (ขอบเขต 1.3.4.5)
  const [k, setK] = useState(5)                  // K-Fold Cross Validation: 5-Fold (ขอบเขต 1.3.4.5)
  const [sm, setSm] = useState(false)            // ตัวเลือกเปิดใช้งาน SMOTE
  const [e, setE] = useState('')
  const [r, setR] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => { 
    api('/datasets').then(d => { 
      setDs(d)
      if (d[0]) setId(d[0].id) 
    }) 
  }, [])

  const cur = ds.find(d => d.id === +id)
  const cols = cur ? JSON.parse(cur.columns).filter(c => c !== 'Diabetes_binary') : []
  const tog = c => setSel(sel.includes(c) ? sel.filter(x => x !== c) : [...sel, c])

  // ดำเนินการฝึกโมเดล (Process 4.1 & 4.2)
  const train = async () => {
    setE(''); setR(null); setBusy(true)
    try { 
      const res = await api('/models/train', 'POST', { 
        dataset_id: +id, 
        features: sel, 
        test_size: split, 
        k, 
        smote: sm 
      })
      setR(res) 
    } catch (x) { setE(x.message) }
    setBusy(false)
  }

  return (
    <div className="page">
      <h3>Train Model ฝึกสอนแบบจำลองการถดถอยโลจิสติก</h3>
      <div className="card">
        <Msg e={e} />
        
        {/* เลือกชุดข้อมูลสำหรับฝึกโมเดล */}
        <label>เลือกชุดข้อมูล (Select Dataset)</label>
        <select value={id} onChange={x => { setId(x.target.value); setSel(DEFAULT11) }}>
          {!ds.length && <option>ยังไม่มีชุดข้อมูลในระบบ (กรุณาไปที่ Upload Dataset)</option>}
          {ds.map(d => (
            <option key={d.id} value={d.id}>
              #{d.id} {d.filename} ({d.rows.toLocaleString()} แถว)
            </option>
          ))}
        </select>

        {/* อัลกอริทึมที่ใช้: การถดถอยโลจิสติก (Logistic Regression) */}
        <label>อัลกอริทึม (Algorithm)</label>
        <select disabled>
          <option>Logistic Regression (การถดถอยโลจิสติก)</option>
        </select>

        {/* การแบ่งชุดข้อมูล Train/Test และการทำ K-Fold Cross-Validation (ขอบเขต 1.3.4.5) */}
        <div className="row">
          <div>
            <label>สัดส่วนแบ่งข้อมูล Train / Test Split</label>
            <select value={split} onChange={x => setSplit(+x.target.value)}>
              <option value="0.2">Train 80% / Test 20% (มาตรฐานตามรายงานขอบเขต 1.3.4.5)</option>
              <option value="0.3">Train 70% / Test 30%</option>
              <option value="0.1">Train 90% / Test 10%</option>
            </select>
          </div>
          <div>
            <label>การตรวจสอบไขว้ K-Fold Cross Validation</label>
            <select value={k} onChange={x => setK(+x.target.value)}>
              {[3, 5, 10].map(v => (
                <option key={v} value={v}>
                  {v}-Fold CV {v === 5 ? '(มาตรฐานตามรายงานขอบเขต 1.3.4.5)' : ''}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ตัวเลือก SMOTE */}
        <label style={{ display: 'flex', gap: 8, alignItems: 'center', fontWeight: 400, marginTop: 10 }}>
          <input style={{ width: 'auto' }} type="checkbox" checked={sm} onChange={x => setSm(x.target.checked)} />
          เปิดใช้งาน SMOTE (Synthetic Minority Over-sampling Technique สำหรับจัดการชุดข้อมูลไม่สมดุล)
        </label>

        {/* เลือกตัวแปรคุณลักษณะ (Feature Selection) */}
        <div className="bar" style={{ marginTop: 16 }}>
          <b>เลือกตัวแปรคุณลักษณะสุขภาพ (Selected {sel.length}/{cols.length} Features)</b>
          <span>
            <button className="btn sm sec2" onClick={() => setSel(cols)}>เลือกทั้งหมด (All)</button>{' '}
            <button className="btn sm sec2" onClick={() => setSel(DEFAULT11.filter(c => cols.includes(c)))}>
              11 ตัวแปรมาตรฐาน (Default 11)
            </button>
          </span>
        </div>
        <div className="feat">
          {cols.map(c => (
            <label key={c}>
              <input type="checkbox" checked={sel.includes(c)} onChange={() => tog(c)} />
              {c}
            </label>
          ))}
        </div>

        {/* ปุ่มสั่งฝึกโมเดล */}
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <button className="btn" disabled={busy || !cur} onClick={train}>
            {busy ? 'กำลังฝึกสอนแบบจำลองทางสถิติ...' : `Train Model (${sel.length} ตัวแปร)`}
          </button>
        </div>

        {/* แสดงผลสรุปเมื่อฝึกโมเดลสำเร็จ */}
        {r && (
          <div className="ok" style={{ marginTop: 16 }}>
            ฝึกโมเดลสำเร็จ (Model #{r.id}) — Accuracy: {pct(r.accuracy)} · Precision: {pct(r.precision)} · Recall: {pct(r.recall)} · F1-Score: {pct(r.f1)} · ROC-AUC: {pct(r.auc)} · CV({k}-fold): {pct(r.cv)}
            <br />
            👉 สามารถไปที่เมนู <b>Test Model</b> เพื่อตรวจสอบ Confusion Matrix และเปิดใช้งานโมเดล
          </div>
        )}
      </div>
    </div>
  )
}

// ==============================================================================
// ส่วนที่ 6: ระบบทดสอบและเปิดใช้งานโมเดล (Test Model & Model Deployment)
// ขอบเขต: 1.3.1.4 (แสดงค่าสถิติประสิทธิภาพ), 1.3.4.4 (เปิดใช้งานโมเดลทำนายจริง)
// กระบวนการ: 4.3 (ทดสอบประสิทธิภาพและเปิดใช้งานแบบจำลอง / ตารางที่ 3.22 / รูปที่ 3.22)
// ==============================================================================
export function TestModel() {
  const [ms, setMs] = useState([])     // รายการโมเดลทั้งหมด
  const [e, setE] = useState('')
  const [ok, setOk] = useState('')
  const [t, setT] = useState(null)     // ผลลัพธ์การทดสอบโมเดลและ Confusion Matrix

  const load = () => api('/models').then(setMs)
  useEffect(() => { load() }, [])

  // ค้นหาแบบจำลองที่มีค่าความถูกต้อง (Accuracy) สูงที่สุด (Best Model)
  const best = ms.length ? ms.reduce((a, b) => (b.accuracy > a.accuracy ? b : a)) : null

  // [ขอบเขต 1.3.4.4] [กระบวนการ 4.3] เปิดใช้งานโมเดลสำหรับการทำนายจริง (Active Model)
  const act = async m => { 
    try { 
      await api(`/models/${m.id}/activate`, 'POST')
      setOk(`เปิดใช้งานแบบจำลอง "${m.name}" สำหรับการทำนายจริงเรียบร้อยแล้ว`)
      setE(''); load() 
    } catch (x) { setE(x.message); setOk('') } 
  }

  // [ขอบเขต 1.3.1.4] [กระบวนการ 4.3] สั่งทดสอบโมเดลซ้ำบนชุดทดสอบ Test Set
  const test = async m => {
    try {
      const res = await api(`/models/${m.id}/test`, 'POST')
      setT({ m, ...res })
    } catch (x) { setE(x.message) }
  }

  // ลบแบบจำลองออกจากระบบ
  const del = async m => { 
    if (confirm(`ยืนยันการลบแบบจำลอง "${m.name}" และประวัติการทำนายที่เกี่ยวข้อง?`)) { 
      await api('/models/' + m.id, 'DELETE')
      setT(null); load() 
    } 
  }

  const M = ([a, v]) => (
    <div className="card" key={a}>
      <h4>{a}</h4>
      <div className="big">{pct(v)}</div>
    </div>
  )

  return (
    <div className="page">
      <h3>Machine Learning Models แบบจำลองการถดถอยโลจิสติก</h3>
      <p className="muted">
        ตารางแสดงแบบจำลองทั้งหมด ค่าสถิติวัดจากชุดทดสอบอิสระ (Test Set 20%) ยกเว้น CV ซึ่งเป็นค่าเฉลี่ยความถูกต้องจากการตรวจสอบไขว้ 5-Fold บนชุดฝึก · แบบจำลองที่ระบุว่า <b>Active</b> คือแบบจำลองที่ระบบนำไปใช้ทำนายความเสี่ยงให้สมาชิกจริง
      </p>
      <Msg e={e} ok={ok} />

      {/* ส่วนแสดงแบบจำลองที่แม่นยำที่สุด (Best Model Highlights) */}
      {best && (
        <>
          <div className="card" style={{ marginBottom: 12 }}>
            <h4>🏆 Best Model (Highest Accuracy แบบจำลองที่มีความถูกต้องสูงสุด)</h4>
            <b style={{ fontSize: 20 }}>{best.name}</b>
          </div>
          <div className="grid" style={{ marginBottom: 16 }}>
            {[
              ['ความถูกต้อง (Accuracy)', best.accuracy],
              ['ความแม่นยำ (Precision)', best.precision],
              ['ความไว (Recall)', best.recall],
              ['ค่าคะแนน F1 (F1-Score)', best.f1],
              ['พื้นที่ใต้กราฟ ROC (AUC)', best.auc],
              ['5-Fold Cross Validation', best.cv]
            ].map(M)}
          </div>
        </>
      )}

      {/* ตารางแสดงแบบจำลองทั้งหมด */}
      {!ms.length ? (
        <div className="err">ยังไม่มีแบบจำลองในระบบ — กรุณาไปที่เมนู Train Model เพื่อฝึกสอนแบบจำลอง</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ชื่อแบบจำลอง</th>
              <th>จำนวนตัวแปร</th>
              <th>Accuracy</th>
              <th>Precision</th>
              <th>Recall</th>
              <th>F1-Score</th>
              <th>ROC-AUC</th>
              <th>5-Fold CV</th>
              <th>สถานะการใช้งาน</th>
              <th>จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {ms.map(m => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{JSON.parse(m.features).length} ตัวแปร</td>
                <td>{pct(m.accuracy)}</td>
                <td>{pct(m.precision)}</td>
                <td>{pct(m.recall)}</td>
                <td>{pct(m.f1)}</td>
                <td>{pct(m.auc)}</td>
                <td>{pct(m.cv)}</td>
                <td>
                  {m.is_active ? <b style={{ color: '#166534' }}>● Active (ใช้งานอยู่)</b> : '-'}
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="btn sm" onClick={() => test(m)}>ทดสอบ</button>{' '}
                  <button className="btn sm sec2" onClick={() => act(m)}>เปิดใช้งาน</button>{' '}
                  <button className="btn sm red" onClick={() => del(m)}>ลบ</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* ส่วนแสดงผลการทดสอบเชิงลึก Confusion Matrix (TP, TN, FP, FN) */}
      {t && (
        <div className="card" style={{ marginTop: 16, border: '2px solid #2563eb' }}>
          <h4>📊 รายละเอียดผลการทดสอบแบบจำลอง: {t.m.name} (ชุดทดสอบ {t.n_test.toLocaleString()} ตัวอย่าง)</h4>
          <div className="grid">
            {[
              ['Accuracy (ความถูกต้อง)', t.accuracy],
              ['Precision (ความแม่นยำ)', t.precision],
              ['Recall (ความไว)', t.recall],
              ['F1-Score (คะแนน F1)', t.f1],
              ['ROC-AUC (พื้นที่ใต้กราฟ)', t.auc]
            ].map(M)}
          </div>
          <div style={{ marginTop: 12, padding: 10, background: '#f8fafc', borderRadius: 8, fontSize: 14 }}>
            <b>Confusion Matrix (ตารางแจกแจงข้อผิดพลาด):</b>
            <div style={{ marginTop: 4 }}>
              • ผลบวกจริง (True Positive: TP) = <b>{t.tp}</b> ราย | ผลลบจริง (True Negative: TN) = <b>{t.tn}</b> ราย
            </div>
            <div>
              • ผลบวกลวง (False Positive: FP) = <b>{t.fp}</b> ราย | ผลลบลวง (False Negative: FN) = <b>{t.fn}</b> ราย
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
