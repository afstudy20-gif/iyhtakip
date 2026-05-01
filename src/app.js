const STORAGE_KEY = 'iyh-takip-v1';
const DAY = 24 * 60 * 60 * 1000;

const today = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

const uid = () => Math.random().toString(36).slice(2, 10);

const addDays = (dateString, days) => {
  const date = new Date(dateString);
  date.setDate(date.getDate() + Number(days || 0));
  return date.toISOString().slice(0, 10);
};

const fmt = (value) => {
  if (!value) return '-';
  return new Intl.DateTimeFormat('tr-TR').format(new Date(value));
};

const daysUntil = (value) => {
  if (!value) return Infinity;
  const target = new Date(value);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target - today()) / DAY);
};

const statusFor = (date) => {
  const days = daysUntil(date);
  if (days < 0) return { key: 'danger', label: 'Gecikmis' };
  if (days <= 30) return { key: 'warn', label: 'Yaklasiyor' };
  return { key: 'ok', label: 'Tamam' };
};

const initialPeople = [
  {
    id: uid(),
    name: 'Ayse Demir',
    tc: '12345678910',
    sicil: 'IYH-001',
    unit: 'Uretim',
    role: 'Makine operatoru',
    risk: 'Yuksek',
    startDate: '2022-03-14',
    phone: '0555 111 22 33',
    email: 'ayse.demir@example.com',
    notes: 'Gurultu ve kimyasal maruziyet takipte.',
    birthDate: '1995-06-10',
    smoking: true,
    illnesses: [
      { name: 'Astim', icdCode: 'J45.9' },
      { name: 'Diyabet', icdCode: 'E11.9' },
    ],
    vaccines: [
      { id: uid(), name: 'Tetanoz', dose: 'Rapel', date: '2025-09-10', nextDate: '2026-09-10', lot: 'TT-4821', note: '' },
      { id: uid(), name: 'Hepatit B', dose: '3. doz', date: '2024-11-21', nextDate: '2029-11-21', lot: 'HB-1097', note: 'Antikor kontrolu uygun' },
    ],
    checks: [
      { id: uid(), type: 'Periyodik muayene', date: '2025-05-20', period: 365, nextDate: '2026-05-20', result: 'Uygun', doctorNote: 'Yillik kontrol planlandi' },
      { id: uid(), type: 'Odyometri', date: '2025-04-08', period: 365, nextDate: '2026-04-08', result: 'Takip', doctorNote: 'KKD kullanimi guclendirilecek' },
    ],
  },
  {
    id: uid(),
    name: 'Mehmet Kaya',
    tc: '10987654321',
    sicil: 'IYH-002',
    unit: 'Depo',
    role: 'Forklift operatoru',
    risk: 'Orta',
    startDate: '2023-07-01',
    phone: '0555 444 55 66',
    email: 'mehmet.kaya@example.com',
    notes: 'Gece vardiyasi icin ek takip.',
    vaccines: [
      { id: uid(), name: 'Grip', dose: '2025', date: '2025-10-01', nextDate: '2026-10-01', lot: 'GR-7720', note: '' },
    ],
    checks: [
      { id: uid(), type: 'Goz muayenesi', date: '2025-11-12', period: 365, nextDate: '2026-11-12', result: 'Uygun', doctorNote: '' },
    ],
  },
];

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) && saved.length ? saved : initialPeople;
  } catch {
    return initialPeople;
  }
};

let people = load();
let selectedId = people[0]?.id || null;
let activeTab = 'overview';
let modal = null;
let showPassive = false;

const app = document.querySelector('#app');

const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(people));
const selectedPerson = () => people.find((person) => person.id === selectedId) || people[0] || null;

const allRecords = () =>
  people.flatMap((person) => [
    ...person.vaccines.map((item) => ({ ...item, person, kind: 'Asi', due: item.nextDate, label: item.name })),
    ...person.checks.map((item) => ({ ...item, person, kind: 'Kontrol', due: item.nextDate, label: item.type })),
  ]);

const filteredPeople = () => {
  const search = document.querySelector('#search')?.value?.toLocaleLowerCase('tr-TR') || '';
  const unit = document.querySelector('#unitFilter')?.value || '';
  const risk = document.querySelector('#riskFilter')?.value || '';
  // showPassive=true ise pasif listeyi gösteriyoruz.
  const kind = showPassive ? 'passive' : 'active';

  return people.filter((person) => {
    const haystack = [person.name, person.tc, person.sicil, person.unit, person.role].join(' ').toLocaleLowerCase('tr-TR');

    // recordState alanı eski kayıtlarda olmayabilir.
    // Eksikse varsayılan olarak ACTIVE kabul edilsin.
    const state = person.recordState || 'active';

    return state === kind && (!search || haystack.includes(search)) && (!unit || person.unit === unit) && (!risk || person.risk === risk);
  });
};

