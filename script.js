const SUPABASE_URL = 'https://ynclkrzwyifuiscznxwd.supabase.co', SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InluY2xrcnp3eWlmdWlzY3pueHdkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxMjQwMTUsImV4cCI6MjExMjcwMDAxNX0.bl1esjLahH8LCw5RU5Fo8Y2rjUvdG6J9RfZ2iNCTKWs';

const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CATS = ['All', 'Project', 'Dream', 'Idea', 'Goal'];
const pic = g => g.image ? `style="background-image:url('${g.image}')"` : '';
const day = s => String(s).slice(0, 10);
let me = null;
const name = () => me.user_metadata.username || me.email.split('@')[0];

async function weather() {
    let w = 'cloudy';
    try {
        const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=37.57&longitude=126.98&current=weather_code');
        const c = (await r.json()).current.weather_code;
        if (c <= 1) w = 'sunny'; else if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95) w = 'rainy';
    } catch { }
    document.body.style.backgroundImage = `linear-gradient(rgba(10,12,14,.72),rgba(10,12,14,.72)),url(images/bg-${w}.jpg)`;
    const el = $('#weather');
    if (el) el.textContent = { sunny: '화창한 무덤', rainy: '비 오는 무덤', cloudy: '흐린 무덤' }[w];
}

async function auth() {
    try { me = (await db.auth.getSession()).data.session?.user || null } catch { me = null }
    const a = $('#auth');
    if (!a) return;
    a.style.cssText = 'display:flex;gap:24px';
    a.innerHTML = me ? `<a href="#" id="out">Logout (${esc(name())})</a>` : '<a href="login.html">Login / Sign Up</a>';
    if (me) $('#out').onclick = async e => { e.preventDefault(); await db.auth.signOut(); location.href = 'index.html' };
}

function login() {
    const go = async fn => {
        const email = $('#email').value.trim(), password = $('#pw').value;
        const { error } = await fn(email, password);
        error ? alert(error.message) : location.href = 'index.html';
    };
    $('#in').onclick = () => go((email, password) => db.auth.signInWithPassword({ email, password }));
    $('#su').onclick = () => go((email, password) => db.auth.signUp({ email, password, options: { data: { username: $('#name').value.trim() || email.split('@')[0] } } }));
}

async function home() {
    let cat = 'All', q = '';
    const mine = new URLSearchParams(location.search).get('mine');
    if (mine && !me) { location.href = 'login.html'; return }
    let qb = db.from('graves').select('*').order('created_at', { ascending: false });
    if (mine) qb = qb.eq('user_id', me.id);
    const { data, error } = await qb;
    if (mine) { $('main>h2').textContent = 'My Graveyard'; $('.sub').textContent = '내가 묻은 꿈과 프로젝트'; }
    if (error) { $('#grid').innerHTML = `<p class="empty">무덤을 불러오지 못했어요: ${esc(error.message)}</p>`; return }
    const draw = () => {
        const list = data.filter(g => (cat === 'All' || g.category === cat) && ((g.title || '') + (g.description || '')).toLowerCase().includes(q));
        $('#grid').innerHTML = list.length ? list.map(g => `<a class="card" href="grave.html?id=${g.id}"><div class="pic" ${pic(g)}>${g.image ? '' : '✝'}</div><h3>${esc(g.title)}</h3><div class="cat">${esc(g.category)}</div><p style="font-family:'Noto Serif KR',serif;font-style:italic;color:var(--moss)">${esc(g.epitaph)}</p><small>Buried ${esc(day(g.burial_date).slice(0, 4))}, by ${esc(g.author)}</small></a>`).join('') : '<p class="empty">아직 묻힌 꿈이 없어요. 첫 무덤을 만들어 보세요.</p>';
    };
    $('#filters').innerHTML = CATS.map(c => `<button class="${c === 'All' ? 'on' : ''}">${c === 'All' ? 'All Graves' : c + 's'}</button>`).join('');
    document.querySelectorAll('#filters button').forEach((b, i) => b.onclick = () => { cat = CATS[i]; document.querySelectorAll('#filters button').forEach(x => x.classList.remove('on')); b.classList.add('on'); draw() });
    $('#q').oninput = e => { q = e.target.value.trim().toLowerCase(); draw() };
    draw();
}

const shrink = f => new Promise(res => {
    const im = new Image();
    im.onload = () => { const s = Math.min(1, 480 / im.width), c = document.createElement('canvas'); c.width = im.width * s; c.height = im.height * s; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .7)) };
    im.src = URL.createObjectURL(f);
});

