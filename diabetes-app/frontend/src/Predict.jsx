// ==============================================================================
// โครงงาน: เว็บแอปพลิเคชันทำนายความเสี่ยงโรคเบาหวานด้วยการถดถอยโลจิสติก
//          (Web Application for Diabetes Risk Prediction Using Logistic Regression)
// สาขาวิชาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์ มหาวิทยาลัยราชภัฏอุดรธานี
// ------------------------------------------------------------------------------
// ไฟล์: frontend/src/Predict.jsx (ระบบประเมินความเสี่ยงและประวัติการประเมิน)
// แผนที่ขอบเขตการศึกษา (Section 1.3 Scope of Study):
//   1.3.2 ความสามารถของสมาชิก (Member)
//     - 1.3.2.3: ป้อนข้อมูลสุขภาพ 11 ปัจจัย ได้แก่ GenHlth, HighBP, BMI, HighChol, Age, 
//                DiffWalk, PhysHlth, HeartDiseaseorAttack, Stroke, CholCheck, PhysActivity
//     - 1.3.2.4: ส่งข้อมูลสุขภาพเพื่อวิเคราะห์และประมวลผลความเสี่ยงโรคเบาหวาน
//     - 1.3.2.5: แสดงผลการประเมินความเสี่ยงและค่าความน่าจะเป็น (Probability Score: 0.00 – 1.00)
//     - 1.3.2.6: แสดงคำแนะนำในการดูแลสุขภาพตามผลการประเมิน
//     - 1.3.2.7: ดูประวัติการประเมินความเสี่ยงย้อนหลังได้ พร้อมตรวจสอบข้อมูล 11 ตัวแปร
//   1.3.4 ความสามารถของระบบ (System)
//     - 1.3.4.1: ทำนายและแสดงผลการประเมินความเสี่ยง 2 ระดับ: ปกติ (No Diabetes) / มีความเสี่ยง (Prediabetes / Diabetes)
//     - 1.3.4.2: ประมวลผลด้วยแบบจำลอง Logistic Regression ที่ผ่านการฝึกด้วยชุดข้อมูล BRFSS 2015
//     - 1.3.4.3: จัดเก็บผลการประเมินลงฐานข้อมูลเพื่อแสดงในสถิติและประวัติ
// ------------------------------------------------------------------------------
// แผนที่กระบวนการตามบทที่ 3 (Data Flow Diagrams & Flowcharts):
//   - Process 5.0: ระบบทำนายความเสี่ยงโรคเบาหวาน (ตารางที่ 3.23 / รูปที่ 3.23 และ 3.24)
//   - ภาพรวมการออกแบบหน้าจอ (UI Mockups): รูปที่ 3.32 - 3.34
// ==============================================================================

import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api, pct } from './api.js'  // ฟังก์ชันเรียก API และฟังก์ชันแปลงตัวเลขเป็นเปอร์เซ็นต์
import { Msg } from './App.jsx'      // คอมโพเนนต์แสดงข้อความสถานะความสำเร็จหรือข้อผิดพลาด
import { useConfirm } from './ConfirmModal.jsx' // หน้าต่างยืนยันที่ตกแต่งเข้ากับธีมเว็บ

// ------------------------------------------------------------------------------
// ค่าคงที่และตารางแปลงรหัสข้อมูลตามมาตรฐานชุดข้อมูล BRFSS 2015 (บทที่ 3 ตารางที่ 3.4)
// ------------------------------------------------------------------------------

// กลุ่มอายุ 13 ระดับตามรหัส Age (_AGEG5YR) ของชุดข้อมูล BRFSS 2015 (1 = 18-24 ปี ... 13 = 80 ปีขึ้นไป)
const AGES = [
  ['18-24 ปี', 1], ['25-29 ปี', 2], ['30-34 ปี', 3], ['35-39 ปี', 4], 
  ['40-44 ปี', 5], ['45-49 ปี', 6], ['50-54 ปี', 7], ['55-59 ปี', 8], 
  ['60-64 ปี', 9], ['65-69 ปี', 10], ['70-74 ปี', 11], ['75-79 ปี', 12], 
  ['80 ปีขึ้นไป', 13]
]

// ระดับการประเมินสุขภาพโดยรวม 5 ระดับ (General Health: GenHlth)
const GEN = [
  [5, '5 - แย่มาก (Poor)'], 
  [4, '4 - ไม่ค่อยดี (Fair)'], 
  [3, '3 - ปานกลาง (Good)'], 
  [2, '2 - ดีมาก (Very good)'], 
  [1, '1 - ดีเยี่ยม (Excellent)']
]