const uniqueOptions = (key) =>
  [...new Set(people.map((person) => person[key]).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'tr-TR'))
    .map((value) => `<option value="${value}">${value}</option>`)
    .join('');

const badge = (date) => {
  const status = statusFor(date);
  return `<span class="badge ${status.key}">${status.label}</span>`;
};

const AUTH_STORAGE_KEY = 'iyh-takip-auth-v1';
const AUTH_PASSWORD = '2026iyh';

const getRemembered = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY));
    return saved && saved.remembered === true;
  } catch {
    return false;
  }
};

const setRemembered = (remember) => {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ remembered: !!remember, at: Date.now() }));
};

let isAuthed = getRemembered();

const requireAuth = (onSuccess) => {
  if (isAuthed) return onSuccess();
  modal = { type: 'auth' };
};

const renderShell = () => {
  app.innerHTML = `
    <div class="app-shell">

      <aside class="sidebar">
        <div class="sidebar-head">
          <div class="brand-row">
            <h1>IYH Takip</h1>
            <span class="meta">${people.length} personel</span>
          </div>
          <div class="sidebar-actions">
            <button class="primary" data-action="person-new">Yeni Personel</button>
            <button class="active-toggle" data-action="show-active">Aktif Personel</button>
            <button class="active-toggle" data-action="show-passive">Pasif Personel</button>
            <!-- Pasif Listeyi Ac butonu kaldirildi -->
            <button data-action="backup">Tum Veriyi JSON Dışa Aktar</button>
            <button data-action="restore">Tum Veriyi JSON Olarak İçe Aktar</button>
            <button data-action="export-csv">Asilar+Kontroller CSV Cikart</button>
            <button data-action="import-csv">Excel/CSV'den Toplu Içe Aktar</button>
          </div>
        </div>
        <div class="search-row">
          <input id="search" type="search" placeholder="Personel, TC, sicil veya birim ara" />
          <div class="filter-grid">
            <select id="unitFilter">
              <option value="">Tum birimler</option>
              ${uniqueOptions('unit')}
            </select>
            <select id="riskFilter">
              <option value="">Tum riskler</option>
              ${uniqueOptions('risk')}
            </select>
          </div>
        </div>
        <div class="person-list" id="personList"></div>
      </aside>
      <main class="main">
        <header class="main-header" id="mainHeader"></header>
        <nav class="tabs">
          <button class="tab ${activeTab === 'overview' ? 'active' : ''}" data-tab="overview">Ozet</button>
          <button class="tab ${activeTab === 'vaccines' ? 'active' : ''}" data-tab="vaccines">Asilar</button>
          <button class="tab ${activeTab === 'checks' ? 'active' : ''}" data-tab="checks">Kontroller</button>
          <button class="tab ${activeTab === 'notes' ? 'active' : ''}" data-tab="notes">Notlar</button>
        </nav>
        <section class="content" id="content"></section>
        <div class="status-line" id="statusLine"></div>
      </main>
    </div>
    <input class="hidden" id="restoreFile" type="file" accept="application/json" />
    <input class="hidden" id="importFile" type="file" accept=".csv,.json,text/csv,application/json" />
    <div class="modal-backdrop" id="modalRoot"></div>

    <div class="auth-hidden" id="authHidden"></div>
  `;

  bindStaticEvents();
  render();
};

const render = () => {
  const list = filteredPeople();
  if (!list.some((person) => person.id === selectedId)) selectedId = list[0]?.id || people[0]?.id || null;
  renderPersonList(list);
  renderHeader();
  renderContent();
  renderStatus();
  renderModal();
};

