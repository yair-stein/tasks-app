let myLists = JSON.parse(localStorage.getItem('myLists')) || [];
let currentCategory = "";

// 1. יצירת כפתורי הקטגוריות למעלה
function renderCategoryButtons() {
    const container = document.getElementById('category-chips');
    if (!container) return;
    
    const unique = [...new Set(myLists.map(l => l.category))];
    
    container.innerHTML = "";
    
    if (unique.length === 0) {
        container.innerHTML = "<p style='color:#94a3b8;'>אין רשימות עדיין. צור אחת חדשה!</p>";
        return;
    }

    unique.forEach(cat => {
        if (!cat) return;
        const btn = document.createElement('button');
        btn.className = 'chip'; 
        btn.innerText = cat;
        btn.onclick = () => loadBoardForView(cat);
        container.appendChild(btn);
    });
}

// 2. טעינת הלוח לקטגוריה ספציפית
window.loadBoardForView = (category) => {
    currentCategory = category;
    const tbody = document.getElementById('lists-tbody');
    
    document.getElementById('view-board').classList.remove('hidden');
    document.getElementById('active-category-name').innerText = "קטגוריה: " + category;
    
    tbody.innerHTML = "";

    let filtered = myLists.filter(l => l.category === category);

    // סטטיסטיקה
    const total = filtered.length;
    const completed = filtered.filter(l => l.status === "הושלם").length;
    document.getElementById('list-stats').innerText = `סה"כ רשימות: ${total} | הושלמו: ${completed}`;

    // בניית הטבלה
    filtered.forEach(list => {
        const tr = document.createElement('tr');
        if (list.status === "הושלם") tr.classList.add('task-done');

        let priorityClass = list.priority === 'חשוב' ? 'status-progress' : 'status-pending';

        tr.innerHTML = `
            <td>
                <input type="checkbox" ${list.status === "הושלם" ? 'checked' : ''} onclick="toggleListStatus('${list.id}')">
            </td>
            <td><strong>${list.name}</strong></td>
            <td><span class="status-badge ${priorityClass}">${list.priority}</span></td>
            <td><span class="status-badge">${list.status}</span></td>
            <td>
                <button class="btn-action" style="font-size: 0.9rem; width: auto;" onclick="toggleListStatus('${list.id}')">שנה סטטוס</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
};

// פונקציה להחלפת סטטוס (משמשת גם לצ'קבוקס וגם לכפתור)
window.toggleListStatus = (id) => {
    const list = myLists.find(l => l.id === id);
    if (list.status === "הושלם") {
        list.status = "ממתין"; 
    } else {
        list.status = "הושלם";
    }
    localStorage.setItem('myLists', JSON.stringify(myLists));
    loadBoardForView(currentCategory);
};

// --- פעולות סרגל הכלים ---

window.resetAllLists = () => {
    if(!confirm("להחזיר את כל הרשימות בקטגוריה זו לסטטוס פעיל?")) return;
    myLists.forEach(l => {
        if(l.category === currentCategory) l.status = "ממתין";
    });
    localStorage.setItem('myLists', JSON.stringify(myLists));
    loadBoardForView(currentCategory);
};

window.deleteCompletedLists = () => {
    if (!confirm("למחוק את כל הרשימות שהושלמו בקטגוריה זו?")) return;
    myLists = myLists.filter(l => l.category !== currentCategory || l.status !== "הושלם");
    localStorage.setItem('myLists', JSON.stringify(myLists));
    loadBoardForView(currentCategory);
};

window.deleteActiveLists = () => {
    if (!confirm("למחוק את כל הרשימות הפעילות בקטגוריה זו?")) return;
    myLists = myLists.filter(l => l.category !== currentCategory || l.status === "הושלם");
    localStorage.setItem('myLists', JSON.stringify(myLists));
    loadBoardForView(currentCategory);
};

window.onload = renderCategoryButtons;