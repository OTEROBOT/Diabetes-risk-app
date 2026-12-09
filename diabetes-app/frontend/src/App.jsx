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
//     - 1.3.3.3: ดูข้อมูลภาพรวมของระบบและคู่มือการใช้งานระบบ (สำหรับผู้เยี่ยมชมและสมาชิก PDF 13 หน้า)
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
import { useConfirm } from './ConfirmModal.jsx'                                       // หน้าต่างยืนยันที่ตกแต่งเข้ากับธีมเว็บ
import Predict, { History } from './Predict.jsx'                                  // คอมโพเนนต์ประเมินความเสี่ยงและประวัติ
import { Dashboard, Users, ArticleAdmin, Datasets, TrainModel, TestModel } from './Admin.jsx' // คอมโพเนนต์ระบบผู้ดูแลระบบ
import logoImg from './logo.png'                                                  // โลโก้ประจำเว็บแอปทำนายความเสี่ยงโรคเบาหวาน

// หมวดหมู่มาตรฐานของบทความความรู้เกี่ยวกับโรคเบาหวาน (ใช้ร่วมกันใน Drop-down หน้าบทความและหน้าแอดมิน)
export const ARTICLE_CATEGORIES = [
  'ความรู้ทั่วไป',
  'อาการ',
  'ปัจจัยเสี่ยง',
  'การดูแลสุขภาพ',
  'อาหารและโภชนาการ',
  'การป้องกันและรักษา'
]

// คอมโพเนนต์แสดงข้อความแจ้งเตือนผลลัพธ์ (ความสำเร็จ / ข้อผิดพลาด) พร้อมไอคอนตกแต่ง
export const Msg = ({ e, ok }) => (
  e ? (
    <div className="err" role="alert">
      <span style={{ fontSize: 18, lineHeight: 1.2 }}>⚠️</span>
      <div style={{ flex: 1 }}>{e}</div>
    </div>
  ) : ok ? (
    <div className="ok" role="status">
      <span style={{ fontSize: 18, lineHeight: 1.2 }}>✅</span>
      <div style={{ flex: 1 }}>{ok}</div>
    </div>
  ) : null
)

