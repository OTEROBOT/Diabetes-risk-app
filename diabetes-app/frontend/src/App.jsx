// ==============================================================================
// โครงงาน: เว็บแอปพลิเคชันทำนายความเสี่ยงโรคเบาหวานด้วยการถดถอยโลจิสติก
//          (Web Application for Diabetes Risk Prediction Using Logistic Regression)
// สาขาวิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์ มหาวิทยาลัยราชภัฏอุดรธานี
// ผู้จัดทำ: นายยศวริศ อาจนนท์ลา และ นายพีรพัฒน์ ธงศรี
// ------------------------------------------------------------------------------
// ไฟล์: frontend/src/App.jsx (คอมโพเนนต์หลักของระบบและการจัดการเส้นทาง Single Page Application)
// แผนที่ขอบเขตการศึกษา (Section 1.3 Scope of Study):
//   1.3.1 ความสามารถของผู้ดูแลระบบ (Admin)
//     - 1.3.1.1: เข้าสู่ระบบและออกจากระบบของผู้ดูแลระบบได้
//     - 1.3.1.2 - 1.3.1.5: ควบคุมและเข้าถึงโมดูล Admin ทั้งหมด (Dashboard, Users, Articles, Datasets, Train, Test)
//   1.3.2 ความสามารถของสมาชิก (Member)
//     - 1.3.2.1: สมัครสมาชิก, เข้าสู่ระบบ, ออกจากระบบ, กู้คืนรหัสผ่าน และแก้ไขข้อมูลส่วนตัว
//     - 1.3.2.2: ศึกษาข้อมูลความรู้เกี่ยวกับโรคเบาหวาน ปัจจัยเสี่ยง และแนวทางดูแลสุขภาพ
//     - 1.3.2.3 - 1.3.2.7: เข้าถึงหน้าแบบประเมินความเสี่ยงและประวัติการประเมิน
//   1.3.3 ความสามารถของผู้ใช้งานทั่วไป / ผู้เยี่ยมชม (User / Visitor)
//     - 1.3.3.1: สมัครสมาชิกและเข้าสู่ระบบเพื่อใช้งานระบบ
//     - 1.3.3.2: ศึกษาข้อมูลความรู้เกี่ยวกับโรคเบาหวาน
//     - 1.3.3.3: ดูข้อมูลภาพรวมของระบบและคู่มือการใช้งานระบบ (PDF 18 หน้า)
// ------------------------------------------------------------------------------
// แผนที่กระบวนการตามบทที่ 3 (Data Flow Diagrams & Flowcharts):
//   - Process 1.0: ระบบสมัครสมาชิก (ตารางที่ 3.6 / รูปที่ 3.14)
//   - Process 2.1: เข้าสู่ระบบ และออกจากระบบ (ตารางที่ 3.8 / รูปที่ 3.16)
//   - Process 2.2: ลืมรหัสผ่านและรีเซ็ตรหัสผ่าน (ตารางที่ 3.9 / รูปที่ 3.17)
//   - Process 6.1: แสดงบทความความรู้โรคเบาหวาน (ตารางที่ 3.24, 3.25 / รูปที่ 3.25)
//   - Process 6.2: แสดงคู่มือการใช้งานระบบ (ตารางที่ 3.26 / รูปที่ 3.26)
//   - Process 6.3: ค้นหาข้อมูลบทความความรู้ (ตารางที่ 3.27 / รูปที่ 3.27)
// ==============================================================================

import React, { useEffect, useState } from 'react'
import { Routes, Route, NavLink, Navigate, useNavigate, useParams, useSearchParams, Link } from 'react-router-dom'
import { api } from './api.js'                                                      // ฟังก์ชันเรียก RESTful API
import Predict, { History } from './Predict.jsx'                                  // คอมโพเนนต์ประเมินความเสี่ยงและประวัติ
import { Dashboard, Users, ArticleAdmin, Datasets, TrainModel, TestModel } from './Admin.jsx' // คอมโพเนนต์ระบบผู้ดูแลระบบ
import logoImg from './logo.png'                                                  // ตราสัญลักษณ์กระทรวงสาธารณสุข

// คอมโพเนนต์แสดงข้อความแจ้งเตือนผลลัพธ์ (ความสำเร็จ / ข้อผิดพลาด)
export const Msg = ({ e, ok }) => (
  e ? <div className="err">{e}</div> : 
  ok ? <div className="ok">{ok}</div> : null
)

