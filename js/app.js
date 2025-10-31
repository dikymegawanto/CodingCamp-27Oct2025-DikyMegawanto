// js/app.js — hanya satu berkas JS sesuai instruksi
(function(){
  const STORAGE_KEY = 'codingcamp_todos_v1';
  const form = document.getElementById('todo-form');
  const textInput = document.getElementById('todo-text');
  const dateInput = document.getElementById('todo-date');
  const listEl = document.getElementById('todo-list');
  const emptyMsg = document.getElementById('empty-msg');
  const filterEl = document.getElementById('filter');
  const errorEl = document.getElementById('form-error');

  let todos = [];

  // Utilities
  function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
  function todayISO(){ return new Date().toISOString().split('T')[0]; }
  function load(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      todos = raw ? JSON.parse(raw) : [];
    }catch(e){ todos = []; }
  }
  function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); }

  function validate(text, date){
    if(!text || !text.trim()) return "To‑Do tidak boleh kosong.";
    if(text.trim().length < 3) return "To‑Do minimal 3 karakter.";
    if(!date) return "Tanggal harus dipilih.";
    const d = new Date(date);
    if(Number.isNaN(d.getTime())) return "Tanggal tidak valid.";
    return "";
  }

  function formatDate(iso){
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', { weekday: 'short', day:'2-digit', month:'short', year:'numeric' });
  }

  function isSameDay(aIso, bIso){
    return aIso === bIso;
  }

  function render(filter='all'){
    listEl.innerHTML = '';
    const now = todayISO();
    let filtered = todos.slice().sort((a,b)=> a.date.localeCompare(b.date));
    if(filter === 'today') filtered = filtered.filter(t=> isSameDay(t.date, now));
    if(filter === 'upcoming') filtered = filtered.filter(t=> t.date > now);
    if(filter === 'past') filtered = filtered.filter(t=> t.date < now);

    if(filtered.length === 0){
      emptyMsg.style.display = 'block';
    } else {
      emptyMsg.style.display = 'none';
    }

    filtered.forEach(item=>{
      const li = document.createElement('li');
      li.className = 'todo-item';
      li.setAttribute('data-id', item.id);

      li.innerHTML = `
        <div class="meta">
          <div class="txt">${escapeHtml(item.text)}</div>
          <div class="date">${formatDate(item.date)}</div>
        </div>
        <div class="controls">
          <button class="icon-btn toggle" title="Tandai selesai">${item.done ? '✅' : '⭕'}</button>
          <button class="icon-btn delete" title="Hapus">🗑️</button>
        </div>
      `;

      if(item.done){
        li.querySelector('.txt').style.textDecoration = 'line-through';
        li.querySelector('.txt').style.opacity = '0.7';
      }

      // toggle done
      li.querySelector('.toggle').addEventListener('click', ()=>{
        item.done = !item.done;
        save();
        render(filterEl.value);
      });

      // delete
      li.querySelector('.delete').addEventListener('click', ()=>{
        if(!confirm('Hapus item ini?')) return;
        todos = todos.filter(t=> t.id !== item.id);
        save();
        render(filterEl.value);
      });

      listEl.appendChild(li);
    });
  }

  function escapeHtml(str){
    return String(str)
      .replaceAll('&','&amp;')
      .replaceAll('<','&lt;')
      .replaceAll('>','&gt;')
      .replaceAll('"','&quot;')
      .replaceAll("'","&#39;");
  }

  // Init
  load();
  render();

  // Set min date to today to help users
  dateInput.min = todayISO();

  // Form submit
  form.addEventListener('submit', (ev)=>{
    ev.preventDefault();
    errorEl.textContent = '';
    const text = textInput.value;
    const date = dateInput.value;
    const err = validate(text, date);
    if(err){
      errorEl.textContent = err;
      return;
    }

    const newItem = { id: uid(), text: text.trim(), date, done: false };
    todos.push(newItem);
    save();
    form.reset();
    dateInput.min = todayISO();
    render(filterEl.value);
  });

  // Filter change
  filterEl.addEventListener('change', ()=> render(filterEl.value));

  // expose for debugging
  window.__TODOS = { get: ()=> todos.slice(), clear: ()=>{
    todos = []; save(); render();
  }};
})();