const renderPersonList = (list) => {
  const el = document.querySelector('#personList');
  if (!people.length) {
    el.innerHTML = '<div class="empty">Kayit yok.</div>';
    return;
  }

  if (!list.length) {
    el.innerHTML = '<div class="empty">Filtreye uygun personel bulunamadi.</div>';
    return;
  }

  el.innerHTML = `
    <table class="person-table">
      <thead>
        <tr><th>Ad Soyad</th><th>Birim</th><th>Risk</th><th>Durum</th></tr>
      </thead>
      <tbody>
        ${list
          .map((person) => {
            const nearest = nearestDue(person);
            return `
              <tr class="${person.id === selectedId ? 'active' : ''}" data-person="${person.id}">
                <td title="${person.tc}"><span class="person-name" data-person-card="${person.id}">${person.name}</span></td>
                <td>${person.unit || '-'}</td>
                <td>${person.risk || '-'}</td>
                <td>${nearest ? badge(nearest.due) : '<span class="badge ok">Tamam</span>'}</td>
              </tr>
            `;
          })
          .join('')}
      </tbody>
    </table>
  `;
};

const nearestDue = (person) =>
  [
    ...person.vaccines.map((item) => ({ due: item.nextDate })),
    ...person.checks.map((item) => ({ due: item.nextDate })),
  ]
    .filter((item) => item.due)
    .sort((a, b) => daysUntil(a.due) - daysUntil(b.due))[0];

const renderHeader = () => {
  const person = selectedPerson();
  const header = document.querySelector('#mainHeader');
  if (!person) {
    header.innerHTML = '<div class="title-block"><h2>Kayit yok</h2><p>Baslamak icin yeni personel ekleyin.</p></div>';
    return;
  }

  header.innerHTML = `
    <div class="title-block">
      <h2>${person.name}</h2>
      <p>${person.sicil || '-'} · ${person.unit || '-'} · ${person.role || '-'}</p>
    </div>
    <div class="toolbar">
      <button data-action="person-edit">Duzenle</button>
      <button class="danger" data-action="person-toggle-passive">Pasif'e al</button>
    </div>
  `;
};

const renderContent = () => {
  const person = selectedPerson();
  const content = document.querySelector('#content');
  if (!person) {
    content.innerHTML = '<div class="empty">Personel secili degil.</div>';
    return;
  }

  const views = {
    overview: () => renderOverview(person),
    vaccines: () => renderVaccines(person),
    checks: () => renderChecks(person),
    notes: () => renderNotes(person),
  };

  content.innerHTML = views[activeTab]();
};

const renderOverview = (person) => {
  const records = allRecords();
  const overdue = records.filter((item) => daysUntil(item.due) < 0).length;
  const soon = records.filter((item) => daysUntil(item.due) >= 0 && daysUntil(item.due) <= 30).length;
  const selectedOverdue = [...person.vaccines, ...person.checks].filter((item) => daysUntil(item.nextDate) < 0).length;
  const upcoming = allRecords()
    .filter((item) => item.due)
    .sort((a, b) => daysUntil(a.due) - daysUntil(b.due))
    .slice(0, 8);

  return `
    <div class="dashboard">
      <div class="stat"><span>Toplam Personel</span><strong>${people.length}</strong></div>
      <div class="stat"><span>Gecikmis Kayit</span><strong>${overdue}</strong></div>
      <div class="stat"><span>30 Gun Icinde</span><strong>${soon}</strong></div>
      <div class="stat"><span>Secili Gecikmis</span><strong>${selectedOverdue}</strong></div>
    </div>
    <div class="panel">
      <div class="panel-head">
        <h3>Yaklasan Isler</h3>
        <span class="note">Tarih durumlari bugune gore otomatik hesaplanir.</span>
      </div>
      ${renderDueTable(upcoming)}
    </div>
  `;
};

const renderDueTable = (items) => {
  if (!items.length) return '<div class="empty">Takip edilecek kayit yok.</div>';
  return `
    <table class="data-table">
      <thead>
        <tr><th>Personel</th><th>Tur</th><th>Kayit</th><th>Sonraki Tarih</th><th>Durum</th></tr>
      </thead>
      <tbody>
        ${items
          .map(
            (item) => `
              <tr>
                <td>${item.person.name}</td>
                <td>${item.kind}</td>
                <td>${item.label}</td>
                <td>${fmt(item.due)}</td>
                <td>${badge(item.due)}</td>
              </tr>
            `,
          )
          .join('')}
      </tbody>
    </table>
  `;
};

const renderVaccines = (person) => `
  <div class="panel">
    <div class="panel-head">
      <h3>Asi Kayitlari</h3>
      <button class="primary" data-action="vaccine-new">Asi Ekle</button>
    </div>
    ${renderVaccineTable(person)}
  </div>
`;

