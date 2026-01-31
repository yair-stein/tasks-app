let myNotes = JSON.parse(localStorage.getItem('myNotes')) || [];

function loadDatalist() {
    const dl = document.getElementById('existing-notes-list');
    if (!dl) return;
    const unique = [...new Set(myNotes.map(n => n.subject))];
    dl.innerHTML = "";
    unique.forEach(u => {
        const opt = document.createElement('option');
        opt.value = u;
        dl.appendChild(opt);
    });
}

window.openWorkboard = () => {
    const subject = document.getElementById('note-subject').value.trim();
    if (!subject) return alert("אנא בחר נושא למחברת");

    document.getElementById('step-1').classList.add('hidden');
    document.getElementById('workboard').classList.remove('hidden');
    document.getElementById('boardTitle').innerText = "מחברת: " + subject;
    
    renderNotesGrid(subject);
};

window.openAddNoteForm = () => {
    // איפוס
    document.getElementById('editingId').value = "";
    document.getElementById('noteContent').value = "";
    
    // עדכון כותרת
    document.getElementById('displaySubject').innerText = document.getElementById('note-subject').value;
    
    // החלפת מסכים
    document.getElementById('workboard').classList.add('hidden');
    document.getElementById('step-2').classList.remove('hidden');
    document.getElementById('noteContent').focus();
};

window.saveNote = () => {
    const subject = document.getElementById('note-subject').value;
    const content = document.getElementById('noteContent').value.trim();
    const color = document.querySelector('input[name="noteColor"]:checked').value;
    const editId = document.getElementById('editingId').value;

    if (!content) return alert("הפתק ריק...");

    const now = new Date();
    const dateStr = now.toLocaleDateString('he-IL') + ' ' + now.toLocaleTimeString('he-IL', {hour:'2-digit', minute:'2-digit'});

    if (editId) {
        // עריכה
        const idx = myNotes.findIndex(n => n.id === editId);
        myNotes[idx] = { 
            ...myNotes[idx], 
            content: content, 
            color: color,
            date: dateStr // מעדכן תאריך בעריכה
        };
    } else {
        // חדש
        myNotes.push({
            id: Date.now().toString(),
            subject: subject,
            content: content,
            color: color,
            date: dateStr
        });
    }

    localStorage.setItem('myNotes', JSON.stringify(myNotes));
    
    renderNotesGrid(subject);
    closeForm();
};

function renderNotesGrid(subject) {
    const container = document.getElementById('notes-container');
    container.innerHTML = "";
    
    const filtered = myNotes.filter(n => n.subject === subject);

    if (filtered.length === 0) {
        container.innerHTML = "<p style='grid-column:1/-1; text-align:center; color:#94a3b8; margin-top:20px;'>המחברת ריקה... 📝</p>";
        return;
    }

    // הופך את הסדר (חדש למעלה)
    filtered.reverse().forEach(note => {
        const div = document.createElement('div');
        div.className = 'note-square';
        // צבע רקע לפי בחירה
        div.style.backgroundColor = note.color; 
        
        div.innerHTML = `
            <div class="note-date">${note.date}</div>
            <div class="note-text">${note.content}</div>
            <button class="delete-btn-note" onclick="deleteNote('${note.id}')" title="מחק">🗑️</button>
            <button style="position:absolute; bottom:10px; right:10px; background:none; border:none; cursor:pointer; font-size:1.2rem; opacity:0.5;" onclick="prepareEditNote('${note.id}')" title="ערוך">✏️</button>
        `;
        container.appendChild(div);
    });
}

window.deleteNote = (id) => {
    if(!confirm("למחוק את הפתק?")) return;
    const currentSubject = document.getElementById('note-subject').value;
    
    myNotes = myNotes.filter(n => n.id !== id);
    localStorage.setItem('myNotes', JSON.stringify(myNotes));
    
    renderNotesGrid(currentSubject);
};

window.prepareEditNote = (id) => {
    const n = myNotes.find(x => x.id === id);
    document.getElementById('editingId').value = n.id;
    document.getElementById('noteContent').value = n.content;
    
    // בחירת הצבע ברדיו
    const radios = document.getElementsByName('noteColor');
    for(let r of radios) {
        if(r.value === n.color) r.checked = true;
    }

    document.getElementById('workboard').classList.add('hidden');
    document.getElementById('step-2').classList.remove('hidden');
};

window.backToStep1 = () => location.reload();
window.onload = loadDatalist;