// คำถามสุขภาพกลุ่มที่ 1 (ตัวแปรไบนารี: 1 = ใช่, 0 = ไม่ใช่)
const YN = [
  ['HighBP', 'ความดันโลหิตสูง / High Blood Pressure'], 
  ['CholCheck', 'ตรวจคอเลสเตอรอลใน 5 ปี / Cholesterol Check'], 
  ['HighChol', 'คอเลสเตอรอลสูง / High Cholesterol']
]

// คำถามสุขภาพกลุ่มที่ 2 (ตัวแปรไบนารี: 1 = ใช่, 0 = ไม่ใช่)
const YN2 = [
  ['Stroke', 'เคยเป็นโรคหลอดเลือดสมอง / Stroke'], 
  ['HeartDiseaseorAttack', 'โรคหัวใจหรือหัวใจวาย / Heart Disease or Attack'], 
  ['PhysActivity', 'การออกกำลังกาย / Physical Activity (30 วันที่ผ่านมา)']
]

// ฟังก์ชันจำแนกหมวดหมู่ดัชนีมวลกาย (BMI Classification) ตามเกณฑ์องค์การอนามัยโลกสำหรับชาวเอเชีย
const bmiCat = b => (
  b < 18.5 ? 'น้ำหนักน้อย' : 
  b < 23   ? 'ปกติ' : 
  b < 25   ? 'น้ำหนักเกิน' : 
  b < 30   ? 'อ้วนระดับ 1' : 'อ้วนระดับ 2'
)

// คอมโพเนนต์ปุ่มตัวเลือก ใช่ / ไม่ใช่ (Yes / No Toggle Button)
const Yn = ({ v, on }) => (
  <div className="choice">
    {[[1, 'ใช่ / Yes'], [0, 'ไม่ใช่ / No']].map(([k, t]) => (
      <button type="button" key={k} className={v === k ? 'on' : ''} onClick={() => on(k)}>
        {t}
      </button>
    ))}
  </div>
)

// ค่าเริ่มต้นของฟอร์มกรอกข้อมูล 11 ตัวแปร
const init = { 
  HighBP: null, CholCheck: null, HighChol: null, Stroke: null, 
  HeartDiseaseorAttack: null, PhysActivity: null, DiffWalk: null, 
  GenHlth: '', PhysHlth: '', Age: '', h: '', w: '' 
}