const renderVaccineTable = (person) => {
  if (!person.vaccines.length) return '<div class="empty">Asi kaydi yok.</div>';
  return `
    <table class="data-table">
      <thead>
        <tr><th>Asi</th><th>Doz</th><th>Uygulama</th><th>Sonraki</th><th>Parti</th><th>Durum</th><th></th></tr>
      </thead>
      <tbody>
        ${person.vaccines
          .map(
            (item) => `
              <tr>
                <td>${item.name}</td>
                <td>${item.dose || '-'}</td>
                <td>${fmt(item.date)}</td>
                <td>${fmt(item.nextDate)}</td>
                <td>${item.lot || '-'}</td>
                <td>${badge(item.nextDate)}</td>
                <td><button data-action="vaccine-edit" data-id="${item.id}">Duzenle</button></td>
              </tr>
            `,
          )
          .join('')}
      </tbody>
    </table>
  `;
};

const renderChecks = (person) => `
  <div class="panel">
    <div class="panel-head">
      <h3>Periyodik Kontroller</h3>
      <button class="primary" data-action="check-new">Kontrol Ekle</button>
    </div>
    ${renderCheckTable(person)}
  </div>
`;

const renderCheckTable = (person) => {
  if (!person.checks.length) return '<div class="empty">Kontrol kaydi yok.</div>';
  return `
    <table class="data-table">
      <thead>
        <tr><th>Tip</th><th>Son Tarih</th><th>Periyot</th><th>Sonraki</th><th>Sonuc</th><th>Durum</th><th></th></tr>
      </thead>
      <tbody>
        ${person.checks
          .map(
            (item) => `
              <tr>
                <td>${item.type}</td>
                <td>${fmt(item.date)}</td>
                <td>${item.period || '-'} gun</td>
                <td>${fmt(item.nextDate)}</td>
                <td>${item.result || '-'}</td>
                <td>${badge(item.nextDate)}</td>
                <td><button data-action="check-edit" data-id="${item.id}">Duzenle</button></td>
              </tr>
            `,
          )
          .join('')}
      </tbody>
    </table>
  `;
};

const renderNotes = (person) => `
  <div class="panel">
    <div class="panel-head">
      <h3>Personel Karti</h3>
      <button data-action="person-edit">Duzenle</button>
    </div>
    <div class="panel-body">
      <div class="grid-3">
        <label>TC Kimlik<input value="${person.tc || ''}" disabled /></label>
        <label>Sicil<input value="${person.sicil || ''}" disabled /></label>
        <label>Ise Giris<input value="${fmt(person.startDate)}" disabled /></label>
        <label>Telefon<input value="${person.phone || ''}" disabled /></label>
        <label>E-posta<input value="${person.email || ''}" disabled /></label>
        <label>Risk Grubu<input value="${person.risk || ''}" disabled /></label>
      </div>
      <p class="note">${person.notes || 'Not girilmemis.'}</p>
    </div>
  </div>
`;

const renderStatus = () => {
  const records = allRecords();
  const overdue = records.filter((item) => daysUntil(item.due) < 0).length;
  const soon = records.filter((item) => daysUntil(item.due) >= 0 && daysUntil(item.due) <= 30).length;
  document.querySelector('#statusLine').textContent = `${overdue} gecikmis, ${soon} yaklasan kayit · Veriler bu tarayicida saklanir`;
};

const renderModal = () => {
  const root = document.querySelector('#modalRoot');
  if (!modal) {
    root.className = 'modal-backdrop';
    root.innerHTML = '';
    return;
  }

  const templates = {
    person: personModal,
    'person-card': personCardModal,
    vaccine: vaccineModal,
    check: checkModal,
  };

  root.className = 'modal-backdrop open';
  root.innerHTML = templates[modal.type]();
};

const input = (name, label, value = '', type = 'text', extra = '') => `
  <label>${label}<input name="${name}" type="${type}" value="${value || ''}" ${extra} /></label>
`;

