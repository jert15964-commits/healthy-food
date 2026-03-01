// 1. ตั้งค่าพื้นฐาน
const GEMINI_API_KEY = 'วาง_API_KEY_ของคุณที่นี่'; // อย่าลืมใส่ API Key จริงจาก Google AI Studio
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

// 2. ระบบสลับหน้า (Navigation Control)
function showPage(pageId) {
    // ซ่อนทุกหน้าก่อน
    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    // แสดงเฉพาะหน้าที่เลือก
    const targetPage = document.getElementById(pageId + '-page');
    if (targetPage) {
        targetPage.style.display = 'block';
    }
}

// 3. ระบบ Login (ตัวอย่างจำลอง)
function openLogin() { 
    document.getElementById('login-modal').style.display = 'flex'; 
}

function closeLogin() { 
    document.getElementById('login-modal').style.display = 'none'; 
}

// 4. หน้าแรก: AI สุ่มเมนูสุขภาพจากอินเทอร์เน็ต
async function getRandomMenu() {
    const aiContainer = document.getElementById('ai-random-menu');
    aiContainer.innerHTML = `<p class="loading">🤖 AI กำลังท่องโลกอินเทอร์เน็ตเพื่อเลือกเมนูให้คุณ...</p>`;

    const prompt = `ช่วยสุ่มแนะนำ "เมนูอาหารสุขภาพ" จากอินเทอร์เน็ตมา 1 เมนู 
    โดยบอกชื่อเมนู, สารอาหารเด่น, และเหตุผลสั้นๆ ว่าทำไมถึงดีต่อสุขภาพ 
    (ตอบเป็นภาษาไทย รูปแบบ JSON เท่านั้น: {"name": "ชื่ออาหาร", "nutrients": "สารอาหารหลัก", "reason": "เหตุผลประกอบ"})`;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        
        const data = await response.json();
        const aiText = data.candidates[0].content.parts[0].text;
        
        // ล้าง Markdown Tag ออกเผื่อ AI ใส่มา
        const cleanJson = aiText.replace(/```json|```/g, '').trim();
        const food = JSON.parse(cleanJson);

        aiContainer.innerHTML = `
            <div class="ai-card animate-pop">
                <h3 style="color: #2ecc71;">✨ ${food.name}</h3>
                <p><strong>💪 สารอาหาร:</strong> ${food.nutrients}</p>
                <p><strong>💡 ทำไม AI ถึงแนะนำ:</strong> ${food.reason}</p>
            </div>
        `;
    } catch (error) {
        aiContainer.innerHTML = `<p>ขออภัยครับ AI ติดธุระนิดหน่อย ลองกดสุ่มใหม่อีกครั้งนะ!</p>`;
        console.error("AI Error:", error);
    }
}

// 5. หน้า BMI: คำนวณและขอคำแนะนำจาก AI
async function calculateBMI() {
    const w = parseFloat(document.getElementById('weight').value);
    const hInput = parseFloat(document.getElementById('height').value);
    const h = hInput / 100;
    const resultDiv = document.getElementById('bmi-result');

    if (!w || !hInput) {
        alert("กรุณากรอกน้ำหนักและส่วนสูงให้ครบถ้วนก่อนครับ");
        return;
    }

    const bmi = (w / (h * h)).toFixed(2);
    resultDiv.innerHTML = `<p class="loading">🤖 กำลังวิเคราะห์แผนโภชนาการสำหรับ BMI ${bmi}...</p>`;

    const prompt = `ฉันมีค่า BMI เท่ากับ ${bmi} ช่วยแนะนำเมนูอาหารสุขภาพจากอินเทอร์เน็ต 1 เมนู 
    ที่เหมาะสมกับสภาวะร่างกายของฉันที่สุด พร้อมบอกวิธีดูแลตัวเองสั้นๆ (ตอบภาษาไทยสั้นๆ ไม่เกิน 3 บรรทัด)`;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        
        const data = await response.json();
        const aiAdvice = data.candidates[0].content.parts[0].text;

        resultDiv.innerHTML = `
            <div class="card" style="margin-top: 20px; border-left: 5px solid #3498db; text-align: left;">
                <h4>BMI ของคุณคือ: ${bmi}</h4>
                <p><strong>👩‍⚕️ คำแนะนำโภชนาการจาก AI:</strong></p>
                <p>${aiAdvice}</p>
            </div>
        `;
    } catch (error) {
        resultDiv.innerHTML = `<p>เกิดข้อผิดพลาดในการเชื่อมต่อ AI กรุณาลองใหม่</p>`;
    }
}

// 6. เมื่อโหลดหน้าเว็บครั้งแรก
window.onload = function() {
    getRandomMenu(); // สุ่มอาหารหน้าแรกทันที
    showPage('home'); // เริ่มต้นที่หน้าแรก
};