// ==============================================================================
// คอมโพเนนต์หลักที่ 1: แบบฟอร์มประเมินความเสี่ยงโรคเบาหวาน (Predict Component)
// ขอบเขต: 1.3.2.3, 1.3.2.4, 1.3.2.5, 1.3.2.6, 1.3.4.1
// กระบวนการ: 5.0 (ทำนายความเสี่ยงโรคเบาหวาน / รูปที่ 3.23 / ตารางที่ 3.23)
// ==============================================================================
export default function Predict() {
  const [f, setF] = useState(init)            // State เก็บค่าตัวแปรในฟอร์ม
  const [e, setE] = useState('')              // State เก็บข้อความแจ้งเตือนข้อผิดพลาด
  const [res, setRes] = useState(null)        // State เก็บผลลัพธ์การประเมินจากเซิร์ฟเวอร์
  const [busy, setBusy] = useState(false)     // State แสดงสถานะกำลังส่งข้อมูลประมวลผล

  // คำนวณค่า BMI อัตโนมัติจากส่วนสูง (cm) และน้ำหนัก (kg): BMI = kg / (m^2)
  const bmi = f.h > 0 && f.w > 0 ? +(f.w / (f.h / 100) ** 2).toFixed(1) : null
  
  // อัปเดตค่าตัวแปรในฟอร์ม
  const set = (k, v) => setF({ ...f, [k]: v })

  /**
   * [ขอบเขต 1.3.2.4] ส่งข้อมูลสุขภาพ 11 ตัวแปรไปยัง API /api/predict
   * ตรวจสอบความถูกต้องของข้อมูลก่อนส่งประมวลผล
   */
  const submit = async () => {
    setE('')
    // ตรวจสอบว่ากรอกข้อมูลครบทุกข้อหรือไม่
    const miss = [...YN, ...YN2, ['DiffWalk']].some(([k]) => f[k] === null) || 
                 !bmi || f.GenHlth === '' || f.PhysHlth === '' || f.Age === ''
                 
    if (miss || f.PhysHlth < 0 || f.PhysHlth > 30 || bmi < 12 || bmi > 98) {
      return setE('กรุณากรอกข้อมูลให้ครบและถูกต้องตามช่วงที่กำหนด')
    }
    
    setBusy(true)
    try {
      const { h, w, ...rest } = f
      // ส่งข้อมูลเข้าสู่ระบบเพื่อวิเคราะห์ความเสี่ยง (Process 5.0)
      const data = await api('/predict', 'POST', {
        ...rest,
        BMI: bmi,
        GenHlth: +f.GenHlth,
        PhysHlth: +f.PhysHlth,
        Age: +f.Age
      })
      setRes(data)
    } catch (x) {
      setE(x.message)
    }
    setBusy(false)
  }

  // ----------------------------------------------------------------------------
  // ส่วนแสดงผลลัพธ์การประเมินความเสี่ยง (Evaluation Result View)
  // ขอบเขต: 1.3.2.5 (Probability Score), 1.3.2.6 (Health Advice), 1.3.4.1 (2 ระดับความเสี่ยง)
  // ----------------------------------------------------------------------------
  if (res) {
    return (
      <div className="page">
        <div className="card">
          <h3>ผลการประเมินความเสี่ยงโรคเบาหวาน</h3>
          
          {/* ข้อมูลประจำรายการประเมินและวันเวลาที่ทำรายการ */}
          <div className="row muted">
            <div>รหัสผลลัพธ์ #{String(res.id).padStart(7, '0')}</div>
            <div>เวลาประเมิน {res.createdate}</div>
          </div>
          
          {/* โมเดลที่ใช้และระดับผลการประเมิน (2 ระดับ: ปกติ / มีความเสี่ยง ตามขอบเขต 1.3.4.1) */}
          <div className="row" style={{ marginTop: 14 }}>
            <div className="card">
              <h4>แบบจำลองที่ใช้</h4>
              <b>{res.model}</b>
            </div>
            <div className="card">
              <h4>ระดับความเสี่ยง</h4>
              <span className={'badge ' + (res.result === 'ปกติ' ? 'normal' : 'risk')}>
                {res.result}
              </span> 
              <span className="muted"> ({res.label})</span>
            </div>
          </div>
          
          {/* ค่าความน่าจะเป็น (Probability Score) และคะแนนความเสี่ยงสัมพัทธ์ (ขอบเขต 1.3.2.5) */}
          <div className="row" style={{ marginTop: 12 }}>
            <div className="card">
              <h4>ค่าความน่าจะเป็น / Probability Score (0.00 – 1.00)</h4>
              <div className="big">
                {Number(res.probability).toFixed(4)} 
                <span style={{ fontSize: 20, color: '#4b5563', fontWeight: 600 }}> ({pct(res.probability)})</span>
              </div>
              <span className="muted">
                โอกาสที่โมเดลทำนายว่ามีภาวะเบาหวาน/ก่อนเบาหวาน (เกณฑ์ตัดสินทางสถิติ Threshold P ≥ 0.50)
              </span>
            </div>
            <div className="card">
              <h4>คะแนนความเสี่ยงเทียบกลุ่มตัวอย่าง / Risk Score</h4>
              <div className="big">{res.risk_score}%</div>
              <span className="muted">
                ความเสี่ยงสูงกว่ากลุ่มประชากรแบบสำรวจ BRFSS 2015 ประมาณ {res.risk_score}%
              </span>
            </div>
          </div>
          
          {/* คำแนะนำในการดูแลสุขภาพเฉพาะบุคคล (ขอบเขต 1.3.2.6) */}
          <h4 style={{ marginTop: 18 }}>คำแนะนำด้านสุขภาพ / Healthcare Recommendations</h4>
          <ul style={{ lineHeight: 1.9 }}>
            {res.advice.map(a => <li key={a}>{a}</li>)}
          </ul>
          
          {/* ปุ่มทำแบบประเมินใหม่ */}
          <button className="btn sec2" onClick={() => { setRes(null); setF(init) }}>
            ทำแบบประเมินใหม่
          </button>
        </div>
      </div>
    )
  }

  // ----------------------------------------------------------------------------
  // ส่วนแสดงแบบฟอร์มป้อนข้อมูลสุขภาพ 11 ตัวแปร (11 Factors Input View)
  // ขอบเขต: 1.3.2.3 (GenHlth, HighBP, BMI, HighChol, Age, DiffWalk, PhysHlth, HeartDisease, Stroke, CholCheck, PhysActivity)
  // ----------------------------------------------------------------------------
  const Q = ([k, t]) => (
    <div key={k}>
      <label>{t}</label>
      <Yn v={f[k]} on={v => set(k, v)} />
    </div>
  )

  return (
    <div className="page">
      <div className="card">
        <h3>ประเมินความเสี่ยงโรคเบาหวาน <span className="muted">/ ข้อมูลสำหรับทำนาย (Prediction Inputs)</span></h3>
        <Msg e={e} />
        
        {/* ตัวแปรสุขภาพกลุ่มที่ 1: ความดันโลหิตสูง, ตรวจคอเลสเตอรอล, คอเลสเตอรอลสูง */}
        {YN.map(Q)}
        
        {/* ตัวแปรที่ 3: ดัชนีมวลกาย BMI (คำนวณอัตโนมัติจากส่วนสูงและน้ำหนัก) */}
        <label>ดัชนีมวลกาย / BMI <span className="muted">(ระบบคำนวณอัตโนมัติจากส่วนสูงและน้ำหนัก)</span></label>
        <div className="row">
          <input 
            type="number" 
            placeholder="ส่วนสูง / Height (เซนติเมตร)" 
            value={f.h} 
            onChange={x => set('h', x.target.value)} 
          />
          <input 
            type="number" 
            placeholder="น้ำหนัก / Weight (กิโลกรัม)" 
            value={f.w} 
            onChange={x => set('w', x.target.value)} 
          />
        </div>
        <div className="row" style={{ marginTop: 8 }}>
          <div className="card">
            <h4>BMI ที่คำนวณได้</h4>
            <b>{bmi ?? '-'}</b>
          </div>
          <div className="card">
            <h4>เกณฑ์มาตรฐาน</h4>
            <b>{bmi ? bmiCat(bmi) : '-'}</b>
          </div>
        </div>
        
        {/* ตัวแปรสุขภาพกลุ่มที่ 2: โรคหลอดเลือดสมอง, โรคหัวใจ, การออกกำลังกาย */}
        {YN2.map(Q)}
        
        {/* ตัวแปรที่ 1: สุขภาพโดยรวม (GenHlth: 1-5) */}
        <label>สุขภาพโดยรวม / General Health</label>
        <select value={f.GenHlth} onChange={x => set('GenHlth', x.target.value)}>
          <option value="">-- กรุณาเลือก --</option>
          {GEN.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
        
        {/* ตัวแปรที่ 7: จำนวนวันไม่สบายกายใน 30 วัน (PhysHlth: 0-30 วัน) พร้อมคำอธิบายและปุ่มเลือกด่วน */}
        <label style={{ marginTop: 16 }}>
          <b>จำนวนวันที่เจ็บป่วยหรือไม่สบายกายใน 30 วันที่ผ่านมา (Physical Health Days: 0 – 30 วัน)</b>
        </label>
        <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: 8, padding: '12px 14px', marginBottom: 10, fontSize: 14, lineHeight: 1.6 }}>
          <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>
            💡 คำอธิบายสำหรับผู้ประเมิน:
          </div>
          <div style={{ color: '#475569' }}>
            หมายถึง <b>"ในรอบ 1 เดือน (30 วัน) ที่ผ่านมา มีกี่วันที่ท่านรู้สึกไม่สบาย เจ็บป่วยทางกาย มีอาการปวด หรือได้รับบาดเจ็บ จนส่งผลต่อการใช้ชีวิตประจำวัน"</b>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '8px', marginTop: 8, fontSize: 13, color: '#334155' }}>
            <div style={{ background: '#fff', padding: '6px 10px', borderRadius: 6, border: '1px solid #e2e8f0' }}>
              🟢 <b>0 วัน:</b> สุขภาพแข็งแรงดีตลอดเดือน <i>(หากปกติดีให้ระบุ 0)</i>
            </div>
            <div style={{ background: '#fff', padding: '6px 10px', borderRadius: 6, border: '1px solid #e2e8f0' }}>
              🟡 <b>1 – 5 วัน:</b> มีอาการป่วยเล็กน้อย เช่น เป็นหวัด ปวดกล้ามเนื้อ
            </div>
            <div style={{ background: '#fff', padding: '6px 10px', borderRadius: 6, border: '1px solid #e2e8f0' }}>
              🟠 <b>6 – 14 วัน:</b> มีอาการเจ็บป่วยหรือปวดเมื่อยเป็นระยะ
            </div>
            <div style={{ background: '#fff', padding: '6px 10px', borderRadius: 6, border: '1px solid #e2e8f0' }}>
              🔴 <b>15 – 30 วัน:</b> มีอาการเจ็บป่วยเรื้อรังหรือไม่สบายกายบ่อยครั้ง
            </div>
          </div>
        </div>
        <div className="row" style={{ alignItems: 'center' }}>
          <div style={{ flex: '1 1 200px' }}>
            <input 
              type="number" 
              min="0" 
              max="30" 
              placeholder="กรอกตัวเลข 0 – 30 วัน (สุขภาพปกติดีให้ใส่ 0)" 
              value={f.PhysHlth} 
              onChange={x => set('PhysHlth', x.target.value)} 
            />
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className={`btn sm ${(f.PhysHlth === 0 || f.PhysHlth === '0') ? '' : 'sec2'}`} onClick={() => set('PhysHlth', 0)}>0 วัน (แข็งแรงดี)</button>
            <button type="button" className={`btn sm ${(f.PhysHlth === 3 || f.PhysHlth === '3') ? '' : 'sec2'}`} onClick={() => set('PhysHlth', 3)}>3 วัน</button>
            <button type="button" className={`btn sm ${(f.PhysHlth === 7 || f.PhysHlth === '7') ? '' : 'sec2'}`} onClick={() => set('PhysHlth', 7)}>7 วัน</button>
            <button type="button" className={`btn sm ${(f.PhysHlth === 14 || f.PhysHlth === '14') ? '' : 'sec2'}`} onClick={() => set('PhysHlth', 14)}>14 วัน</button>
            <button type="button" className={`btn sm ${(f.PhysHlth === 30 || f.PhysHlth === '30') ? '' : 'sec2'}`} onClick={() => set('PhysHlth', 30)}>30 วัน (ทุกวัน)</button>
          </div>
        </div>
        
        {/* ตัวแปรที่ 6: ความยากลำบากในการเดินหรือขึ้นบันได (DiffWalk) */}
        {Q(['DiffWalk', 'เดินหรือขึ้นบันไดลำบาก / Difficulty Walking'])}
        
        {/* ตัวแปรที่ 5: ช่วงอายุ 13 ระดับ (Age: 1-13) */}
        <label>กลุ่มอายุ / Age Group</label>
        <select value={f.Age} onChange={x => set('Age', x.target.value)}>
          <option value="">-- กรุณาเลือกช่วงอายุ --</option>
          {AGES.map(([t, v]) => <option key={v} value={v}>{t}</option>)}
        </select>
        
        {/* ปุ่มประเมินและปุ่มรีเซ็ตฟอร์ม */}
        <div className="row" style={{ marginTop: 20 }}>
          <button className="btn" disabled={busy} onClick={submit}>
            {busy ? 'กำลังประมวลผลการทำนาย...' : 'ประเมินความเสี่ยงโรคเบาหวาน'}
          </button>
          <button className="btn sec2" onClick={() => { setF(init); setE('') }}>
            รีเซ็ตฟอร์ม / Reset Form
          </button>
        </div>
      </div>
    </div>
  )
}