const personCardModal = () => {
  const person = modal.id ? people.find((item) => item.id === modal.id) : {};

  const birthDate = person.birthDate;
  const startDate = person.startDate;
  const finalControlDate = person.finalControlDate;
  const upcomingControlDate = person.upcomingControlDate || nearestDue(person)?.due;
  const upcomingStatus = upcomingControlDate ? statusFor(upcomingControlDate) : null;

  const smoking = person.smoking === undefined ? '' : person.smoking ? 'true' : 'false';
  const illnessRows = (person.illnesses || [])
    .map(
      (d, idx) => `
        <div class="ill-row">
          <input name="ill-name-${idx}" placeholder="Hastalik adi" value="${d.name || ''}" />
          <input name="ill-icd-${idx}" placeholder="ICD kodu" value="${d.icdCode || ''}" />
          <button type="button" class="danger" data-action="ill-remove" data-idx="${idx}">Sil</button>
        </div>
      `,
    )
    .join('');

  return `
    <form class="modal" data-form="person-card">
      <div class="modal-head">
        <h3>Personel Kimlik Kartı</h3>
        <button type="button" data-action="modal-close">Kapat</button>
      </div>

      <div class="modal-body">
        <div class="grid-3">
          <label>Doğum Tarihi<input name="birthDate" value="${birthDate ? birthDate : ''}" type="date" /></label>
          <label>İşe Giriş<input name="startDate" value="${startDate ? startDate : ''}" type="date" /></label>
          <label>Son Kontrol<input name="finalControlDate" value="${finalControlDate ? finalControlDate : ''}" type="date" /></label>
          <label>Güncel/Ulaşan Kontrol<input value="${fmt(upcomingControlDate)}" disabled /></label>
          <label>Durum<input value="${upcomingStatus ? upcomingStatus.label : '-'}" disabled /></label>
          <label>Ad Soyad<input value="${person.name || ''}" disabled /></label>
        </div>

        <div style="margin-top:1rem">
          <div class="grid-2">
            <div>
              <div class="section-title">Sigara</div>
              <label style="margin-top:0.5rem">İçiyor mu?
                <select name="smoking">
                  <option value="" ${person.smoking === undefined ? 'selected' : ''}>-</option>
                  <option value="true" ${person.smoking === true ? 'selected' : ''}>İçiyor</option>
                  <option value="false" ${person.smoking === false ? 'selected' : ''}>İçmiyor</option>
                </select>
              </label>
            </div>
            <div>
              <div class="section-title">Hastalıklar</div>
              <div id="illnessBox" style="margin-top:0.5rem">
                ${illnessRows || '<div class="empty">Henüz hastalık eklenmedi.</div>'}
              </div>
              <div style="margin-top:0.6rem; display:flex; gap:0.5rem; align-items:center">
                <button type="button" class="primary" data-action="ill-add">Yeni Hastalık</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="modal-foot">
        <button type="button" data-action="modal-close">Vazgeç</button>
        <button class="primary" type="submit">Kaydet</button>
      </div>
    </form>
  `;
};

const personModal = () => {
  const person = modal.id ? people.find((item) => item.id === modal.id) : {};
  return `
    <form class="modal" data-form="person">
      <div class="modal-head"><h3>${person.id ? 'Personel Duzenle' : 'Yeni Personel'}</h3><button type="button" data-action="modal-close">Kapat</button></div>
      <div class="modal-body">
        <div class="grid-3">
          ${input('name', 'Ad Soyad', person.name, 'text', 'required')}
          ${input('tc', 'TC Kimlik', person.tc)}
          ${input('sicil', 'Sicil', person.sicil)}
          ${input('unit', 'Birim', person.unit, 'text', 'required')}
          ${input('role', 'Gorev', person.role)}
          ${input('risk', 'Risk Grubu', person.risk || 'Orta')}
          ${input('startDate', 'Ise Giris', person.startDate, 'date')}
          ${input('phone', 'Telefon', person.phone)}
          ${input('email', 'E-posta', person.email, 'email')}
        </div>
        <label style="margin-top:0.8rem">Notlar<textarea name="notes">${person.notes || ''}</textarea></label>
      </div>
      <div class="modal-foot">
        ${person.id ? '<button type="button" class="danger" data-action="person-delete">Sil</button>' : ''}
        <button type="button" data-action="modal-close">Vazgec</button>
        <button class="primary" type="submit">Kaydet</button>
      </div>
    </form>
  `;
};

