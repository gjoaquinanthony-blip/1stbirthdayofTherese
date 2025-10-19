// Frontend logic: fetch current attendees, add new entries, and listen for realtime updates
const socket = io();

const listEl = document.getElementById('list');
const countEl = document.getElementById('count');
const form = document.getElementById('attendeeForm');

function renderList(items){
  listEl.innerHTML = '';
  items.slice().reverse().forEach(it => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${escapeHtml(it.name)}</strong>
      <div class="attendee-meta">${escapeHtml(it.relation || '')} ${it.relation? '•' : ''} ${new Date(it.timestamp).toLocaleString()}</div>
      ${it.note ? '<div class="attendee-meta">Note: ' + escapeHtml(it.note) + '</div>' : ''}`;
    listEl.appendChild(li);
  });
  countEl.textContent = 'Total: ' + items.length;
}

function fetchAttendees(){
  fetch('/api/attendees').then(r=>r.json()).then(data=>{
    window.currentAttendees = data || [];
    renderList(window.currentAttendees);
  }).catch(err=>{
    console.error('Failed to load attendees', err);
  });
}

form.addEventListener('submit', function(e){
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const relation = document.getElementById('relation').value.trim();
  const note = document.getElementById('note').value.trim();
  if(!name) return alert('Please enter a name');
  // POST to API
  fetch('/api/attendees', {
    method:'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({ name, relation, note })
  }).then(r=>r.json()).then(res=>{
    if(res && res.success){
      // clear form but keep previous entries
      form.reset();
      // the server will emit 'attendee_added' which will update list
    } else {
      alert('Could not add attendee: ' + (res.error || 'Unknown error'));
    }
  }).catch(err=>{
    console.error(err);
    alert('Failed to add attendee (network error).');
  });
});

// Realtime updates
socket.on('connect', () => {
  console.log('connected to server');
});
socket.on('initial_attendees', (data) => {
  window.currentAttendees = data || [];
  renderList(window.currentAttendees);
});
socket.on('attendee_added', (entry) => {
  window.currentAttendees = window.currentAttendees || [];
  window.currentAttendees.push(entry);
  renderList(window.currentAttendees);
});

// basic escaping
function escapeHtml(s){
  return String(s || '').replace(/[&<>"']/g, function(m){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[m];
  });
}

// initial fetch (in case socket missed)
fetchAttendees();