// ==============================================================================
// อัลกอริทึมสนับสนุน: การค้นหาอัจฉริยะแบบคลุมเครือ (Smart Fuzzy & Multi-field Search)
// ช่วยให้สมาชิกค้นหาประวัติได้ยืดหยุ่น เช่น พิมพ์คำสั้นๆ ค้นหาด้วยปัจจัยสุขภาพ หรือพิมพ์คำไทย
// ==============================================================================

// ฟังก์ชันตัดสระและวรรณยุกต์ภาษาไทยสำหรับการเปรียบเทียบคำค้นหา
const stripThai = (str) =>
  (str || '')
    .toLowerCase()
    .replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, '')
    .replace(/\s+/g, '')

// อัลกอริทึมคำนวณระยะห่างระหว่างคำ Levenshtein Distance
const levenshtein = (a, b) => {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = i
    for (let j = 1; j <= b.length; j++) {
      const val = a[i - 1] === b[j - 1] ? row[j - 1] : Math.min(row[j - 1], row[j], prev) + 1
      row[j - 1] = prev
      prev = val
    }
    row[b.length] = prev
  }
  return row[b.length]
}

// สร้างดัชนีคำค้นหา (Search Index) จากทุกมิติของประวัติการประเมิน (ผลลัพธ์, วันที่, ค่า P, ปัจจัยสุขภาพ 11 ตัว)
const buildSearchIndex = (x, inp, getAgeText, getGenText) => {
  const probPct = Math.round((x.probability || 0) * 100)
  const probPct2 = ((x.probability || 0) * 100).toFixed(2)
  const d = new Date((x.createdate || '').replace(' ', 'T'))
  const thaiMonthsShort = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
  const thaiMonthsFull = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
  const engMonths = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
  const m = isNaN(d.getMonth()) ? -1 : d.getMonth()
  const thaiYear = isNaN(d.getFullYear()) ? '' : `${d.getFullYear() + 543}`

  const terms = [
    `#${x.id}`,
    String(x.id),
    x.createdate || '',
    m >= 0 ? `${d.getDate()} ${thaiMonthsShort[m]} ${thaiMonthsFull[m]} ${engMonths[m]} ${thaiYear}` : '',
    x.result || '',
    x.result === 'มีความเสี่ยง'
      ? 'เสี่ยง มีความเสี่ยง เป็นเบาหวาน เสี่ยงเบาหวาน risk danger prediabetes diabetes high แดง'
      : 'ปกติ ไม่เสี่ยง ไม่เป็นเบาหวาน normal ok safe no diabetes healthy เขียว',
    `${Number(x.probability).toFixed(4)}`,
    `${probPct}%`,
    `${probPct2}%`,
    `${probPct}`,
    probPct >= 50 ? 'เสี่ยงสูง probabilityสูง p>=50' : 'เสี่ยงต่ำ probabilityต่ำ p<50',
    x.model_name || '',
    inp.HighBP ? 'ความดันโลหิตสูง ความดันสูง highbp bp' : 'ความดันปกติ',
    inp.HighChol ? 'คอเลสเตอรอลสูง ไขมันสูง highchol chol' : 'คอเลสเตอรอลปกติ',
    inp.CholCheck ? 'ตรวจคอเลสเตอรอล cholcheck' : 'ไม่ตรวจคอเลสเตอรอล',
    inp.BMI ? `bmi ${inp.BMI} ${bmiCat(inp.BMI)}` : '',
    inp.Stroke ? 'โรคหลอดเลือดสมอง stroke อัมพฤกษ์ อัมพาต' : '',
    inp.HeartDiseaseorAttack ? 'โรคหัวใจ หัวใจวาย heart disease attack' : '',
    inp.PhysActivity ? 'ออกกำลังกาย physical activity active' : 'ไม่ออกกำลังกาย',
    inp.DiffWalk ? 'เดินลำบาก ขึ้นบันไดลำบาก diffwalk walking' : 'เดินปกติ',
    inp.PhysHlth ? `ไม่สบายกาย ${inp.PhysHlth} วัน` : 'สุขภาพกายดี',
    getAgeText(inp.Age),
    getGenText(inp.GenHlth)
  ]
  return terms.join(' ').toLowerCase()
}