const vaccineModal = () => {
  const person = selectedPerson();
  const item = modal.id ? person.vaccines.find((record) => record.id === modal.id) : {};
  return `
    <form class="modal" data-form="vaccine">
      <div class="modal-head"><h3>${item.id ? 'Asi Duzenle' : 'Asi Ekle'}</h3><button type="button" data-action="modal-close">Kapat</button></div>
      <div class="modal-body">
        <div class="grid-3">
          ${input('name', 'Asi Adi', item.name, 'text', 'required')}
          ${input('dose', 'Doz', item.dose)}
          ${input('date', 'Uygulama Tarihi', item.date, 'date', 'required')}
          ${input('nextDate', 'Sonraki Tarih', item.nextDate, 'date')}
          ${input('lot', 'Parti No', item.lot)}
        </div>
        <label style="margin-top:0.8rem">Not<textarea name="note">${item.note || ''}</textarea></label>
      </div>
      <div class="modal-foot">
        ${item.id ? '<button type="button" class="danger" data-action="record-delete">Sil</button>' : ''}
        <button type="button" data-action="modal-close">Vazgec</button>
        <button class="primary" type="submit">Kaydet</button>
      </div>
    </form>
  `;
};

const checkModal = () => {
  const person = selectedPerson();
  const item = modal.id ? person.checks.find((record) => record.id === modal.id) : {};
  return `
    <form class="modal" data-form="check">
      <div class="modal-head"><h3>${item.id ? 'Kontrol Duzenle' : 'Kontrol Ekle'}</h3><button type="button" data-action="modal-close">Kapat</button></div>
      <div class="modal-body">
        <div class="grid-3">
          ${input('type', 'Muayene/Tetkik Tipi', item.type, 'text', 'required')}
          ${input('date', 'Son Tarih', item.date, 'date', 'required')}
          ${input('period', 'Periyot (gun)', item.period || 365, 'number', 'min="1"')}
          ${input('nextDate', 'Sonraki Tarih', item.nextDate, 'date')}
          ${input('result', 'Sonuc', item.result)}
        </div>
        <label style="margin-top:0.8rem">Hekim Notu<textarea name="doctorNote">${item.doctorNote || ''}</textarea></label>
      </div>
      <div class="modal-foot">
        ${item.id ? '<button type="button" class="danger" data-action="record-delete">Sil</button>' : ''}
        <button type="button" data-action="modal-close">Vazgec</button>
        <button class="primary" type="submit">Kaydet</button>
      </div>
    </form>
  `;
};

const bindStaticEvents = () => {
  app.addEventListener('input', (event) => {
    if (['search', 'unitFilter', 'riskFilter'].includes(event.target.id)) render();
  });

  app.addEventListener('contextmenu', (event) => {
    // Sadece tablo satırının üzerine sağ tıklanınca custom işlem yap.
    const row = event.target.closest('tr[data-person]');
    if (!row) return;

    // Edge/OS menüsünü engelle.
    event.preventDefault();

    selectedId = row.dataset.person;
    // Context menüden işlem yapabilmek için modal yerine önce kart modalını açma yerine
    // modal değil, doğrudan genişletilmiş kartı aç.
    modal = { type: 'person-card', id: selectedId };
    render();
  });

  app.addEventListener('click', (event) => {
    const row = event.target.closest('tr[data-person]');
    if (row) {
      selectedId = row.dataset.person;
      render();
      return;
    }

    // Person kartına gitmek (kendi modaline yönlendir)
    const context = event.target.closest('[data-person-card]');
    if (context) {
      selectedId = context.dataset.personCard;
      modal = { type: 'person-card', id: selectedId };
      return;
    }

    const tab = event.target.closest('[data-tab]');
    if (tab) {
      activeTab = tab.dataset.tab;
      document.querySelectorAll('.tab').forEach((item) => item.classList.toggle('active', item.dataset.tab === activeTab));
      renderContent();
      return;
    }

    const button = event.target.closest('[data-action]');
    if (button) handleAction(button.dataset.action, button.dataset.id);
  });

  app.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = event.target.closest('[data-form]');
    if (form) saveForm(form);
  });

  document.querySelector('#restoreFile').addEventListener('change', restoreBackup);
};

const handleAction = (action, id) => {
  const person = selectedPerson();
  const actions = {
    'person-new': () => (modal = { type: 'person' }),
    'person-edit': () => (modal = { type: 'person', id: person?.id }),
    'person-delete': deletePerson,
    'show-active': () => { showPassive = false; selectedId = filteredPeople()[0]?.id || people[0]?.id || null; },
    'show-passive': () => { showPassive = true; selectedId = filteredPeople()[0]?.id || people[0]?.id || null; },
    'toggle-passive': () => { showPassive = !showPassive; selectedId = filteredPeople()[0]?.id || people[0]?.id || null; },
    'person-toggle-passive': togglePersonPassive,
    'person-toggle-passive-alt': togglePersonPassive,
    'person-passive': togglePersonPassive,
    'vaccine-new': () => (modal = { type: 'vaccine' }),
    'vaccine-edit': () => (modal = { type: 'vaccine', id }),
    'check-new': () => (modal = { type: 'check' }),
    'check-edit': () => (modal = { type: 'check', id }),
    'record-delete': deleteRecord,
    'modal-close': () => (modal = null),

    // Toplu veri aktarim
    backup: backupData,
    restore: () => document.querySelector('#restoreFile').click(),
    'export-csv': exportCsv,
    'import-csv': () => document.querySelector('#importFile').click(),
  };

  actions[action]?.();
  render();
};