// ==============================================================================
// 1. หน้าหลักของระบบ (Home Component)
// ขอบเขต: 1.3.3.3 (แสดงภาพรวมระบบ, เทคนิคการวิจัย, ตัวแปร และอัลกอริทึม)
// ==============================================================================
function Home({ user }) {
  // สรุปข้อมูลทางเทคนิคของโครงการวิจัยตามที่ระบุในบทที่ 1, 2 และ 3
  const items = [
    ['ตัวแปรสุขภาพที่ใช้ประเมิน', '11 ตัวแปร (ตรงตามขอบเขต 1.3.2.3)'],
    ['อัลกอริทึมที่ใช้', 'Logistic Regression (การถดถอยโลจิสติก)'],
    ['ชุดข้อมูลฝึกแบบจำลอง', 'BRFSS 2015 (70,692 ระเบียน ขอบเขต 1.3.4.2)'],
    ['เกณฑ์ตัดสินความเสี่ยง (Threshold)', 'P ≥ 0.50 (ทฤษฎีบทที่ 2)'],
    ['ระดับผลการประเมิน', '2 ระดับ: ปกติ / มีความเสี่ยง (ขอบเขต 1.3.4.1)'],
    ['การตรวจสอบแบบจำลอง', '5-Fold Cross-validation (ขอบเขต 1.3.4.5)'],
    ['การแบ่งข้อมูลทดสอบ', 'Train 80% / Test 20% (ขอบเขต 1.3.4.5)']
  ]

  return (
    <div className="page">
      <div className="grid">
        {items.map(([a, b]) => (
          <div className="card" key={a}>
            <h4>{a}</h4>
            <div style={{ fontWeight: 700, fontSize: 18, color: '#1e293b' }}>{b}</div>
          </div>
        ))}
      </div>
      <div style={{ textAlign: 'center', marginTop: 28 }}>
        {user ? (
          <Link to="/predict">
            <button className="btn">เริ่มทำแบบฟอร์มประเมินความเสี่ยงโรคเบาหวาน</button>
          </Link>
        ) : (
          <Link to="/login">
            <button className="btn">เข้าสู่ระบบ / สมัครสมาชิก เพื่อเริ่มประเมินความเสี่ยง</button>
          </Link>
        )}
      </div>
    </div>
  )
}

