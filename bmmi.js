const SHEET_URL = 'ใส่ลิงก์_CSV_ที่คุณคัดลอกมาจาก_Google_Sheets_ตรงนี้';

async function calculateAndRecommend() {
    const w = document.getElementById('weight').value;
    const h = document.getElementById('height').value;
    const a = document.getElementById('age').value;

    if(!w || !h || !a) return alert("กรุณากรอกข้อมูลให้ครบ");

    // คำนวณ BMR แบบง่าย (ชาย)
    const bmr = (10 * w) + (6.25 * h) - (5 * a) + 5;
    const targetPerMeal = Math.round(bmr / 3);

    // ดึงข้อมูลจาก Google Sheets
    const response = await fetch(SHEET_URL);
    const data = await response.text();
    const rows = data.split('\n').slice(1); // ตัดหัวตารางออก

    const foods = rows.map(row => {
        const cols = row.split(',');
        return { name: cols[1], cal: parseInt(cols[2]), protein: cols[3] };
    });

    // ค้นหาอาหารที่แคลอรีใกล้เคียงเป้าหมายมื้อนั้นๆ
    const suggestion = foods.find(f => f.cal <= targetPerMeal) || foods[0];

    document.getElementById('result').innerHTML = `
        <div class="food-card">
            <h3>เป้าหมายของคุณ: ${targetPerMeal} kcal / มื้อ</h3>
            <hr>
            <h4>เมนูแนะนำ: ${suggestion.name}</h4>
            <p>พลังงาน: ${suggestion.cal} kcal</p>
            <p>โปรตีน: ${suggestion.protein} g</p>
        </div>
    `;
}