// ==============================================================================
// 1. หน้าหลักของระบบ (Home Component)
// ขอบเขต: 1.3.3.3 (แสดงภาพรวมระบบ การ์ดข้อมูลโมเดลสไตล์ Modern Dashboard 8 การ์ดสมดุล 2x4)
// ==============================================================================
function Home({ user }) {
  // ข้อมูลการ์ด 8 ใบ จัดเรียงเป็น 2 แถว แถวละ 4 การ์ด พร้อมไอคอน SVG และโทนสีเข้ากับโลโก้เว็บ
  const cards = [
    {
      tone: 'coral',
      label: 'ตัวแปรสุขภาพที่ใช้ประเมิน',
      value: '11 ตัวแปร',
      desc: 'ครอบคลุมปัจจัยเสี่ยงสำคัญ เช่น BMI ความดัน อายุ และประวัติสุขภาพ',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      )
    },
    {
      tone: 'navy',
      label: 'อัลกอริทึมวิเคราะห์ผล',
      value: 'Logistic Regression',
      desc: 'แบบจำลองการถดถอยโลจิสติกสำหรับคำนวณความน่าจะเป็นโรคเบาหวาน',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 20c5 0 6-16 11-16h7" />
          <circle cx="12" cy="12" r="2" />
          <path d="M3 20h18" />
        </svg>
      )
    },
    {
      tone: 'teal',
      label: 'ชุดข้อมูลฝึกแบบจำลอง',
      value: '70,692 รายการ',
      desc: 'ข้อมูลสำรวจสุขภาพ BRFSS 2015 จากศูนย์ควบคุมโรคสหรัฐฯ (CDC)',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
          <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
        </svg>
      )
    },
    {
      tone: 'coral',
      label: 'เกณฑ์ตัดสินความเสี่ยง',
      value: 'P ≥ 0.50',
      desc: 'ค่าความน่าจะเป็นตั้งแต่ 0.50 ขึ้นไป ระบบจัดให้อยู่ในกลุ่มมีความเสี่ยง',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20v-6" />
          <path d="M6 20V10" />
          <path d="M18 20V4" />
        </svg>
      )
    },
    {
      tone: 'teal',
      label: 'ระดับผลการประเมิน',
      value: '2 ระดับ',
      desc: 'จำแนกผลเป็น "ปกติ" หรือ "มีความเสี่ยง" พร้อมคำแนะนำการดูแลสุขภาพ',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      )
    },
    {
      tone: 'navy',
      label: 'ความแม่นยำของแบบจำลอง',
      value: '74.45%',
      desc: 'ค่า Accuracy บนชุดข้อมูลทดสอบอิสระ พร้อมค่า ROC-AUC 81.90%',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="12" r="6" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      )
    },
    {
      tone: 'teal',
      label: 'การตรวจสอบแบบจำลอง',
      value: '5-Fold CV',
      desc: 'ประเมินความเสถียรของแบบจำลองด้วย Cross-Validation 5 รอบ',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
          <path d="M16 16h5v5" />
        </svg>
      )
    },
    {
      tone: 'navy',
      label: 'การแบ่งข้อมูลฝึกและทดสอบ',
      value: '80% / 20%',
      desc: 'แบ่งข้อมูลสำหรับสอนแบบจำลอง 80% และทดสอบประสิทธิภาพจริง 20%',
      icon: (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
          <path d="M22 12A10 10 0 0 0 12 2v10z" />
        </svg>
      )
    }
  ]

  return (
    <div className="page">
      {/* แถบต้อนรับภาพรวมของระบบ */}
      <div className="home-hero">
        <div>
          <h2>ภาพรวมระบบคัดกรองความเสี่ยงโรคเบาหวานเบื้องต้น</h2>
          <p>วิเคราะห์ข้อมูลสุขภาพ 11 ปัจจัยด้วยแบบจำลองการถดถอยโลจิสติก เพื่อประเมินความเสี่ยงและรับคำแนะนำดูแลสุขภาพเฉพาะบุคคล</p>
        </div>
        <span className="home-pill">
          🩺 การประเมินผลรวดเร็ว • ใช้งานฟรี
        </span>
      </div>

      {/* กริดการ์ดแสดงข้อมูลระบบ 8 การ์ด สมดุล 2 แถว แถวละ 4 การ์ด */}
      <div className="home-grid">
        {cards.map((c) => (
          <div className={`stat-card tone-${c.tone}`} key={c.label}>
            <div className="stat-head">
              <div className="stat-icon">{c.icon}</div>
              <div className="stat-label">{c.label}</div>
            </div>
            <div className="stat-value">{c.value}</div>
            <p className="stat-desc">{c.desc}</p>
          </div>
        ))}
      </div>

      {/* ปุ่มเข้าสู่หน้าแบบฟอร์มประเมินความเสี่ยง / เข้าสู่ระบบ */}
      <div className="home-cta-wrap">
        {user ? (
          <Link to="/predict" style={{ textDecoration: 'none' }}>
            <button className="btn home-cta">
              <span>เริ่มทำแบบฟอร์มประเมินความเสี่ยงโรคเบาหวาน</span>
              <span>→</span>
            </button>
          </Link>
        ) : (
          <Link to="/login" style={{ textDecoration: 'none' }}>
            <button className="btn home-cta">
              <span>เข้าสู่ระบบ / สมัครสมาชิก เพื่อเริ่มประเมินความเสี่ยง</span>
              <span>→</span>
            </button>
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
  const [cat, setCat] = useState('')      // ตัวกรองหมวดหมู่แบบ Drop-down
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

  // รวบรวมรายชื่อหมวดหมู่ทั้งหมดสำหรับแสดงใน Drop-down
  const categories = Array.from(
    new Set([...ARTICLE_CATEGORIES, ...list.map(a => a.category).filter(Boolean)])
  )

  // กรองรายการบทความตามหมวดหมู่ที่เลือกจาก Drop-down
  const shown = cat ? list.filter(a => (a.category || '') === cat) : list

  return (
    <div className="page" style={{ maxWidth: 1200 }}>
      <div className="bar" style={{ marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: '0 0 4px', fontSize: 24, color: '#1e293b' }}>บทความความรู้เกี่ยวกับโรคเบาหวาน</h2>
          <span className="muted">รวมความรู้ สาระสุขภาพ ปัจจัยเสี่ยง และแนวทางป้องกันโรคเบาหวาน</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Drop-down เลือกกรองตามหมวดหมู่บทความ */}
          <select
            aria-label="เลือกหมวดหมู่บทความ"
            style={{ width: 'auto', minWidth: 185 }}
            value={cat}
            onChange={e => setCat(e.target.value)}
          >
            <option value="">หมวดหมู่: ทั้งหมด</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <input 
            style={{ width: 260, maxWidth: '100%' }} 
            placeholder="🔍 ค้นหาตามหัวข้อ / หมวดหมู่..." 
            value={s} 
            onChange={e => setS(e.target.value)} 
          />
        </div>
      </div>

      {loaded && !shown.length && (
        <Msg e="ไม่พบข้อมูลบทความที่ตรงกับการค้นหาหรือหมวดหมู่ที่เลือก" />
      )}

      {/* ตารางการ์ดบทความความรู้ */}
      <div className="art-grid">
        {shown.map(a => (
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
// ขอบเขต: 1.3.3.3 (คู่มือการใช้งานระบบสำหรับผู้เยี่ยมชมและสมาชิกเท่านั้น - ตัดส่วนผู้ดูแลระบบออก)
// กระบวนการ: 6.2 (แสดงคู่มือการใช้งานระบบ / ตารางที่ 3.26 / รูปที่ 3.26)
// ==============================================================================
function Guide() {
  // ขั้นตอนแนะนำการใช้งานเบื้องต้น (สำหรับผู้เยี่ยมชมและสมาชิกเท่านั้น)
  const steps = [
    'สมัครสมาชิกและเข้าสู่ระบบ (หรือผู้เยี่ยมชมสามารถเข้าอ่านบทความความรู้และคู่มือการใช้งานได้โดยไม่ต้องล็อกอิน)',
    'เลือกเมนู "ประเมินความเสี่ยง" แล้วกรอกข้อมูลสุขภาพ 11 รายการ (ส่วนสูง/น้ำหนักระบบคำนวณ BMI ให้อัตโนมัติ)',
    'กด "ประเมินความเสี่ยงโรคเบาหวาน" เพื่อดูผล ค่าความน่าจะเป็น (Probability Score: 0.00–1.00) และคำแนะนำสุขภาพ',
    'ดูผลย้อนหลัง ค้นหาประวัติอย่างละเอียด และดูข้อมูล 11 ตัวแปรที่เคยกรอกได้ที่เมนู "ประวัติการประเมิน"',
    'อ่านความรู้เพิ่มเติมได้ที่เมนู "บทความความรู้"',
    'หมายเหตุ: ผลการประเมินเบื้องต้นด้วยแบบจำลองทางสถิติ ไม่ใช่การวินิจฉัยทางการแพทย์'
  ]

  // รายการสารบัญเอกสารคู่มือ PDF 13 หน้า (สำหรับผู้เยี่ยมชมและสมาชิก ครบทั้ง 10 บท)
  const topics = [
    '1. บทนำและภาพรวมของระบบ',
    '2. การเริ่มต้นใช้งานและส่วนประกอบของหน้าจอ',
    '3. สำหรับผู้เยี่ยมชม: หน้าหลัก บทความความรู้และคู่มือ',
    '4. การสมัครสมาชิก',
    '5. การเข้าสู่ระบบ ออกจากระบบ และลืมรหัสผ่าน',
    '6. การประเมินความเสี่ยงโรคเบาหวาน',
    '7. การอ่านและทำความเข้าใจผลการประเมิน',
    '8. ประวัติการประเมิน',
    '9. ข้อความแจ้งเตือนและการแก้ไขปัญหาเบื้องต้น',
    '10. ภาคผนวก: ความหมายของตัวแปรและคำศัพท์'
  ]

  return (
    <div className="page">
      <div className="card" style={{ marginBottom: 20 }}>
        <h3>คู่มือแนะนำการใช้งานเบื้องต้น (สำหรับผู้เยี่ยมชมและสมาชิก)</h3>
        <ol style={{ lineHeight: 2 }}>
          {steps.map(s => <li key={s}>{s}</li>)}
        </ol>
      </div>

      <div className="card">
        <div className="bar">
          <div>
            <h3 style={{ margin: '0 0 4px' }}>📖 เอกสารคู่มือการใช้งานฉบับสมบูรณ์ (PDF 13 หน้า)</h3>
            <span className="muted">
              คู่มือการใช้งานเว็บแอปทำนายความเสี่ยงโรคเบาหวาน ด้วยการถดถอยโลจิสติก (Logistic Regression) สำหรับผู้เยี่ยมชมและสมาชิก
            </span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a href="/manual.pdf" target="_blank" rel="noopener noreferrer">
              <button className="btn">↗ เปิดอ่านในแท็บใหม่</button>
            </a>
            <a href="/manual.pdf" download="คู่มือการใช้งาน_เว็บแอปทำนายความเสี่ยงโรคเบาหวาน_สำหรับผู้เยี่ยมชมและสมาชิก.pdf">
              <button className="btn sec2">⬇ ดาวน์โหลด PDF</button>
            </a>
          </div>
        </div>

        {/* กล่องสารบัญพับได้ (Accordion) */}
        <div style={{ marginTop: 12, marginBottom: 16 }}>
          <details style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: 8, border: '1px solid #e2e8f0', cursor: 'pointer' }}>
            <summary style={{ fontWeight: 600, color: '#1e293b' }}>
              📑 สารบัญเนื้อหาในเล่มคู่มือ (คลิกเพื่อดูหัวข้อทั้ง 10 บท สำหรับผู้เยี่ยมชมและสมาชิก)
            </summary>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 6, marginTop: 10, fontSize: 14 }}>
              {topics.map(t => (
                <div key={t} style={{ color: '#475569', padding: '3px 0' }}>• {t}</div>
              ))}
            </div>
          </details>
        </div>

        {/* กรอบแสดงไฟล์เอกสารคู่มือ PDF ผ่าน iframe (ปรับขนาดอัตโนมัติตามหน้าจอ) */}
        <div style={{ border: '1px solid #cfd8e3', borderRadius: 8, overflow: 'hidden', background: '#525659' }}>
          <iframe
            className="pdf-frame"
            src="/manual.pdf"
            title="คู่มือการใช้งานสำหรับผู้เยี่ยมชมและสมาชิก"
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
  const confirmAction = useConfirm()
  const [f, setF] = useState({ ...user })
  const [e, setE] = useState('')
  const [ok, setOk] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => { 
    if (user) setF({ ...user, password: '', confirm: '' }) 
  }, [user])

  const set = k => ev => setF({ ...f, [k]: ev.target.value })

  const save = async () => {
    const yes = await confirmAction({
      title: 'ยืนยันการบันทึกข้อมูลส่วนตัว',
      message: 'ต้องการบันทึกการเปลี่ยนแปลงข้อมูลส่วนตัวของคุณใช่หรือไม่?',
      confirmText: 'บันทึกข้อมูล',
      variant: 'primary'
    })
    if (!yes) return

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
  const [menuOpen, setMenuOpen] = useState(false) // สถานะเปิด/ปิดแถบเมนูบนมือถือและ iPad
  const nav = useNavigate()
  const confirmAction = useConfirm()

  // ตรวจสอบสถานะการเข้าสู่ระบบปัจจุบันเมื่อโหลดหน้าเว็บครั้งแรก
  useEffect(() => { 
    api('/me').then(r => setUser(r.user)).catch(() => setUser(null)) 
  }, [])

  if (user === undefined) return <div className="page">กำลังโหลดระบบ...</div>

  const admin = user?.role === 'admin'

  // ออกจากระบบ (Process 2.1) พร้อมหน้าต่างยืนยันที่ตกแต่งเข้ากับธีมเว็บ
  const out = async () => { 
    setMenuOpen(false)
    const yes = await confirmAction({
      title: 'ยืนยันการออกจากระบบ',
      message: 'คุณต้องการออกจากระบบใช่หรือไม่?',
      confirmText: 'ออกจากระบบ',
      variant: 'warning'
    })
    if (!yes) return
    await api('/logout', 'POST')
    setUser(null)
    nav('/') 
  }

  const L = ({ to, children }) => (
    <NavLink to={to} end onClick={() => setMenuOpen(false)} className={({ isActive }) => (isActive ? 'active' : '')}>
      {children}
    </NavLink>
  )

  // ตัวกรองความปลอดภัยของเส้นทาง (Route Guard)
  const guard = (el, ok = !!user) => (ok ? el : <Navigate to="/login" />)

  return (
    <div className="layout">
      {/* ฉากหลังเบลอเมื่อเปิดแถบเมนู Drawer บนมือถือ/แท็บเล็ต */}
      {menuOpen && <div className="side-backdrop" onClick={() => setMenuOpen(false)} />}

      {/* แถบเมนูด้านข้าง (Sidebar / Responsive Drawer) พร้อมโลโก้ใหม่ของระบบ */}
      <nav className={'side' + (menuOpen ? ' open' : '')} aria-label="เมนูหลัก">
        <button type="button" className="side-close-btn" onClick={() => setMenuOpen(false)} aria-label="ปิดเมนู">✕</button>
        <div className="logo">
          <img src={logoImg} alt="เว็บแอปทำนายความเสี่ยงโรคเบาหวาน" />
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
        <div className="top">
          <button type="button" className="mobile-menu-btn" onClick={() => setMenuOpen(true)} aria-label="เปิดเมนู">
            ☰ เมนู
          </button>
          <span style={{ flex: 1 }}>เว็บแอปทำนายความเสี่ยงโรคเบาหวาน</span>
        </div>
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
