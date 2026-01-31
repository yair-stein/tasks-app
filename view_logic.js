// טעינת המשימות מהזיכרון (LocalStorage) או יצירת מערך ריק אם אין כלום
let tasks = JSON.parse(localStorage.getItem('myTasks')) || [];
let currentCategory = "";

// רשימת ציטוטים רנדומליים
const quotes = [
    "To be, or not to be: that is the question. (Hamlet)",
    "All the world's a stage, and all the men and women merely players. (As You Like It)",
    "Love all, trust a few, do wrong to none. (All's Well That Ends Well)",
    "All that glitters is not gold. (The Merchant of Venice)"
];

// פונקציה ליצירת כפתורי הקטגוריות בחלק העליון
function renderCategoryButtons() {
    const container = document.getElementById('category-chips');
    if (!container) return;
    
    // יצירת רשימה ייחודית של קטגוריות
    const unique = [...new Set(tasks.map(t => t.type))];
    container.innerHTML = "";
    
    unique.forEach(type => {
        const btn = document.createElement('button');
        btn.className = 'chip'; 
        btn.innerText = type;
        // בלחיצה - טען את הלוח עבור הקטגוריה הזו
        btn.onclick = () => loadBoardForView(type);
        container.appendChild(btn);
    });
}

// הפונקציה הראשית שטוענת את הטבלה
window.loadBoardForView = (type, sort = false) => {
    currentCategory = type;
    const tbody = document.getElementById('view-tbody');
    
    // הצגת הלוח והסתרת ההודעה הראשונית (אם הייתה)
    document.getElementById('view-board').classList.remove('hidden');
    document.getElementById('active-category-name').innerText = type;
    tbody.innerHTML = "";
    
    // סינון המשימות לפי הקטגוריה שנבחרה
    let filtered = tasks.filter(t => t.type === type);

    // --- חישוב והצגת סטטיסטיקה (התוספת החדשה) ---
    const total = filtered.length; // כמה משימות יש ברשימה הזו
    const completed = filtered.filter(t => t.status === "הושלם").length; // כמה מהן בסטטוס 'הושלם'
    const remaining = total - completed; // כמה נשארו
    
    const statsDiv = document.getElementById('task-stats');
    if (statsDiv) {
        // עדכון הטקסט בדף
        statsDiv.innerText = `סה"כ משימות: ${total} | הושלמו: ${completed} | נותרו: ${remaining}`;
    }
    // ---------------------------------------------

    // אם נלחץ כפתור המיון החכם
    if (sort) {
        const order = { "ממתין": 1, "בביצוע": 2, "הושלם": 3 };
        filtered.sort((a, b) => order[a.status] - order[b.status] || a.priority - b.priority);
    }

    // יצירת השורות בטבלה
    filtered.forEach(t => {
        const tr = document.createElement('tr');
        // אם המשימה הושלמה, נוסיף לה עיצוב של קו חוצה
        if (t.status === "הושלם") tr.classList.add('task-done');
        
        tr.innerHTML = `
            <td><input type="checkbox" ${t.status === "הושלם" ? 'checked' : ''} onclick="updateStatus('${t.id}', 'הושלם')"></td>
            <td>${t.title}</td>
            <td>${t.desc}</td>
            <td>${t.priority}</td>
            <td><span class="status-badge">${t.status}</span></td>
            <td>
                <button class="btn-action work" onclick="updateStatus('${t.id}', 'בביצוע')">בתהליך</button>
                <button class="btn-action done" onclick="updateStatus('${t.id}', 'הושלם')">בוצע</button>
            </td>`;
        tbody.appendChild(tr);
    });
};

// עדכון סטטוס משימה ושמירה בזיכרון
window.updateStatus = (id, status) => {
    const t = tasks.find(x => x.id === id);
    // לוגיקה לביטול סימון (אם לוחצים שוב על 'הושלם', זה חוזר ל'ממתין')
    t.status = (t.status === "הושלם" && status === "הושלם") ? "ממתין" : status;
    
    localStorage.setItem('myTasks', JSON.stringify(tasks));
    // טעינה מחדש של הלוח כדי לראות את השינויים והסטטיסטיקה המעודכנת
    loadBoardForView(currentCategory);
};

// פונקציות עזר לכפתורי הפעולה
window.applySmartSort = () => loadBoardForView(currentCategory, true);

window.deleteAllTasksInList = () => { 
    if(confirm("למחוק את כל המשימות ברשימה זו?")) { 
        tasks = tasks.filter(t => t.type !== currentCategory); 
        localStorage.setItem('myTasks', JSON.stringify(tasks)); 
        location.reload(); 
    }
};


window.resetAllToPending = () => { 
    tasks.forEach(t => { if(t.type === currentCategory) t.status = "ממתין"; }); 
    localStorage.setItem('myTasks', JSON.stringify(tasks)); 
    loadBoardForView(currentCategory); 
};
// מחיקת כל המשימות שהושלמו (רק ברשימה הנוכחית)
window.deleteCompletedTasks = () => {
    if (!confirm("האם למחוק את כל המשימות שסומנו כ'הושלם' ברשימה זו?")) return;
    
    // אנחנו משאירים משימה אם:
    // 1. היא שייכת לרשימה אחרת (לא הנוכחית)
    // או
    // 2. היא ברשימה הנוכחית אבל הסטטוס שלה הוא *לא* 'הושלם'
    tasks = tasks.filter(t => t.type !== currentCategory || t.status !== "הושלם");
    
    localStorage.setItem('myTasks', JSON.stringify(tasks));
    loadBoardForView(currentCategory);
};

// מחיקת כל המשימות שלא בוצעו (ממתין/בביצוע) ברשימה הנוכחית
window.deleteActiveTasks = () => {
    if (!confirm("האם למחוק את כל המשימות הפעילות (שלא הושלמו) ברשימה זו?")) return;

    // אנחנו משאירים משימה אם:
    // 1. היא שייכת לרשימה אחרת
    // או
    // 2. היא ברשימה הנוכחית והסטטוס שלה *כן* 'הושלם'
tasks = tasks.filter(t => t.type !== currentCategory || t.status === "הושלם" || t.status === "בביצוע");    
    localStorage.setItem('myTasks', JSON.stringify(tasks));
    loadBoardForView(currentCategory);
};

// בעת טעינת הדף
window.onload = () => {
    renderCategoryButtons();
    const q = document.getElementById('quote-text');
    if(q) q.innerText = quotes[Math.floor(Math.random()*quotes.length)];
};