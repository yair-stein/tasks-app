let myNotes = JSON.parse(localStorage.getItem('myNotes')) || [];
let currentSubject = "";

// יצירת כפתורי הסינון למעלה
function renderCategoryButtons() {
    const container = document.getElementById('category-chips');
    if (!container) return;
    
    const unique = [...new Set(myNotes.map(n => n.subject))];
    container.innerHTML = "";
    
    if(unique.length === 0) {
        container.innerHTML = "<p style='color:#94a3b8;'>אין פתקים בארכיון.</p>";
        return;
    }

    unique.forEach(sub => {
        const btn = document.createElement('button');
        btn.className = 'chip'; 
        btn.innerText = sub;
        btn.onclick = () => loadBoardForView(sub);
        container.appendChild(btn);
    });
}

// טעינת הפתקים למסך
window.loadBoardForView = (subject) => {
    currentSubject = subject;
    const container = document.getElementById('all-notes-container');
    
    // מעבר למצב צפייה (הסתרת עריכה אם פתוחה)
    document.getElementById('view-board').classList.remove('hidden');
    document.getElementById('edit-note-form').classList.add('hidden');
    
    document.getElementById('active-category-name').innerText = "נושא: " + subject;
    container.innerHTML = "";

    const filtered = myNotes.filter(n => n.subject === subject);
    document.getElementById('note-stats').innerText = `סה"כ פתקים: ${filtered.length}`;

    filtered.reverse().forEach(note => {
        const div = document.createElement('div');
        div.className = 'note-card-view';
        div.style.backgroundColor = note.color;
        
        div.innerHTML = `
            <div>
                <span class="note-tag">${note.date}</span>
                <div style="white-space: pre-wrap; color:white; font-size: 1.1rem;">${note.content}</div>
            </div>
            
            <button class="edit-btn" onclick="openEditMode('${note.id}')" title="ערוך פתק">✏️</button>
        `;
        container.appendChild(div);
    });
};

// --- לוגיקה של עריכה ---

window.openEditMode = (id) => {
    const note = myNotes.find(n => n.id === id);
    if (!note) return;

    // מילוי הטופס בנתונים הקיימים
    document.getElementById('edit-note-id').value = note.id;
    document.getElementById('edit-note-content').value = note.content;

    // בחירת הצבע הנכון
    const radios = document.getElementsByName('editColor');
    for (const r of radios) {
        if (r.value === note.color) r.checked = true;
    }

    // החלפת מסכים: הסתרת הלוח והצגת הטופס
    document.getElementById('view-board').classList.add('hidden');
    document.getElementById('edit-note-form').classList.remove('hidden');
};

window.saveEditedNote = () => {
    const id = document.getElementById('edit-note-id').value;
    const newContent = document.getElementById('edit-note-content').value.trim();
    const newColor = document.querySelector('input[name="editColor"]:checked').value;

    if (!newContent) return alert("הפתק לא יכול להיות ריק");

    // מציאת הפתק ועדכונו
    const idx = myNotes.findIndex(n => n.id === id);
    if (idx !== -1) {
        myNotes[idx].content = newContent;
        myNotes[idx].color = newColor;
        // אופציונלי: לעדכן תאריך לזמן העריכה
        // myNotes[idx].date = new Date().toLocaleDateString(); 
    }

    localStorage.setItem('myNotes', JSON.stringify(myNotes));
    
    // חזרה ללוח
    loadBoardForView(currentSubject);
};

window.cancelEdit = () => {
    // פשוט חוזרים ללוח בלי לשמור
    document.getElementById('edit-note-form').classList.add('hidden');
    document.getElementById('view-board').classList.remove('hidden');
};

window.onload = renderCategoryButtons;