// ตรวจสอบความสอดคล้องของคำค้นหาแบบ Smart Matching
const smartMatch = (targetText, query) => {
  const q = query.trim().toLowerCase()
  if (!q) return true
  if (targetText.includes(q)) return true

  const words = q.split(/\s+/).filter(Boolean)
  if (words.length > 1) {
    return words.every(w => smartMatch(targetText, w))
  }

  const normTarget = stripThai(targetText)
  const normQ = stripThai(q)
  if (normQ && normTarget.includes(normQ)) return true

  const targetTokens = targetText.split(/[\s,()\/#]+/).filter(t => t.length >= 2)
  for (const token of targetTokens) {
    if (token.startsWith(q) || (q.length >= 2 && token.includes(q))) return true
    const nToken = stripThai(token)
    if (normQ.length >= 3 && Math.abs(nToken.length - normQ.length) <= 2) {
      if (levenshtein(nToken, normQ) <= 1) return true
    }
  }
  return false
}

// ==============================================================================
// คอมโพเนนต์หลักที่ 2: ประวัติการประเมินความเสี่ยง (History Component)
// ขอบเขต: 1.3.2.7 (ดูประวัติการประเมินย้อนหลัง, ดู 11 ปัจจัย, ลบประวัติ)
// กระบวนการ: 5.0 (แสดงประวัติการทำนาย / รูปที่ 3.24)
// ==============================================================================
export function History() {
  const confirmAction = useConfirm()
  const [sp] = useSearchParams()
  const showAll = sp.get('all') === '1'
  const [list, setList] = useState(null)          // รายการประวัติทั้งหมด
  const [s, setS] = useState('')                  // ข้อความคำค้นหา
  const [detail, setDetail] = useState(null)      // รายการที่เลือกเพื่อดู 11 ตัวแปรอย่างละเอียด
  const [e, setE] = useState('')                  // ข้อความแจ้งเตือน Error
  const [ok, setOk] = useState('')                // ข้อความแจ้งเตือน Success

  // โหลดรายการประวัติการประเมินจาก API /api/predictions (รองรับ ?all=1 สำหรับผู้ดูแลระบบ)
  const load = () => api('/predictions' + (showAll ? '?all=1' : '')).then(setList).catch(err => setE(err.message))
  useEffect(() => { load() }, [showAll])

  // ลบประวัติรายการเดียว
  const del = async (id) => {
    const yes = await confirmAction({
      title: 'ยืนยันการลบประวัติการประเมิน',
      message: `คุณต้องการลบประวัติการประเมินรหัส #${String(id).padStart(5, '0')} ใช่หรือไม่?`,
      confirmText: 'ยืนยันการลบ',
      variant: 'danger'
    })
    if (!yes) return
    try {
      await api('/predictions/' + id, 'DELETE')
      setOk('ลบประวัติการประเมินสำเร็จ')
      setE('')
      if (detail?.id === id) setDetail(null)
      load()
    } catch (err) { setE(err.message) }
  }

  // ล้างประวัติการประเมินทั้งหมดของผู้ใช้งาน
  const clearAll = async () => {
    const yes = await confirmAction({
      title: 'ยืนยันการล้างประวัติทั้งหมด',
      message: 'คุณต้องการล้างประวัติการประเมินความเสี่ยงทั้งหมดของท่านใช่หรือไม่? ข้อมูลที่ลบจะไม่สามารถกู้คืนได้',
      confirmText: 'ล้างประวัติทั้งหมด',
      variant: 'danger'
    })
    if (!yes) return
    try {
      await api('/predictions/clear-all', 'DELETE')
      setOk('ล้างประวัติทั้งหมดสำเร็จ')
      setE('')
      setDetail(null)
      load()
    } catch (err) { setE(err.message) }
  }

  if (!list) return <div className="page">กำลังโหลดประวัติการประเมิน...</div>

  const getAgeText = v => (AGES.find(a => a[1] === Number(v))?.[0]) || `${v}`
  const getGenText = v => (GEN.find(g => g[0] === Number(v))?.[1]) || `${v}`
  const parseInputs = (inp) => {
    try { return typeof inp === 'string' ? JSON.parse(inp) : inp || {} }
    catch { return {} }
  }

  // กรองรายการประวัติตามคำค้นหาอัจฉริยะ
  const filtered = list.filter(x => {
    if (!s.trim()) return true
    const inp = parseInputs(x.inputs)
    const indexText = buildSearchIndex(x, inp, getAgeText, getGenText)
    return smartMatch(indexText, s)
  })

  return (
    <div className="page">
      {/* ส่วนแถบหัวเรื่องและช่องค้นหาอัจฉริยะ */}
      <div className="bar">
        <div>
          <h3>ประวัติการประเมินความเสี่ยงโรคเบาหวาน</h3>
          <span className="muted" style={{ fontSize: 13 }}>
            ค้นหาอัจฉริยะ: พิมพ์บางส่วน, คำใกล้เคียง, ผลลัพธ์, วันที่, หรือปัจจัยสุขภาพ เช่น เสี่ยง, ปกติ, ความดัน, ไขมัน, 50%
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            style={{ maxWidth: 300 }}
            placeholder="🔍 ค้นหาอัจฉริยะ (พิมพ์นิดเดียวก็เจอ)..."
            value={s}
            onChange={x => setS(x.target.value)}
          />
          {list.length > 0 && (
            <button className="btn sm red" onClick={clearAll}>ล้างประวัติทั้งหมด</button>
          )}
        </div>
      </div>

      {/* แถบแท็กค้นหาด่วน (Quick Search Chips) เพื่อความสะดวกในการใช้งาน */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12, alignItems: 'center' }}>
        <span style={{ fontSize: 13, color: '#64748b' }}>แท็กค้นหาด่วน:</span>
        {[
          ['ทั้งหมด', ''],
          ['🔴 มีความเสี่ยง', 'เสี่ยง'],
          ['🟢 ปกติ', 'ปกติ'],
          ['🩺 ความดันสูง', 'ความดัน'],
          ['🧪 คอเลสเตอรอลสูง', 'คอเลส'],
          ['⚠️ P ≥ 50%', 'p>=50'],
          ['🚶 เดินลำบาก', 'เดินลำบาก'],
          ['🏋️ ออกกำลังกาย', 'ออกกำลังกาย']
        ].map(([label, val]) => (
          <button
            key={label}
            type="button"
            className={`btn sm ${s === val ? '' : 'sec2'}`}
            style={{ padding: '3px 9px', fontSize: 12, borderRadius: 14 }}
            onClick={() => setS(val)}
          >
            {label}
          </button>
        ))}
        {s && (
          <button
            type="button"
            className="btn sm"
            style={{ padding: '3px 9px', fontSize: 12, background: '#64748b', borderRadius: 14 }}
            onClick={() => setS('')}
          >
            ✕ ล้างคำค้นหา
          </button>
        )}
      </div>

      {list.length > 0 && (
        <div style={{ fontSize: 13, color: '#475569', marginBottom: 10 }}>
          พบ <b>{filtered.length}</b> จากประวัติทั้งหมด {list.length} รายการ {s && <span>(ตรงกับคำค้นหา: "<b>{s}</b>")</span>}
        </div>
      )}

      <Msg e={e} ok={ok} />

      {/* หน้าต่างแสดงรายละเอียด 11 ปัจจัยสุขภาพย้อนหลัง (11 Factors Inspector Modal) */}
      {detail && (() => {
        const inp = parseInputs(detail.inputs)
        const isRisk = detail.result === 'มีความเสี่ยง'
        const factors = [
          ['1. สุขภาพโดยรวม (GenHlth)', getGenText(inp.GenHlth)],
          ['2. ภาวะความดันโลหิตสูง (HighBP)', inp.HighBP ? 'ใช่ / Yes' : 'ไม่ใช่ / No'],
          ['3. ภาวะคอเลสเตอรอลสูง (HighChol)', inp.HighChol ? 'ใช่ / Yes' : 'ไม่ใช่ / No'],
          ['4. การตรวจคอเลสเตอรอลใน 5 ปี (CholCheck)', inp.CholCheck ? 'ใช่ / Yes' : 'ไม่ใช่ / No'],
          ['5. ดัชนีมวลกาย (BMI)', inp.BMI ? `${inp.BMI} (${bmiCat(inp.BMI)})` : '-'],
          ['6. โรคหลอดเลือดสมอง (Stroke)', inp.Stroke ? 'ใช่ / Yes' : 'ไม่ใช่ / No'],
          ['7. โรคหัวใจ / หัวใจวาย (Heart Disease or Attack)', inp.HeartDiseaseorAttack ? 'ใช่ / Yes' : 'ไม่ใช่ / No'],
          ['8. การออกกำลังกาย (PhysActivity ใน 30 วัน)', inp.PhysActivity ? 'ใช่ / Yes' : 'ไม่ใช่ / No'],
          ['9. วันสุขภาพกายไม่ดี (PhysHlth ใน 30 วัน)', `${inp.PhysHlth ?? '-'} วัน`],
          ['10. เดินหรือขึ้นบันไดลำบาก (DiffWalk)', inp.DiffWalk ? 'ใช่ / Yes' : 'ไม่ใช่ / No'],
          ['11. ช่วงอายุ (Age)', getAgeText(inp.Age)]
        ]
        return (
          <div className="card" style={{ marginBottom: 18, border: '2px solid #2563eb', background: '#f8fafc' }}>
            <div className="bar">
              <h4>📋 รายละเอียดข้อมูล 11 ตัวแปรที่ใช้ประเมิน (รหัส #{String(detail.id).padStart(7, '0')})</h4>
              <button className="btn sm sec2" onClick={() => setDetail(null)}>✕ ปิด</button>
            </div>
            <div className="row muted" style={{ marginBottom: 10 }}>
              <div>วันที่ประเมิน: <b>{detail.createdate}</b></div>
              <div>โมเดล: <b>{detail.model_name || 'Logistic Regression'}</b></div>
              <div>ผลลัพธ์: <span className={'badge ' + (isRisk ? 'risk' : 'normal')}>{detail.result}</span></div>
              <div>Probability Score: <b>{Number(detail.probability).toFixed(4)} ({pct(detail.probability)})</b></div>
            </div>
            <div style={{ fontWeight: 600, color: '#1e293b', marginTop: 10, marginBottom: 8 }}>
              ข้อมูลสุขภาพ 11 ตัวแปรที่ท่านได้กรอกไว้ในครั้งนี้:
            </div>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
              {factors.map(([name, val]) => (
                <div key={name} style={{ background: '#fff', border: '1px solid #d5dde8', borderRadius: 8, padding: '10px 12px' }}>
                  <div style={{ fontSize: 13, color: '#64748b' }}>{name}</div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: '#0f172a', marginTop: 4 }}>{val}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 14, textAlign: 'right' }}>
              <button className="btn sm red" style={{ marginRight: 8 }} onClick={() => del(detail.id)}>ลบประวัตินี้</button>
              <button className="btn sm sec2" onClick={() => setDetail(null)}>ปิดหน้าต่าง</button>
            </div>
          </div>
        )
      })()}

      {/* ตารางแสดงรายการประวัติการประเมิน (History Table) */}
      {!filtered.length ? (
        <div className="err">{s ? 'ไม่พบประวัติการทำนายที่ตรงกับคำค้นหา' : 'ไม่พบประวัติการทำนาย'}</div>
      ) : (
        <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>รหัส</th>
              <th>วันที่ทำนาย</th>
              {showAll && <th>ผู้ใช้งาน</th>}
              <th>ผลความเสี่ยง</th>
              <th>ค่าความน่าจะเป็น (Probability Score)</th>
              <th style={{ textAlign: 'center' }}>จัดการข้อมูล</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(x => (
              <tr key={x.id}>
                <td>#{String(x.id).padStart(5, '0')}</td>
                <td>{x.createdate}</td>
                {showAll && (
                  <td>
                    <span style={{ fontWeight: 600 }}>{x.fullname || '-'}</span>{' '}
                    <span className="muted">(@{x.username || '-'})</span>
                  </td>
                )}
                <td>
                  <span className={'badge ' + (x.result === 'ปกติ' ? 'normal' : 'risk')}>{x.result}</span>
                </td>
                <td>
                  <b>{Number(x.probability).toFixed(4)}</b> <span className="muted">({pct(x.probability)})</span>
                </td>
                <td style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>
                  <button className="btn sm" style={{ marginRight: 6 }} onClick={() => { setDetail(x); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                    🔍 ดูข้อมูล 11 ตัวแปร
                  </button>
                  <button className="btn sm red" onClick={() => del(x.id)}>
                    ลบ
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </div>
  )
}
