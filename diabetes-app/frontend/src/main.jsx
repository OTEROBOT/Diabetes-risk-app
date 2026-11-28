// ==============================================================================
// ไฟล์: frontend/src/main.jsx
// ขอบเขตระบบที่เกี่ยวข้อง:
//   - จุดเริ่มต้นหลัก (Application Entry Point) ของ React Single Page Application (SPA)
//   - กำหนดระบบ Client-side Routing ด้วย BrowserRouter (React Router v6)
//   - นำเข้าสไตล์ชีตหลัก styles.css สำหรับการจัดวาง Layout และ UI Components
// ==============================================================================

import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './styles.css'

// เรนเดอร์คอมโพเนนต์หลัก App เข้าสู่ Element #root ใน index.html
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
)