const formValues = (form) => Object.fromEntries(new FormData(form).entries());

const saveForm = (form) => {
  const values = formValues(form);
  const person = selectedPerson();

  if (modal.type === 'person') {
    if (modal.id) {
      Object.assign(people.find((item) => item.id === modal.id), values);
    } else {
      const newPerson = { id: uid(), ...values, vaccines: [], checks: [] };
      people.unshift(newPerson);
      selectedId = newPerson.id;
    }
  }

  if (modal.type === 'person-card') {
    const target = people.find((item) => item.id === modal.id) || person;

    target.birthDate = values.birthDate || undefined;
    target.startDate = values.startDate || undefined;
    target.finalControlDate = values.finalControlDate || undefined;

    if (values.smoking === '') target.smoking = undefined;
    else target.smoking = values.smoking === 'true';

    // illnesses: name + icdCode
    const illnessNames = Object.keys(values)
      .filter((k) => k.startsWith('ill-name-'))
      .sort((a, b) => Number(a.split('-').pop()) - Number(b.split('-').pop()));

    const illnesses = [];
    illnessNames.forEach((k) => {
      const idx = k.split('-').pop();
      const name = values[k];
      const icdCode = values[`ill-icd-${idx}`];
      if (name && name.trim()) {
        illnesses.push({ name: name.trim(), icdCode: (icdCode || '').trim() || undefined });
      }
    });

    target.illnesses = illnesses;
  }

  if (modal.type === 'vaccine') {
    const record = { id: modal.id || uid(), ...values };
    if (!record.nextDate && record.date) record.nextDate = addDays(record.date, 365);
    upsert(person.vaccines, record);
  }

  if (modal.type === 'check') {
    const record = { id: modal.id || uid(), ...values };
    if (!record.nextDate && record.date) record.nextDate = addDays(record.date, record.period || 365);
    upsert(person.checks, record);
  }

  modal = null;
  save();
  renderShell();
};

const upsert = (collection, record) => {
  const index = collection.findIndex((item) => item.id === record.id);
  if (index >= 0) collection[index] = record;
  else collection.unshift(record);
};

const deletePerson = () => {
  const person = selectedPerson();
  if (!person) return;

  const confirmDelete = confirm(`${person.name} kaydi tamamen silinecek. Devam edilsin mi?`);
  if (!confirmDelete) return;

  // Tam silme: person kaydını people dizisinden kaldır.
  people = people.filter((p) => p.id !== person.id);

  // selectedId'yi yeni listeden güncelle.
  const fallbackList = filteredPeople();
  selectedId = fallbackList[0]?.id || people[0]?.id || null;

  modal = null;
  save();
};

const togglePersonPassive = () => {
  const person = selectedPerson();
  if (!person) return;
  person.recordState = person.recordState === 'passive' ? 'active' : 'passive';
  selectedId = filteredPeople().find((item) => item.id !== person.id)?.id || filteredPeople()[0]?.id || people.find((item) => item.id !== person.id)?.id || null;
  save();
};

const deleteRecord = () => {
  const person = selectedPerson();
  if (!person || !modal?.id || !confirm('Kayit silinsin mi?')) return;
  const key = modal.type === 'vaccine' ? 'vaccines' : 'checks';
  person[key] = person[key].filter((item) => item.id !== modal.id);
  modal = null;
  save();
};

const download = (filename, content, type) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

