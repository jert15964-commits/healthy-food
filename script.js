// ==========================================
// 1. การตั้งค่า API และ URL
// ==========================================
const GEMINI_API_KEY = 'AIzaSyB3UHZ4ZsQOALuvbHgJoeTVsymS-oe0pqo'; 
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzZ0_nnBlsEwjFKtWe8tRwDkfeJ4eU_Orso3TA4FZ_rVhy6yIjhB9PCu9kht53XmNSH/exec';

// ==========================================
// 2. ระบบนำทางและ Modal
// ==========================================
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    const target = document.getElementById(pageId + '-page');
    if(target) target.style.display = 'block';
}

function openLogin() { document.getElementById('login-modal').style.display = 'flex'; }
function closeLogin() { document.getElementById('login-modal').style.display = 'none'; }

// ==========================================
// 3. ระบบ AI ค้นหาและสุ่มอาหาร
// ==========================================

// ฟังก์ชันหลักในการดึงข้อมูลจาก AI (ใช้ร่วมกันทั้งสุ่มและค้นหา)
async function fetchAndDisplayMenus(query = "") {
    const container = document.getElementById('ai-card-container');
    if (!container) return; 

    // แสดงสถานะกำลังโหลด
    const loadingMsg = query ? `🤖 AI กำลังค้นหาเมนูเกี่ยวกับ "${query}"...` : `🤖 AI กำลังสุ่ม 5 เมนูสุขภาพที่ดีที่สุด...`;
    container.innerHTML = `<p class="loading" style="grid-column: 1/-1; text-align: center;">${loadingMsg}</p>`;

    // ปรับ Prompt ตามว่าเป็นการ "สุ่ม" หรือ "ค้นหา"
    const prompt = query 
        ? `ช่วยแนะนำ "เมนูอาหารสุขภาพ" ที่เกี่ยวข้องกับ "${query}" มา 5 เมนู โดยแต่ละเมนูบอกชื่อ, สารอาหารเด่น, และเหตุผลสั้นๆ (ตอบเป็นภาษาไทยในรูปแบบ JSON Array เท่านั้น: [{"name":"..","nutrients":"..","reason":".."}])`
        : `ช่วยแนะนำ "เมนูอาหารสุขภาพ" มา 5 เมนู โดยแต่ละเมนูบอกชื่อ, สารอาหารเด่น, และเหตุผลสั้นๆ (ตอบเป็นภาษาไทยในรูปแบบ JSON Array เท่านั้น: [{"name":"..","nutrients":"..","reason":".."}])`;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        const data = await response.json();
        if (data.error) throw new Error(data.error.message);

        const aiResponseText = data.candidates[0].content.parts[0].text;
        const jsonMatch = aiResponseText.match(/\[[\s\S]*\]/);
        if (!jsonMatch) throw new Error("AI ตอบกลับมาผิดรูปแบบ (ไม่พบ JSON)");

        const foodList = JSON.parse(jsonMatch[0]);

        // แสดงผล Card อาหาร
        container.innerHTML = '';
        foodList.forEach((food, i) => {
            container.innerHTML += `
                <div class="food-card animate-pop" style="animation-delay: ${i*0.1}s">
                    <h3>🥗 ${food.name}</h3>
                    <p><strong>💪 เด่น:</strong> ${food.nutrients}</p>
                    <p><strong>💡 ทำไมดี:</strong> ${food.reason}</p>
                </div>
            `;
        });
    } catch (e) {
        console.error("AI Error:", e);
        container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: red;">❌ เกิดข้อผิดพลาด: ${e.message}</p>`;
    }
}

// ฟังก์ชันสำหรับ "ปุ่มสุ่ม" หรือตอนเริ่มโหลดหน้าเว็บ
async function getRandomMenu() {
    await fetchAndDisplayMenus();
}

// ฟังก์ชันใหม่สำหรับ "แถบค้นหาที่ Header"
async function searchFood() {
    const searchInput = document.getElementById('header-food-search');
    const query = searchInput ? searchInput.value.trim() : "";

    if (!query) {
        alert("กรุณาพิมพ์เมนูที่ต้องการค้นหาก่อนนะครับ");
        return;
    }

    // เมื่อค้นหา ให้เปลี่ยนหน้าไปที่หน้าแรก (หน้าแสดงอาหาร) เสมอ
    showPage('home'); 
    await fetchAndDisplayMenus(query);
}

// ==========================================
// 4. ระบบคำนวณ BMI
// ==========================================
async function calculateBMI() {
    const w = document.getElementById('weight').value;
    const h = document.getElementById('height').value;
    const resDiv = document.getElementById('bmi-result');

    if (!w || !h) {
        alert("กรุณากรอกข้อมูลให้ครบครับ");
        return;
    }

    const bmi = (w / ((h/100)**2)).toFixed(2);
    resDiv.innerHTML = `<p class="loading">🤖 AI กำลังวิเคราะห์เมนูสำหรับ BMI ${bmi}...</p>`;

    const prompt = `ฉันมี BMI ${bmi} ช่วยแนะนำเมนูอาหารสุขภาพ 1 เมนูที่เหมาะกับฉันที่สุด และบอกเหตุผล (ตอบภาษาไทยสั้นๆ ไม่เกิน 2 บรรทัด)`;
    
    try {
        const resp = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });
        const data = await resp.json();
        if (data.error) throw new Error(data.error.message);

        const aiAdvice = data.candidates[0].content.parts[0].text;
        resDiv.innerHTML = `
            <div style="margin-top:20px; padding:15px; background:#c8e6c9; border-radius:10px; border-left: 5px solid #689f38;">
                <strong>ผลลัพธ์ BMI: ${bmi}</strong><br>
                <p style="margin-top:10px;">👩‍⚕️ AI แนะนำ: ${aiAdvice}</p>
            </div>`;
    } catch (e) { 
        resDiv.innerHTML = `<p style="color:red;">เกิดข้อผิดพลาด: ${e.message}</p>`; 
    }
}

// ==========================================
// 5. ระบบบันทึกข้อมูลเข้า Google Sheets
// ==========================================
async function handleLogin() {
    const user = document.getElementById('login-user').value;
    const pass = document.getElementById('login-pass').value;

    if (!user || !pass) return alert("กรุณากรอกข้อมูล");

    const payload = { username: user, password: pass };

    try {
        await fetch(SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', 
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        alert("บันทึกข้อมูลเรียบร้อย!");
        localStorage.setItem('healthyAppUser', JSON.stringify({username: user}));
        location.reload(); 
    } catch (e) {
        alert("เกิดข้อผิดพลาด: " + e.message);
    }
}

// เริ่มต้นทำงานเมื่อโหลดหน้าเว็บ
window.onload = getRandomMenu;