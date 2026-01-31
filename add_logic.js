let tasks = JSON.parse(localStorage.getItem('myTasks')) || [];

function loadDatalist() {
    const dl = document.getElementById('existing-types-list');
    if (!dl) return;
    const unique = [...new Set(tasks.map(t => t.type))];
    dl.innerHTML = "";
    unique.forEach(u => {
        const opt = document.createElement('option');
        opt.value = u;
        dl.appendChild(opt);
    });
}

window.openWorkboard = () => {
    const val = document.getElementById('task-type').value.trim();
    if (!val) return alert("אנא בחר רשימה");
    document.getElementById('step-1').classList.add('hidden');
    document.getElementById('workboard').classList.remove('hidden');
    document.getElementById('boardTitle').innerText = "רשימת: " + val;
    renderAddPageTable(val);
};

window.openAddTaskForm = () => {
    // 1. איפוס מזהה העריכה (כדי שהמערכת תדע שזו משימה חדשה ולא עריכה)
    document.getElementById('editingId').value = "";
    
    // 2. ניקוי שדות הטקסט (כותרת ותיאור)
    document.getElementById('title').value = "";
    document.getElementById('desc').value = ""; 
    
    // 3. איפוס תיבות הבחירה לערכי ברירת מחדל
    // שים לב: בדוק שהערך "3" קיים אצלך ב-HTML של החשיבות (אם לא, שנה ל-1 או 2)
    document.getElementById('priority').value = "3"; 
    document.getElementById('status').value = "ממתין"; 

    // 4. עדכון כותרת הטופס (שם הרשימה) והחלפת המסכים
    document.getElementById('displayType').innerText = document.getElementById('task-type').value;
    document.getElementById('workboard').classList.add('hidden');
    document.getElementById('step-2').classList.remove('hidden');
};

window.saveTask = () => {
    const type = document.getElementById('task-type').value.trim();
    const titleInput = document.getElementById('title');
    const titleVal = titleInput.value.trim();
    const editId = document.getElementById('editingId').value;

    if (!titleVal) return alert("הזן כותרת");

    if (editId) {
        const idx = tasks.findIndex(t => t.id === editId);
tasks[idx] = { 
    ...tasks[idx], 
    title: titleVal, 
    desc: document.getElementById('desc').value, // <--- הנה הוא כאן!
    priority: document.getElementById('priority').value, 
    status: document.getElementById('status').value 
};    } else {
        tasks.push({ id: Date.now().toString(), type, title: titleVal, desc: document.getElementById('desc').value, priority: document.getElementById('priority').value, status: document.getElementById('status').value });
    }

    localStorage.setItem('myTasks', JSON.stringify(tasks));
    alert("המשימה נשמרה בהצלחה!");
    renderAddPageTable(type);
    titleInput.value = ""; document.getElementById('desc').value = ""; titleInput.focus();
};

function renderAddPageTable(type) {
    const tbody = document.getElementById('preview-tbody');
    if (!tbody) return;
    
    const filtered = tasks.filter(t => t.type === type);
    tbody.innerHTML = "";
    
    filtered.forEach(t => {
        const tr = document.createElement('tr');
        // הוספת כפתור מחיקה לצד כפתור העריכה
        tr.innerHTML = `
            <td>${t.title}</td>
            <td>${t.desc || '-'}</td>
            <td>${t.priority}</td>
            <td>${t.status}</td>
            <td>
                <button class="ghost" style="color:blue;" onclick="prepareEdit('${t.id}')">ערוך</button>
                <button class="ghost" style="color:red; margin-right:5px;" onclick="deleteTask('${t.id}')">מחק</button>
            </td>`;
        tbody.appendChild(tr);
    });
}
/**
 * מחיקת משימה בודדת לפי מזהה (ID)
 */
window.deleteTask = (id) => {
    // בקשת אישור מהמשתמש לפני המחיקה
    if (!confirm("האם אתה בטוח שברצונך למחוק את המשימה הזו?")) return;

    // שמירת סוג הרשימה הנוכחית כדי לרענן את הטבלה בסוף
    const currentType = document.getElementById('task-type').value;

    // סינון המשימות - השארת כל המשימות חוץ מזו שברצוננו למחוק
    tasks = tasks.filter(t => t.id !== id);

    // עדכון ה-LocalStorage
    localStorage.setItem('myTasks', JSON.stringify(tasks));

    // רענון הטבלה בלוח העבודה
    renderAddPageTable(currentType);
    
    // הצגת התראה על מחיקה מוצלחת
    alert("המשימה נמחקה בהצלחה");
};

window.prepareEdit = (id) => {
    const t = tasks.find(x => x.id === id);
    
    // 1. מילוי מזהה
    document.getElementById('editingId').value = t.id;
    
    // 2. מילוי הכותרת
    document.getElementById('title').value = t.title;
    
    // 3. מילוי התיאור (החלק שהיה חסר!)
    document.getElementById('desc').value = t.desc || ""; // אם אין תיאור, שים ריק
    
    // 4. מילוי חשיבות וסטטוס (כדי שלא יתאפסו לברירת מחדל)
    document.getElementById('priority').value = t.priority;
    document.getElementById('status').value = t.status;

    // 5. מעבר מסך
    document.getElementById('workboard').classList.add('hidden');
    document.getElementById('step-2').classList.remove('hidden');
};

window.backToStep1 = () => location.reload();
window.onload = loadDatalist;