// ==============================================================================
// 2. หน้ารวมบทความความรู้โรคเบาหวาน (Articles Component)
// ขอบเขต: 1.3.2.2 (สมาชิกอ่านความรู้), 1.3.3.2 (ผู้เยี่ยมชมอ่านความรู้)
// กระบวนการ: 6.1 (แสดงบทความความรู้ / ตารางที่ 3.24), 6.3 (ค้นหาบทความ / ตารางที่ 3.27)
// ==============================================================================
function Articles() {
  const [list, setList] = useState([])
  const [s, setS] = useState('')
  const [loaded, setLoaded] = useState(false)
  const nav = useNavigate()

  // ดึงข้อมูลบทความจาก API /api/articles พร้อมระบบค้นหาแบบ Real-time
  useEffect(() => {
    const t = setTimeout(() => {
      api('/articles?q=' + encodeURIComponent(s)).then(d => {
        setList(d)
        setLoaded(true)
      })
    }, 250)
    return () => clearTimeout(t)
  }, [s])

  return (
    <div className="page" style={{ maxWidth: 1200 }}>
      <div className="bar" style={{ marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: 24, color: '#1e293b' }}>บทความความรู้เกี่ยวกับโรคเบาหวาน</h2>
          <span className="muted">รวมความรู้ สาระสุขภาพ ปัจจัยเสี่ยง และแนวทางป้องกันโรคเบาหวาน</span>
        </div>
        <input 
          style={{ maxWidth: 320 }} 
          placeholder="🔍 ค้นหาตามหัวข้อ / หมวดหมู่..." 
          value={s} 
          onChange={e => setS(e.target.value)} 
        />
      </div>

      {loaded && !list.length && (
        <div className="err">ไม่พบข้อมูลบทความที่ตรงกับการค้นหา</div>
      )}

      {/* ตารางการ์ดบทความความรู้ */}
      <div className="art-grid">
        {list.map(a => (
          <div className="art-card" key={a.article_id} onClick={() => nav('/articles/' + a.article_id)}>
            {a.imagepath ? (
              <div className="art-card-img-wrap">
                <img
                  src={a.imagepath}
                  alt={a.title}
                  onError={e => {
                    e.currentTarget.style.display = 'none'
                    if (e.currentTarget.parentElement) {
                      e.currentTarget.parentElement.style.height = '160px'
                      e.currentTarget.parentElement.innerHTML = '<div style="display:flex;flex-direction:column;align-items:center;color:#64748b;font-size:14px"><span style="font-size:36px;margin-bottom:4px">📄</span><span>บทความให้ความรู้</span></div>'
                    }
                  }}
                />
              </div>
            ) : (
              <div className="art-card-placeholder">
                <span style={{ fontSize: 38 }}>🏥</span>
                <span style={{ fontWeight: 600 }}>สาระความรู้สุขภาพ</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span className="badge normal" style={{ fontSize: 13, padding: '2px 10px' }}>{a.category || 'ทั่วไป'}</span>
              <span className="muted" style={{ fontSize: 13 }}>{a.createdate?.slice(0, 10)}</span>
            </div>
            <h3 style={{ color: '#1e293b', fontSize: 18, margin: '6px 0 10px', lineHeight: 1.4 }}>{a.title}</h3>
            <p style={{ color: '#64748b', fontSize: 14, margin: '0 0 12px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', lineHeight: 1.6 }}>
              {a.content}
            </p>
            <div style={{ marginTop: 'auto', paddingTop: 8, color: '#2563eb', fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 4 }}>
              อ่านบทความฉบับเต็ม →
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ==============================================================================
// 3. หน้ารายละเอียดบทความฉบับเต็มและระบบขยายรูปภาพ (ArticleView Component)
// ขอบเขต: 1.3.2.2, 1.3.3.2
// กระบวนการ: 6.1 (แสดงรายละเอียดบทความ / ตารางที่ 3.25 / รูปที่ 3.25)
// ==============================================================================
function ArticleView() {
  const { id } = useParams()
  const [a, setA] = useState(null)
  const [e, setE] = useState('')
  const [zoom, setZoom] = useState(false) // State สำหรับเปิดดูรูปภาพขนาดใหญ่แบบเต็มจอ (Lightbox)

  useEffect(() => { 
    api('/articles/' + id).then(setA).catch(x => setE(x.message)) 
  }, [id])

  return (
    <div className="page" style={{ maxWidth: 960 }}>
      <div style={{ marginBottom: 14 }}>
        <Link to="/articles" style={{ textDecoration: 'none', color: '#2563eb', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          ← กลับไปหน้ารวมบทความ
        </Link>
      </div>
      <Msg e={e} />

      {a && (
        <div className="card" style={{ padding: '24px 28px' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
            <span className="badge normal">{a.category || 'บทความความรู้'}</span>
            <span className="muted">วันที่เผยแพร่: {a.createdate}</span>
          </div>
          <h1 style={{ margin: '4px 0 18px', fontSize: 26, lineHeight: 1.4, color: '#1e293b' }}>{a.title}</h1>

          {/* ส่วนแสดงภาพประกอบบทความ พร้อมระบบคลิกขยายใหญ่และเปิดในแท็บใหม่ */}
          {a.imagepath && (
            <div style={{ textAlign: 'center', marginBottom: 24, background: '#f8fafc', padding: 16, borderRadius: 12, border: '1px solid #e2e8f0' }}>
              <img
                src={a.imagepath}
                alt={a.title}
                style={{
                  maxWidth: '100%',
                  maxHeight: '850px',
                  height: 'auto',
                  objectFit: 'contain',
                  borderRadius: 10,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                  display: 'block',
                  margin: '0 auto',
                  cursor: 'zoom-in',
                  background: '#fff'
                }}
                onClick={() => setZoom(true)}
                title="คลิกเพื่อขยายภาพขนาดใหญ่เต็มจอ"
              />
              <div style={{ marginTop: 12, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button className="btn sec2 sm" onClick={() => setZoom(true)}>
                  🔍 คลิกดูภาพขยายเต็มจอ (Full Size)
                </button>
                <a href={a.imagepath} target="_blank" rel="noopener noreferrer">
                  <button className="btn sec2 sm">↗ เปิดภาพต้นฉบับในแท็บใหม่</button>
                </a>
              </div>
            </div>
          )}

          {/* เนื้อหาบทความความรู้ */}
          <div style={{ fontSize: 17, lineHeight: 1.9, whiteSpace: 'pre-wrap', color: '#334155' }}>
            {a.content}
          </div>
        </div>
      )}

      {/* หน้าต่างขยายภาพขนาดใหญ่เต็มจอ (Modal Lightbox) */}
      {zoom && a?.imagepath && (
        <div
          onClick={() => setZoom(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.88)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            cursor: 'zoom-out'
          }}
        >
          <div style={{ position: 'absolute', top: 20, right: 24, zIndex: 10000 }}>
            <button
              onClick={() => setZoom(false)}
              className="btn red"
              style={{ fontSize: 16, padding: '8px 16px', cursor: 'pointer' }}
            >
              ✕ ปิดหน้าต่างขยาย
            </button>
          </div>
          <img
            src={a.imagepath}
            alt={a.title}
            style={{
              maxWidth: '94vw',
              maxHeight: '90vh',
              objectFit: 'contain',
              borderRadius: 8,
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              background: '#fff'
            }}
            onClick={e => e.stopPropagation()}
          />
          <div style={{ color: '#fff', marginTop: 12, fontSize: 14 }}>
            คลิกที่ว่างด้านนอกหรือกดปุ่ม [✕ ปิดหน้าต่างขยาย] เพื่อกลับ
          </div>
        </div>
      )}
    </div>
  )
}

// ==============================================================================
// 4. หน้าคู่มือการใช้งานระบบ (Guide Component)
// ขอบเขต: 1.3.3.3 (คู่มือการใช้งานระบบฉบับสมบูรณ์)
// กระบวนการ: 6.2 (แสดงคู่มือการใช้งานระบบ / ตารางที่ 3.26 / รูปที่ 3.26)
// ==============================================================================
function Guide() {
  // ขั้นตอนแนะนำการใช้งานเบื้องต้น
  const steps = [
    'สมัครสมาชิกและเข้าสู่ระบบ (หรือผู้เยี่ยมชมสามารถเข้าอ่านบทความความรู้ได้โดยไม่ต้องล็อกอิน)',
    'เลือกเมนู "ประเมินความเสี่ยง" แล้วกรอกข้อมูลสุขภาพ 11 รายการ (ส่วนสูง/น้ำหนักระบบคำนวณ BMI ให้อัตโนมัติ)',
    'กด "ประเมินความเสี่ยงโรคเบาหวาน" เพื่อดูผล ค่าความน่าจะเป็น (Probability Score: 0.00–1.00) และคำแนะนำสุขภาพ',
    'ดูผลย้อนหลัง ค้นหาประวัติอย่างละเอียด และดูข้อมูล 11 ตัวแปรที่เคยกรอกได้ที่เมนู "ประวัติการประเมิน"',
    'อ่านความรู้เพิ่มเติมได้ที่เมนู "บทความความรู้"',
    'ผู้ดูแลระบบ (Admin) สามารถจัดการสมาชิก, บทความ, อัปโหลดชุดข้อมูล และฝึก/ทดสอบโมเดลได้ที่เมนูผู้ดูแลระบบ',
    'หมายเหตุ: ผลการประเมินเบื้องต้นด้วยแบบจำลองทางสถิติ ไม่ใช่การวินิจฉัยทางการแพทย์'
  ]

  // รายการสารบัญเอกสารคู่มือ PDF 18 หน้า ครบทั้ง 16 บท
  const topics = [
    '1. บทนำและภาพรวมของระบบ', '2. การเริ่มต้นใช้งานและส่วนประกอบของหน้าจอ',
    '3. สำหรับผู้เยี่ยมชม: หน้าหลัก บทความ และคู่มือ', '4. การสมัครสมาชิกและการตั้งค่า',
    '5. การเข้าสู่ระบบ ออกจากระบบ และลืมรหัสผ่าน', '6. การประเมินความเสี่ยงโรคเบาหวาน (11 ตัวแปร)',
    '7. การอ่านและทำความเข้าใจผลการประเมิน', '8. ประวัติการประเมินและค้นหาข้อมูล',
    '9. สำหรับผู้ดูแลระบบ: Dashboard', '10. จัดการข้อมูลผู้ใช้งาน (เพิ่ม/แก้ไข/ลบ)',
    '11. จัดการข้อมูลความรู้โรคเบาหวาน', '12. Upload Dataset (BRFSS 2015)',
    '13. Train Model (Logistic Regression)', '14. Test Model และการเปิดใช้งานโมเดล',
    '15. ข้อความแจ้งเตือนและการแก้ไขปัญหาเบื้องต้น', '16. ภาคผนวก: ความหมายของตัวแปรและตัวชี้วัด'
  ]

  return (
    <div className="page">
      <div className="card" style={{ marginBottom: 20 }}>
        <h3>คู่มือแนะนำการใช้งานเบื้องต้น</h3>
        <ol style={{ lineHeight: 2 }}>
          {steps.map(s => <li key={s}>{s}</li>)}
        </ol>
      </div>

      <div className="card">
        <div className="bar">
          <div>
            <h3 style={{ margin: '0 0 4px' }}>📖 เอกสารคู่มือการใช้งานฉบับสมบูรณ์ (PDF 18 หน้า)</h3>
            <span className="muted">เอกสารคู่มือการใช้งานเว็บแอปทำนายความเสี่ยงโรคเบาหวาน ด้วยการถดถอยโลจิสติก (Logistic Regression) ฉบับเต็ม</span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a href="/manual.pdf" target="_blank" rel="noopener noreferrer">
              <button className="btn">↗ เปิดอ่านในแท็บใหม่</button>
            </a>
            <a href="/manual.pdf" download="คู่มือการใช้งาน_เว็บแอปทำนายความเสี่ยงโรคเบาหวาน.pdf">
              <button className="btn sec2">⬇ ดาวน์โหลด PDF</button>
            </a>
          </div>
        </div>

        {/* กล่องสารบัญพับได้ (Accordion) */}
        <div style={{ marginTop: 12, marginBottom: 16 }}>
          <details style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: 8, border: '1px solid #e2e8f0', cursor: 'pointer' }}>
            <summary style={{ fontWeight: 600, color: '#1e293b' }}>
              📑 สารบัญเนื้อหาในเล่มคู่มือ (คลิกเพื่อดูหัวข้อทั้ง 16 บท)
            </summary>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 6, marginTop: 10, fontSize: 14 }}>
              {topics.map(t => (
                <div key={t} style={{ color: '#475569', padding: '3px 0' }}>• {t}</div>
              ))}
            </div>
          </details>
        </div>

        {/* กรอบแสดงไฟล์เอกสารคู่มือ PDF ผ่าน iframe */}
        <div style={{ border: '1px solid #cfd8e3', borderRadius: 8, overflow: 'hidden', background: '#525659' }}>
          <iframe
            src="/manual.pdf"
            title="คู่มือการใช้งานฉบับสมบูรณ์"
            style={{ width: '100%', height: '800px', border: 'none', display: 'block' }}
          />
        </div>
      </div>
    </div>
  )
}

// ==============================================================================
// 5. หน้าระบบเข้าสู่ระบบ / สมัครสมาชิก / ลืมรหัสผ่าน (Login Component)
// ขอบเขต: 1.3.1.1 (เข้าสู่ระบบ Admin), 1.3.2.1 (สมาชิกสมัคร/ล็อกอิน), 1.3.3.1 (ผู้เยี่ยมชมสมัคร)
// กระบวนการ: 1.0 (สมัครสมาชิก / ตารางที่ 3.6), 2.1 (เข้าสู่ระบบ / ตารางที่ 3.8), 2.2 (ลืมรหัสผ่าน / ตารางที่ 3.9)
// ==============================================================================
const GENDERS = ['ชาย', 'หญิง', 'อื่นๆ']
const HISTORY = ['ไม่เคยเป็น', 'เคยเป็นภาวะก่อนเบาหวาน', 'เคยเป็นเบาหวาน']

function Login({ setUser }) {
  const [tab, setTab] = useState('login') // แถบ 'login' หรือ 'reg'
  const [f, setF] = useState({})
  const [e, setE] = useState('')
  const [ok, setOk] = useState('')
  const [fg, setFg] = useState(false)     // สลับฟอร์มลืมรหัสผ่าน
  const [busy, setBusy] = useState(false)
  const nav = useNavigate()

  const set = k => ev => setF({ ...f, [k]: ev.target.value })

  // ดำเนินการส่งข้อมูลฟอร์ม
  const go = async () => {
    setE(''); setOk(''); setBusy(true)
    try {
      // กรณีกดส่งลิงก์ลืมรหัสผ่าน (Process 2.2 / ตารางที่ 3.9)
      if (fg) {
        const r = await api('/forgot', 'POST', { email: f.email })
        if (r.dev_link) {
          setOk(
            <div>
              <div>{r.message}</div>
              <div style={{ marginTop: 8 }}>
                <a href={r.dev_link} style={{ color: '#15803d', fontWeight: 'bold', textDecoration: 'underline' }}>
                  👉 คลิกที่นี่เพื่อไปหน้าตั้งรหัสผ่านใหม่ทันที
                </a>
              </div>
            </div>
          )
        } else {
          setOk(r.message)
        }
      }
      // กรณีเข้าสู่ระบบ (Process 2.1 / ตารางที่ 3.8)
      else if (tab === 'login') {
        const r = await api('/login', 'POST', f)
        setUser(r.user)
        nav(r.user.role === 'admin' ? '/admin' : '/')
      } 
      // กรณีสมัครสมาชิก (Process 1.0 / ตารางที่ 3.6)
      // *ระบบได้รับการปรับปรุงให้เข้าใช้งานได้ทันทีหลังสมัครเสร็จ ไม่ต้องกรอกล็อกอินซ้ำ*
      else {
        const r = await api('/register', 'POST', f)
        if (r.user) {
          setUser(r.user)
          nav(r.user.role === 'admin' ? '/admin' : '/predict')
        } else {
          setOk(r.message)
          setTab('login')
        }
      }
    } catch (x) { setE(x.message) }
    setBusy(false)
  }

  const T = (k, label, type = 'text') => (
    <div key={k}>
      <label>{label}</label>
      <input type={type} value={f[k] || ''} onChange={set(k)} />
    </div>
  )

  const S = (k, label, opts) => (
    <div key={k}>
      <label>{label}</label>
      <select value={f[k] || ''} onChange={set(k)}>
        <option value="">-- เลือก --</option>
        {opts.map(o => <option key={o}>{o}</option>)}
      </select>
    </div>
  )

  return (
    <div className="page" style={{ maxWidth: 560 }}>
      <div className="card">
        {/* แถบสลับ เข้าสู่ระบบ / สมัครสมาชิก */}
        {!fg && (
          <div className="tabs">
            <button className={tab === 'login' ? 'on' : ''} onClick={() => { setTab('login'); setE('') }}>
              เข้าสู่ระบบ
            </button>
            <button className={tab === 'reg' ? 'on' : ''} onClick={() => { setTab('reg'); setE('') }}>
              สมัครสมาชิก
            </button>
          </div>
        )}
        <Msg e={e} ok={ok} />

        {/* ฟอร์มลืมรหัสผ่าน (Process 2.2) */}
        {fg ? (
          <>
            <h3>ลืมรหัสผ่าน</h3>
            <p className="muted">กรอกอีเมลที่ใช้สมัคร ระบบจะส่งลิงก์ตั้งรหัสผ่านใหม่ให้ (ลิงก์ใช้ได้ 30 นาที)</p>
            {T('email', 'อีเมล (Email)', 'email')}
          </>
        ) : tab === 'login' ? (
          /* ฟอร์มเข้าสู่ระบบ (Process 2.1) */
          <>
            {T('username', 'ชื่อผู้ใช้งาน (Username)')}
            <label>รหัสผ่าน (Password)</label>
            <input type="password" value={f.password || ''} onChange={set('password')} onKeyDown={x => x.key === 'Enter' && go()} />
          </>
        ) : (
          /* ฟอร์มสมัครสมาชิก (Process 1.0) */
          <>
            {T('fullname', 'ชื่อ - นามสกุลจริง (Full Name)')}
            {T('username', 'ชื่อผู้ใช้งาน (Username)')}
            {T('email', 'อีเมล (Email)', 'email')}
            {T('birthdate', 'วันเกิด (Birthdate)', 'date')}
            <div className="row">
              {S('gender', 'เพศ (Gender)', GENDERS)}
              {S('diabetes_history', 'ประวัติโรคเบาหวาน', HISTORY)}
            </div>
            {T('password', 'รหัสผ่าน (Password)', 'password')}
            {T('confirm', 'ยืนยันรหัสผ่าน (Confirm Password)', 'password')}
          </>
        )}

        <div style={{ textAlign: 'center', marginTop: 18 }}>
          <button className="btn" disabled={busy} onClick={go}>
            {busy ? 'กำลังดำเนินการ...' : fg ? 'ส่งอีเมลรีเซ็ตรหัสผ่าน' : tab === 'login' ? 'เข้าสู่ระบบ' : 'ยืนยันการสมัครสมาชิก'}
          </button>
        </div>

        {tab === 'login' && (
          <p style={{ textAlign: 'center' }}>
            <a href="#" onClick={x => { x.preventDefault(); setFg(!fg); setE(''); setOk('') }}>
              {fg ? 'กลับไปเข้าสู่ระบบ' : 'ลืมรหัสผ่าน?'}
            </a>
          </p>
        )}
      </div>
    </div>
  )
}

// ==============================================================================
// 6. หน้าตั้งรหัสผ่านใหม่จากการรีเซ็ต (Reset Component)
// ขอบเขต: 1.3.2.1
// กระบวนการ: 2.2 (บันทึกรหัสผ่านใหม่ / ตารางที่ 3.9 / รูปที่ 3.17)
// ==============================================================================
function Reset() {
  const [sp] = useSearchParams()
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [e, setE] = useState('')
  const [ok, setOk] = useState('')

  const go = async () => {
    setE('')
    if (pw !== pw2) return setE('รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน')
    try {
      const r = await api('/reset', 'POST', {
        email: sp.get('email'),
        token: sp.get('token'),
        password: pw
      })
      setOk(r.message)
    } catch (x) { setE(x.message) }
  }

  return (
    <div className="page" style={{ maxWidth: 480 }}>
      <div className="card">
        <h3>ตั้งรหัสผ่านใหม่</h3>
        <Msg e={e} ok={ok} />
        {ok ? (
          <Link to="/login">
            <button className="btn">ไปหน้าเข้าสู่ระบบ</button>
          </Link>
        ) : (
          <>
            <label>รหัสผ่านใหม่</label>
            <input type="password" value={pw} onChange={x => setPw(x.target.value)} />
            <label>ยืนยันรหัสผ่านใหม่</label>
            <input type="password" value={pw2} onChange={x => setPw2(x.target.value)} />
            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <button className="btn" onClick={go}>บันทึกรหัสผ่านใหม่</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ==============================================================================
// 7. หน้าโปรไฟล์ส่วนตัวและแก้ไขข้อมูลผู้ใช้งาน (Profile Component)
// ขอบเขต: 1.3.1.2, 1.3.2.1
// ==============================================================================
function Profile({ user, setUser }) {
  const [f, setF] = useState({ ...user })
  const [e, setE] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { 
    if (user) setF({ ...user, password: '', confirm: '' }) 
  }, [user])

  const set = k => ev => setF({ ...f, [k]: ev.target.value })

  const save = async () => {
    setE(''); setOk(''); setBusy(true)
    try {
      const r = await api('/me', 'PUT', f)
      setOk(r.message || 'บันทึกข้อมูลส่วนตัวสำเร็จ')
      if (r.user) setUser(r.user)
    } catch (x) { setE(x.message) }
    setBusy(false)
  }

  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <div className="card">
        <div className="bar">
          <h3>ข้อมูลส่วนตัวและแก้ไขข้อมูลผู้ใช้งาน</h3>
          <span className={'badge ' + (user.role === 'admin' ? 'risk' : 'normal')}>
            {user.role === 'admin' ? 'ผู้ดูแลระบบ (Admin)' : 'สมาชิก (Member)'}
          </span>
        </div>
        <Msg e={e} ok={ok} />
        <div className="row">
          <div>
            <label>ชื่อผู้ใช้งาน (Username)</label>
            <input disabled value={user.username || ''} style={{ background: '#f3f4f6' }} />
          </div>
          <div>
            <label>สมัครสมาชิกเมื่อ</label>
            <input disabled value={user.createdate || ''} style={{ background: '#f3f4f6' }} />
          </div>
        </div>
        <label>ชื่อ - นามสกุลจริง (Full Name)</label>
        <input value={f.fullname || ''} onChange={set('fullname')} />
        <label>อีเมล (Email)</label>
        <input type="email" value={f.email || ''} onChange={set('email')} />
        <div className="row">
          <div>
            <label>วันเกิด (Birthdate)</label>
            <input type="date" value={f.birthdate || ''} onChange={set('birthdate')} />
          </div>
          <div>
            <label>เพศ (Gender)</label>
            <select value={f.gender || ''} onChange={set('gender')}>
              <option value="">-- เลือก --</option>
              {GENDERS.map(o => <option key={o}>{o}</option>)}
            </select>
          </div>
        </div>
        <label>ประวัติโรคเบาหวาน</label>
        <select value={f.diabetes_history || ''} onChange={set('diabetes_history')}>
          <option value="">-- เลือก --</option>
          {HISTORY.map(o => <option key={o}>{o}</option>)}
        </select>
        <h4 style={{ marginTop: 20 }}>เปลี่ยนรหัสผ่าน (เว้นว่างไว้หากไม่ต้องการเปลี่ยน)</h4>
        <div className="row">
          <div>
            <label>รหัสผ่านใหม่</label>
            <input type="password" placeholder="อย่างน้อย 6 ตัวอักษร" value={f.password || ''} onChange={set('password')} />
          </div>
          <div>
            <label>ยืนยันรหัสผ่านใหม่</label>
            <input type="password" value={f.confirm || ''} onChange={set('confirm')} />
          </div>
        </div>
        <div style={{ textAlign: 'center', marginTop: 22 }}>
          <button className="btn" disabled={busy} onClick={save}>
            {busy ? 'กำลังบันทึก...' : 'บันทึกข้อมูลส่วนตัว'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ==============================================================================
// 8. คอมโพเนนต์หลักของแอปพลิเคชัน (App Main Layout & Router)
// ทำหน้าที่จัดโครงสร้าง Layout (แถบเมนูด้านข้าง Sidebar, ส่วนเนื้อหาหลัก Main Content)
// และกำหนด Route การนำทางตามสิทธิ์ของผู้ใช้งาน (Role-based Routing)
// ==============================================================================
export default function App() {
  const [user, setUser] = useState(undefined)
  const nav = useNavigate()

  // ตรวจสอบสถานะการเข้าสู่ระบบปัจจุบันเมื่อโหลดหน้าเว็บครั้งแรก
  useEffect(() => { 
    api('/me').then(r => setUser(r.user)).catch(() => setUser(null)) 
  }, [])

  if (user === undefined) return <div className="page">กำลังโหลดระบบ...</div>

  const admin = user?.role === 'admin'

  // ออกจากระบบ (Process 2.1)
  const out = async () => { 
    await api('/logout', 'POST')
    setUser(null)
    nav('/') 
  }

  const L = ({ to, children }) => (
    <NavLink to={to} end className={({ isActive }) => (isActive ? 'active' : '')}>
      {children}
    </NavLink>
  )

  // ตัวกรองความปลอดภัยของเส้นทาง (Route Guard)
  const guard = (el, ok = !!user) => (ok ? el : <Navigate to="/login" />)

  return (
    <div className="layout">
      {/* แถบเมนูด้านข้าง (Sidebar Navigation) พร้อมตราสัญลักษณ์กระทรวงสาธารณสุข */}
      <nav className="side">
        <div className="logo">
          <img src={logoImg} alt="กระทรวงสาธารณสุข" />
        </div>
        
        {/* เมนูทั่วไป (สำหรับผู้เยี่ยมชม สมาชิก และแอดมิน) */}
        <div className="sec">เมนูทั่วไป</div>
        <L to="/">หน้าหลัก</L>
        <L to="/articles">บทความความรู้</L>
        <L to="/guide">คู่มือการใช้งาน</L>
        
        {/* เมนูการประเมินความเสี่ยง (สำหรับสมาชิกที่เข้าสู่ระบบแล้ว) */}
        {user && (
          <>
            <div className="sec">การประเมินความเสี่ยง</div>
            <L to="/predict">ประเมินความเสี่ยง</L>
            <L to="/history">ประวัติการประเมิน</L>
          </>
        )}

        {/* เมนูสำหรับผู้ดูแลระบบ (สำหรับ Admin เท่านั้น) */}
        {admin && (
          <>
            <div className="sec">ผู้ดูแลระบบ</div>
            <L to="/admin">Dashboard</L>
            <L to="/admin/users">จัดการผู้ใช้งาน</L>
            <L to="/admin/articles">จัดการบทความ</L>
            <L to="/admin/datasets">Upload Dataset</L>
            <L to="/admin/train">Train Model</L>
            <L to="/admin/models">Test Model</L>
          </>
        )}

        {/* เมนูจัดการบัญชีผู้ใช้งาน */}
        <div className="sec">บัญชี</div>
        {user ? (
          <>
            <L to="/profile">👤 {user.fullname}</L>
            <a href="#" onClick={e => { e.preventDefault(); out() }}>ออกจากระบบ</a>
          </>
        ) : (
          <L to="/login">เข้าสู่ระบบ / สมัครสมาชิก</L>
        )}
      </nav>

      {/* ส่วนเนื้อหาหลัก (Main Content Area) */}
      <div className="main">
        <div className="top">เว็บแอปทำนายความเสี่ยงโรคเบาหวาน</div>
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/articles/:id" element={<ArticleView />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login setUser={setUser} />} />
          <Route path="/reset" element={<Reset />} />
          <Route path="/profile" element={guard(<Profile user={user} setUser={setUser} />)} />
          <Route path="/predict" element={guard(<Predict />)} />
          <Route path="/history" element={guard(<History />)} />
          
          {/* เส้นทางเฉพาะผู้ดูแลระบบ (Admin Only Routes) */}
          <Route path="/admin" element={guard(<Dashboard />, admin)} />
          <Route path="/admin/users" element={guard(<Users me={user} />, admin)} />
          <Route path="/admin/articles" element={guard(<ArticleAdmin />, admin)} />
          <Route path="/admin/datasets" element={guard(<Datasets />, admin)} />
          <Route path="/admin/train" element={guard(<TrainModel />, admin)} />
          <Route path="/admin/models" element={guard(<TestModel />, admin)} />
          
          {/* นำทางกลับหน้าแรกหากไม่พบเส้นทาง */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </div>
  )
}
