let lists = JSON.parse(localStorage.getItem('myLists')) || [];

function loadDatalist() {
    const dl = document.getElementById('existing-categories-list');
    if (!dl) return;
    
    // הגנה: בודק ש-l.category קיים לפני שמשתמש בו
    const unique = [...new Set(lists.map(l => l.category || ""))]; 
    dl.innerHTML = "";
    
    unique.forEach(u => {
        if (u) { // רק אם יש שם לקטגוריה
            const opt = document.createElement('option');
            opt.value = u;
            dl.appendChild(opt);
        }
    });
}

window.openWorkboard = () => {
    const val = document.getElementById('list-category').value.trim();
    if (!val) return alert("אנא בחר קטגוריה לרשימות");
    
    document.getElementById('step-1').classList.add('hidden');
    document.getElementById('workboard').classList.remove('hidden');
    document.getElementById('boardTitle').innerText = "קטגוריה: " + val;
    renderAddPageTable(val);
};

window.openAddListForm = () => {
    document.getElementById('editingId').value = "";
    document.getElementById('listName').value = "";
    document.getElementById('listPriority').value = "חשוב"; 
    document.getElementById('listStatus').value = "פעיל"; 

    // הגנה: מוודא שיש ערך בתיבת הקטגוריה
    const currentCat = document.getElementById('list-category').value || "כללי";
    document.getElementById('displayCategory').innerText = currentCat;
    
    document.getElementById('workboard').classList.add('hidden');
    document.getElementById('step-2').classList.remove('hidden');
    document.getElementById('formTitle').innerText = "הוספת רשימה חדשה";
};

window.saveList = () => {
    const category = document.getElementById('list-category').value.trim();
    const nameInput = document.getElementById('listName');
    const nameVal = nameInput.value.trim();
    const editId = document.getElementById('editingId').value;

    if (!nameVal) return alert("הזן שם לרשימה");

    if (editId) {
        const idx = lists.findIndex(l => l.id === editId);
        if (idx > -1) {
            lists[idx] = { 
                ...lists[idx], 
                name: nameVal, 
                priority: document.getElementById('listPriority').value, 
                status: document.getElementById('listStatus').value 
            };
        }
    } else {
        lists.push({ 
            id: Date.now().toString(), 
            category: category, 
            name: nameVal, 
            priority: document.getElementById('listPriority').value, 
            status: document.getElementById('listStatus').value 
        });
    }

    localStorage.setItem('myLists', JSON.stringify(lists));
    alert("הרשימה נשמרה!");
    renderAddPageTable(category);
    nameInput.value = ""; 
    closeForm(); 
};

function renderAddPageTable(category) {
    const tbody = document.getElementById('preview-tbody');
    if (!tbody) return;
    
    const filtered = lists.filter(l => l.category === category);
    tbody.innerHTML = "";
    
    filtered.forEach(l => {
        const tr = document.createElement('tr');
        
        // כאן התיקון הגדול: השימוש ב- || מונע את הופעת המילה undefined
        const safeName = l.name || "-";
        const safePriority = l.priority || "רגיל";
        const safeStatus = l.status || "פעיל";

        tr.innerHTML = `
            <td>${safeName}</td>
            <td>${safePriority}</td>
            <td>${safeStatus}</td>
            <td>
                <button class="ghost" style="color:blue;" onclick="prepareEdit('${l.id}')">ערוך</button>
                <button class="ghost" style="color:red; margin-right:5px;" onclick="deleteList('${l.id}')">מחק</button>
            </td>`;
        tbody.appendChild(tr);
    });
}

window.deleteList = (id) => {
    if (!confirm("למחוק את הרשימה?")) return;
    const currentCategory = document.getElementById('list-category').value;
    lists = lists.filter(l => l.id !== id);
    localStorage.setItem('myLists', JSON.stringify(lists));
    renderAddPageTable(currentCategory);
};

window.prepareEdit = (id) => {
    const l = lists.find(x => x.id === id);
    if (!l) return; 

    document.getElementById('editingId').value = l.id;
    document.getElementById('listName').value = l.name || "";
    document.getElementById('listPriority').value = l.priority || "חשוב";
    document.getElementById('listStatus').value = l.status || "פעיל";
    
    document.getElementById('formTitle').innerText = "עריכת רשימה";
    document.getElementById('workboard').classList.add('hidden');
    document.getElementById('step-2').classList.remove('hidden');
};

window.backToStep1 = () => location.reload();
window.onload = loadDatalist;