const backupData = () => {
  download(`iyh-takip-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(people, null, 2), 'application/json');
};

const restoreBackup = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data)) throw new Error('JSON dizi degil');
    people = data;
    selectedId = people[0]?.id || null;
    save();
    renderShell();
  } catch {
    alert('Yedek dosyasi okunamadi.');
  } finally {
    event.target.value = '';
  }
};

const exportCsv = () => {
  const rows = [['Personel', 'TC', 'Sicil', 'Birim', 'Risk', 'Kayit Turu', 'Kayit', 'Sonraki Tarih', 'Durum']];
  allRecords().forEach((item) => {
    rows.push([item.person.name, item.person.tc, item.person.sicil, item.person.unit, item.person.risk, item.kind, item.label, item.due, statusFor(item.due).label]);
  });
  const csv = rows.map((row) => row.map((cell) => `"${String(cell || '').replaceAll('"', '""')}"`).join(',')).join('\n');
  download(`iyh-takip-${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv;charset=utf-8');
};

const importCsvTextToPeople = (text) => {
  // Basit CSV parse (çok karmaşık olmayan durumlar için)
  const lines = String(text)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return [];

  const splitCsvRow = (row) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (ch === '"') {
        if (inQuotes && row[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === ',' && !inQuotes) {
        out.push(cur);
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out.map((c) => c.trim());
  };

  const header = splitCsvRow(lines[0]).map((h) => h.replaceAll('"', '').trim());

  const idx = (col) => header.findIndex((h) => h.toLowerCase() === col.toLowerCase());

  const get = (cols, col) => {
    const i = idx(col);
    if (i < 0) return '';
    return cols[i] || '';
  };

  const peopleImport = [];

  for (let li = 1; li < lines.length; li++) {
    const cols = splitCsvRow(lines[li]);
    const name = get(cols, 'Ad Soyad') || get(cols, 'Personel') || get(cols, 'name');
    const tc = get(cols, 'TC') || get(cols, 'tc');
    if (!name && !tc) continue;

    const person = {
      id: uid(),
      name: name || '-',
      tc: tc || '',
      sicil: get(cols, 'Sicil') || '',
      unit: get(cols, 'Birim') || '',
      role: get(cols, 'Gorev') || get(cols, 'Rol') || '',
      risk: get(cols, 'Risk') || get(cols, 'risk') || '',
      startDate: get(cols, 'Ise Giris') || get(cols, 'startDate') || undefined,
      phone: get(cols, 'Telefon') || '',
      email: get(cols, 'E-posta') || '',
      notes: get(cols, 'Notlar') || '',
      birthDate: get(cols, 'Dogum Tarihi') || get(cols, 'Dogum') || get(cols, 'birthDate') || undefined,
      smoking: (() => {
        const v = (get(cols, 'Sigara') || get(cols, 'smoking') || '').toString().toLowerCase().trim();
        if (!v) return undefined;
        if (['true', 'evet', 'var', 'iciyor', 'içiyor', '1'].includes(v)) return true;
        if (['false', 'hayir', 'yok', 'icmiyor', 'içmiyor', '0'].includes(v)) return false;
        return undefined;
      })(),
      illnesses: (() => {
        // Hastaliklar: 'name|icdCode;name2|icdCode2'
        const raw = (get(cols, 'Hastaliklar') || get(cols, 'illnesses') || '').toString();
        if (!raw.trim()) return [];
        const parts = raw.split(';').map((p) => p.trim()).filter(Boolean);
        return parts
          .map((p) => {
            const [n, code] = p.split('|').map((x) => x.trim());
            return n ? { name: n, icdCode: code || undefined } : null;
          })
          .filter(Boolean);
      })(),
      vaccines: [],
      checks: [],
    };

    peopleImport.push(person);
  }

  return peopleImport;
};

const importCsv = async (event) => {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  try {
    const name = (file.name || '').toLowerCase();
    if (name.endsWith('.json') || file.type === 'application/json') {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data)) throw new Error('JSON dizi degil');
      people = data;
      selectedId = people[0]?.id || null;
      save();
      renderShell();
      return;
    }

    const text = await file.text();
    const imported = importCsvTextToPeople(text);
    if (!imported.length) throw new Error('Bos/uyumsuz CSV');

    // TC veya (name+unit) eşleşmesine göre upsert yap
    imported.forEach((p) => {
      const existing = people.find((x) => (p.tc && x.tc === p.tc) || (x.name === p.name && x.unit === p.unit));
      if (existing) {
        Object.assign(existing, { ...p, id: existing.id, vaccines: existing.vaccines || [], checks: existing.checks || [] });
      } else {
        people.unshift(p);
      }
    });

    selectedId = people[0]?.id || null;
    save();
    renderShell();
  } catch {
    alert('CSV iceriği okunamadi. Basliklar beklendigi formatta olmalidir.');
  } finally {
    event.target.value = '';
  }
};

renderShell();