const opts = (a, b, v) => { let o = ''; for (let i = a; i <= b; i++)o += `<option value="${i}"${i === v ? ' selected' : ''}>${i}</option>`; return o };
function dateInit(d) {
    const [y, m, dd] = d.split('-').map(Number);
    $('#yy').innerHTML = opts(1980, new Date().getFullYear() + 1, y);
    $('#mm').innerHTML = opts(1, 12, m);
    const last = () => new Date($('#yy').value, $('#mm').value, 0).getDate();
    const fill = v => { $('#dd').innerHTML = opts(1, last(), Math.min(v, last())) };
    fill(dd);
    $('#yy').onchange = $('#mm').onchange = () => fill(Number($('#dd').value));
}
const getDate = () => [$('#yy').value, $('#mm').value.padStart(2, '0'), $('#dd').value.padStart(2, '0')].join('-');

async function create() {
    if (!me) { alert('무덤을 만들려면 로그인이 필요해요.'); location.href = 'login.html'; return }
    const eid = Number(new URLSearchParams(location.search).get('edit')) || 0;
    let g = null, img = '';
    if (eid) {
        g = (await db.from('graves').select('*').eq('id', eid).maybeSingle()).data;
        if (!g || g.user_id !== me.id) { alert('수정할 수 없는 무덤이에요.'); location.href = 'index.html'; return }
        img = g.image || '';
        $('#ttl').textContent = 'Edit Grave'; $('#sub').textContent = '수정 저장';
        $('#title').value = g.title; $('#category').value = g.category; $('#desc').value = g.description || ''; $('#epitaph').value = g.epitaph || '';
    }
    dateInit(g ? g.burial_date : new Date().toLocaleDateString('sv'));
    $('#image').onchange = async e => { const f = e.target.files[0]; if (f) img = await shrink(f) };
    $('#form').onsubmit = async e => {
        e.preventDefault();
        const row = { title: $('#title').value.trim(), category: $('#category').value, description: $('#desc').value.trim(), epitaph: $('#epitaph').value.trim(), image: img, burial_date: getDate() };
        const { data, error } = eid ? await db.from('graves').update(row).eq('id', eid).select().single() : await db.from('graves').insert({ author: name(), ...row }).select().single();
        error ? alert('저장하지 못했어요: ' + error.message) : location.href = 'grave.html?id=' + data.id;
    };
}

async function grave() {
    const id = Number(new URLSearchParams(location.search).get('id'));
    const { data: g } = await db.from('graves').select('*').eq('id', id).maybeSingle();
    if (!g) { $('#box').innerHTML = '<h1>무덤을 찾을 수 없어요</h1><a class="btn" href="index.html">목록으로 돌아가기</a>'; return }
    document.title = g.title + ' - Digital Graveyard';
    const draw = async () => {
        const { data: cs } = await db.from('comments').select('*').eq('grave_id', id).order('created_at');
        const list = cs || [];
        $('#box').innerHTML = `<div style="text-align:right"><a class="btn" href="index.html" style="padding:4px 14px">닫기 ✕</a></div>${g.image ? `<img class="big" src="${g.image}" alt="">` : ''}<h1>${esc(g.title)}</h1><p class="meta">${esc(g.category)}, buried ${esc(day(g.burial_date))}, by ${esc(g.author)}</p><p style="margin-top:16px">${esc(g.description)}</p><p class="epitaph">${esc(g.epitaph)}</p>
  <h2 style="font-size:1.2rem">추모 메시지 (${list.length})</h2>
  ${list.map(c => `<div class="msg"><b>${esc(c.author)}</b><small>${esc(day(c.created_at))}</small><p>${esc(c.content)}</p></div>`).join('') || '<p class="meta">첫 추모 메시지를 남겨 주세요.</p>'}
  ${me ? `<form id="cf"><label for="cc">추모 메시지</label><textarea id="cc" rows="3" required maxlength="300"></textarea><div class="row"><button class="btn">메시지 남기기</button>${me.id === g.user_id ? `<a class="btn" href="create.html?edit=${id}">무덤 수정</a><button type="button" class="btn" id="del">무덤 삭제</button>` : ''}</div></form>` : '<p class="meta" style="margin-top:16px"><a href="login.html" style="color:var(--moss)">로그인</a>하면 추모 메시지를 남길 수 있어요.</p>'}`;
        if (!me) return;
        $('#cf').onsubmit = async e => { e.preventDefault(); const { error } = await db.from('comments').insert({ grave_id: id, author: name(), content: $('#cc').value.trim() }); error ? alert(error.message) : draw() };
        const d = $('#del');
        if (d) d.onclick = async () => { if (confirm('이 무덤을 삭제할까요?')) { await db.from('graves').delete().eq('id', id); location.href = 'index.html' } };
    };
    draw();
}

weather();
auth().then(() => ({ home, create, grave, login })[document.body.dataset.page]());