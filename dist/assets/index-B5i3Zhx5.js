(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))i(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const o of s.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function a(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function i(n){if(n.ep)return;n.ep=!0;const s=a(n);fetch(n.href,s)}})();const H="iyh-takip-v1",q=24*60*60*1e3,z=()=>{const t=new Date;return t.setHours(0,0,0,0),t},b=()=>Math.random().toString(36).slice(2,10),A=(t,e)=>{const a=new Date(t);return a.setDate(a.getDate()+Number(e||0)),a.toISOString().slice(0,10)},f=t=>t?new Intl.DateTimeFormat("tr-TR").format(new Date(t)):"-",p=t=>{if(!t)return 1/0;const e=new Date(t);return e.setHours(0,0,0,0),Math.ceil((e-z())/q)},K=t=>{const e=p(t);return e<0?{key:"danger",label:"Gecikmis"}:e<=30?{key:"warn",label:"Yaklasiyor"}:{key:"ok",label:"Tamam"}},P=[{id:b(),name:"Ayse Demir",tc:"12345678910",sicil:"IYH-001",unit:"Uretim",role:"Makine operatoru",risk:"Yuksek",startDate:"2022-03-14",phone:"0555 111 22 33",email:"ayse.demir@example.com",notes:"Gurultu ve kimyasal maruziyet takipte.",birthDate:"1995-06-10",smoking:!0,illnesses:[{name:"Astim",icdCode:"J45.9"},{name:"Diyabet",icdCode:"E11.9"}],vaccines:[{id:b(),name:"Tetanoz",dose:"Rapel",date:"2025-09-10",nextDate:"2026-09-10",lot:"TT-4821",note:""},{id:b(),name:"Hepatit B",dose:"3. doz",date:"2024-11-21",nextDate:"2029-11-21",lot:"HB-1097",note:"Antikor kontrolu uygun"}],checks:[{id:b(),type:"Periyodik muayene",date:"2025-05-20",period:365,nextDate:"2026-05-20",result:"Uygun",doctorNote:"Yillik kontrol planlandi"},{id:b(),type:"Odyometri",date:"2025-04-08",period:365,nextDate:"2026-04-08",result:"Takip",doctorNote:"KKD kullanimi guclendirilecek"}]},{id:b(),name:"Mehmet Kaya",tc:"10987654321",sicil:"IYH-002",unit:"Depo",role:"Forklift operatoru",risk:"Orta",startDate:"2023-07-01",phone:"0555 444 55 66",email:"mehmet.kaya@example.com",notes:"Gece vardiyasi icin ek takip.",vaccines:[{id:b(),name:"Grip",dose:"2025",date:"2025-10-01",nextDate:"2026-10-01",lot:"GR-7720",note:""}],checks:[{id:b(),type:"Goz muayenesi",date:"2025-11-12",period:365,nextDate:"2026-11-12",result:"Uygun",doctorNote:""}]}],I=()=>{try{const t=JSON.parse(localStorage.getItem(H));return Array.isArray(t)&&t.length?t:P}catch{return P}};let l=I();var N;let u=((N=l[0])==null?void 0:N.id)||null,y="overview",r=null,g=!1;const $=document.querySelector("#app"),S=()=>localStorage.setItem(H,JSON.stringify(l)),v=()=>l.find(t=>t.id===u)||l[0]||null,T=()=>l.flatMap(t=>[...t.vaccines.map(e=>({...e,person:t,kind:"Asi",due:e.nextDate,label:e.name})),...t.checks.map(e=>({...e,person:t,kind:"Kontrol",due:e.nextDate,label:e.type}))]),k=()=>{var n,s,o,m;const t=((s=(n=document.querySelector("#search"))==null?void 0:n.value)==null?void 0:s.toLocaleLowerCase("tr-TR"))||"",e=((o=document.querySelector("#unitFilter"))==null?void 0:o.value)||"",a=((m=document.querySelector("#riskFilter"))==null?void 0:m.value)||"",i=g?"passive":"active";return l.filter(c=>{const h=[c.name,c.tc,c.sicil,c.unit,c.role].join(" ").toLocaleLowerCase("tr-TR");return(c.recordState||"active")===i&&(!t||h.includes(t))&&(!e||c.unit===e)&&(!a||c.risk===a)})},O=t=>[...new Set(l.map(e=>e[t]).filter(Boolean))].sort((e,a)=>e.localeCompare(a,"tr-TR")).map(e=>`<option value="${e}">${e}</option>`).join(""),x=t=>{const e=K(t);return`<span class="badge ${e.key}">${e.label}</span>`},j="iyh-takip-auth-v1",F=()=>{try{const t=JSON.parse(localStorage.getItem(j));return t&&t.remembered===!0}catch{return!1}};F();const L=()=>{$.innerHTML=`
    <div class="app-shell">

      <aside class="sidebar">
        <div class="sidebar-head">
          <div class="brand-row">
            <h1>IYH Takip</h1>
            <span class="meta">${l.length} personel</span>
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
              ${O("unit")}
            </select>
            <select id="riskFilter">
              <option value="">Tum riskler</option>
              ${O("risk")}
            </select>
          </div>
        </div>
        <div class="person-list" id="personList"></div>
      </aside>
      <main class="main">
        <header class="main-header" id="mainHeader"></header>
        <nav class="tabs">
          <button class="tab ${y==="overview"?"active":""}" data-tab="overview">Ozet</button>
          <button class="tab ${y==="vaccines"?"active":""}" data-tab="vaccines">Asilar</button>
          <button class="tab ${y==="checks"?"active":""}" data-tab="checks">Kontroller</button>
          <button class="tab ${y==="notes"?"active":""}" data-tab="notes">Notlar</button>
        </nav>
        <section class="content" id="content"></section>
        <div class="status-line" id="statusLine"></div>
      </main>
    </div>
    <input class="hidden" id="restoreFile" type="file" accept="application/json" />
    <input class="hidden" id="importFile" type="file" accept=".csv,.json,text/csv,application/json" />
    <div class="modal-backdrop" id="modalRoot"></div>

    <div class="auth-hidden" id="authHidden"></div>
  `,nt(),D()},D=()=>{var e,a;const t=k();t.some(i=>i.id===u)||(u=((e=t[0])==null?void 0:e.id)||((a=l[0])==null?void 0:a.id)||null),G(t),Y(),M(),X(),Z()},G=t=>{const e=document.querySelector("#personList");if(!l.length){e.innerHTML='<div class="empty">Kayit yok.</div>';return}if(!t.length){e.innerHTML='<div class="empty">Filtreye uygun personel bulunamadi.</div>';return}e.innerHTML=`
    <table class="person-table">
      <thead>
        <tr><th>Ad Soyad</th><th>Birim</th><th>Risk</th><th>Durum</th></tr>
      </thead>
      <tbody>
        ${t.map(a=>{const i=E(a);return`
              <tr class="${a.id===u?"active":""}" data-person="${a.id}">
                <td title="${a.tc}"><span class="person-name" data-person-card="${a.id}">${a.name}</span></td>
                <td>${a.unit||"-"}</td>
                <td>${a.risk||"-"}</td>
                <td>${i?x(i.due):'<span class="badge ok">Tamam</span>'}</td>
              </tr>
            `}).join("")}
      </tbody>
    </table>
  `},E=t=>[...t.vaccines.map(e=>({due:e.nextDate})),...t.checks.map(e=>({due:e.nextDate}))].filter(e=>e.due).sort((e,a)=>p(e.due)-p(a.due))[0],Y=()=>{const t=v(),e=document.querySelector("#mainHeader");if(!t){e.innerHTML='<div class="title-block"><h2>Kayit yok</h2><p>Baslamak icin yeni personel ekleyin.</p></div>';return}e.innerHTML=`
    <div class="title-block">
      <h2>${t.name}</h2>
      <p>${t.sicil||"-"} · ${t.unit||"-"} · ${t.role||"-"}</p>
    </div>
    <div class="toolbar">
      <button data-action="person-edit">Duzenle</button>
      <button class="danger" data-action="person-toggle-passive">Pasif'e al</button>
    </div>
  `},M=()=>{const t=v(),e=document.querySelector("#content");if(!t){e.innerHTML='<div class="empty">Personel secili degil.</div>';return}const a={overview:()=>U(t),vaccines:()=>B(t),checks:()=>_(t),notes:()=>Q(t)};e.innerHTML=a[y]()},U=t=>{const e=T(),a=e.filter(o=>p(o.due)<0).length,i=e.filter(o=>p(o.due)>=0&&p(o.due)<=30).length,n=[...t.vaccines,...t.checks].filter(o=>p(o.nextDate)<0).length,s=T().filter(o=>o.due).sort((o,m)=>p(o.due)-p(m.due)).slice(0,8);return`
    <div class="dashboard">
      <div class="stat"><span>Toplam Personel</span><strong>${l.length}</strong></div>
      <div class="stat"><span>Gecikmis Kayit</span><strong>${a}</strong></div>
      <div class="stat"><span>30 Gun Icinde</span><strong>${i}</strong></div>
      <div class="stat"><span>Secili Gecikmis</span><strong>${n}</strong></div>
    </div>
    <div class="panel">
      <div class="panel-head">
        <h3>Yaklasan Isler</h3>
        <span class="note">Tarih durumlari bugune gore otomatik hesaplanir.</span>
      </div>
      ${V(s)}
    </div>
  `},V=t=>t.length?`
    <table class="data-table">
      <thead>
        <tr><th>Personel</th><th>Tur</th><th>Kayit</th><th>Sonraki Tarih</th><th>Durum</th></tr>
      </thead>
      <tbody>
        ${t.map(e=>`
              <tr>
                <td>${e.person.name}</td>
                <td>${e.kind}</td>
                <td>${e.label}</td>
                <td>${f(e.due)}</td>
                <td>${x(e.due)}</td>
              </tr>
            `).join("")}
      </tbody>
    </table>
  `:'<div class="empty">Takip edilecek kayit yok.</div>',B=t=>`
  <div class="panel">
    <div class="panel-head">
      <h3>Asi Kayitlari</h3>
      <button class="primary" data-action="vaccine-new">Asi Ekle</button>
    </div>
    ${J(t)}
  </div>
`,J=t=>t.vaccines.length?`
    <table class="data-table">
      <thead>
        <tr><th>Asi</th><th>Doz</th><th>Uygulama</th><th>Sonraki</th><th>Parti</th><th>Durum</th><th></th></tr>
      </thead>
      <tbody>
        ${t.vaccines.map(e=>`
              <tr>
                <td>${e.name}</td>
                <td>${e.dose||"-"}</td>
                <td>${f(e.date)}</td>
                <td>${f(e.nextDate)}</td>
                <td>${e.lot||"-"}</td>
                <td>${x(e.nextDate)}</td>
                <td><button data-action="vaccine-edit" data-id="${e.id}">Duzenle</button></td>
              </tr>
            `).join("")}
      </tbody>
    </table>
  `:'<div class="empty">Asi kaydi yok.</div>',_=t=>`
  <div class="panel">
    <div class="panel-head">
      <h3>Periyodik Kontroller</h3>
      <button class="primary" data-action="check-new">Kontrol Ekle</button>
    </div>
    ${W(t)}
  </div>
`,W=t=>t.checks.length?`
    <table class="data-table">
      <thead>
        <tr><th>Tip</th><th>Son Tarih</th><th>Periyot</th><th>Sonraki</th><th>Sonuc</th><th>Durum</th><th></th></tr>
      </thead>
      <tbody>
        ${t.checks.map(e=>`
              <tr>
                <td>${e.type}</td>
                <td>${f(e.date)}</td>
                <td>${e.period||"-"} gun</td>
                <td>${f(e.nextDate)}</td>
                <td>${e.result||"-"}</td>
                <td>${x(e.nextDate)}</td>
                <td><button data-action="check-edit" data-id="${e.id}">Duzenle</button></td>
              </tr>
            `).join("")}
      </tbody>
    </table>
  `:'<div class="empty">Kontrol kaydi yok.</div>',Q=t=>`
  <div class="panel">
    <div class="panel-head">
      <h3>Personel Karti</h3>
      <button data-action="person-edit">Duzenle</button>
    </div>
    <div class="panel-body">
      <div class="grid-3">
        <label>TC Kimlik<input value="${t.tc||""}" disabled /></label>
        <label>Sicil<input value="${t.sicil||""}" disabled /></label>
        <label>Ise Giris<input value="${f(t.startDate)}" disabled /></label>
        <label>Telefon<input value="${t.phone||""}" disabled /></label>
        <label>E-posta<input value="${t.email||""}" disabled /></label>
        <label>Risk Grubu<input value="${t.risk||""}" disabled /></label>
      </div>
      <p class="note">${t.notes||"Not girilmemis."}</p>
    </div>
  </div>
`,X=()=>{const t=T(),e=t.filter(i=>p(i.due)<0).length,a=t.filter(i=>p(i.due)>=0&&p(i.due)<=30).length;document.querySelector("#statusLine").textContent=`${e} gecikmis, ${a} yaklasan kayit · Veriler bu tarayicida saklanir`},Z=()=>{const t=document.querySelector("#modalRoot");if(!r){t.className="modal-backdrop",t.innerHTML="";return}const e={person:et,"person-card":tt,vaccine:at,check:it};t.className="modal-backdrop open",t.innerHTML=e[r.type]()},d=(t,e,a="",i="text",n="")=>`
  <label>${e}<input name="${t}" type="${i}" value="${a||""}" ${n} /></label>
`,tt=()=>{var m;const t=r.id?l.find(c=>c.id===r.id):{},e=t.birthDate,a=t.startDate,i=t.finalControlDate,n=t.upcomingControlDate||((m=E(t))==null?void 0:m.due),s=n?K(n):null;t.smoking===void 0||t.smoking;const o=(t.illnesses||[]).map((c,h)=>`
        <div class="ill-row">
          <input name="ill-name-${h}" placeholder="Hastalik adi" value="${c.name||""}" />
          <input name="ill-icd-${h}" placeholder="ICD kodu" value="${c.icdCode||""}" />
          <button type="button" class="danger" data-action="ill-remove" data-idx="${h}">Sil</button>
        </div>
      `).join("");return`
    <form class="modal" data-form="person-card">
      <div class="modal-head">
        <h3>Personel Kimlik Kartı</h3>
        <button type="button" data-action="modal-close">Kapat</button>
      </div>

      <div class="modal-body">
        <div class="grid-3">
          <label>Doğum Tarihi<input name="birthDate" value="${e||""}" type="date" /></label>
          <label>İşe Giriş<input name="startDate" value="${a||""}" type="date" /></label>
          <label>Son Kontrol<input name="finalControlDate" value="${i||""}" type="date" /></label>
          <label>Güncel/Ulaşan Kontrol<input value="${f(n)}" disabled /></label>
          <label>Durum<input value="${s?s.label:"-"}" disabled /></label>
          <label>Ad Soyad<input value="${t.name||""}" disabled /></label>
        </div>

        <div style="margin-top:1rem">
          <div class="grid-2">
            <div>
              <div class="section-title">Sigara</div>
              <label style="margin-top:0.5rem">İçiyor mu?
                <select name="smoking">
                  <option value="" ${t.smoking===void 0?"selected":""}>-</option>
                  <option value="true" ${t.smoking===!0?"selected":""}>İçiyor</option>
                  <option value="false" ${t.smoking===!1?"selected":""}>İçmiyor</option>
                </select>
              </label>
            </div>
            <div>
              <div class="section-title">Hastalıklar</div>
              <div id="illnessBox" style="margin-top:0.5rem">
                ${o||'<div class="empty">Henüz hastalık eklenmedi.</div>'}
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
  `},et=()=>{const t=r.id?l.find(e=>e.id===r.id):{};return`
    <form class="modal" data-form="person">
      <div class="modal-head"><h3>${t.id?"Personel Duzenle":"Yeni Personel"}</h3><button type="button" data-action="modal-close">Kapat</button></div>
      <div class="modal-body">
        <div class="grid-3">
          ${d("name","Ad Soyad",t.name,"text","required")}
          ${d("tc","TC Kimlik",t.tc)}
          ${d("sicil","Sicil",t.sicil)}
          ${d("unit","Birim",t.unit,"text","required")}
          ${d("role","Gorev",t.role)}
          ${d("risk","Risk Grubu",t.risk||"Orta")}
          ${d("startDate","Ise Giris",t.startDate,"date")}
          ${d("phone","Telefon",t.phone)}
          ${d("email","E-posta",t.email,"email")}
        </div>
        <label style="margin-top:0.8rem">Notlar<textarea name="notes">${t.notes||""}</textarea></label>
      </div>
      <div class="modal-foot">
        ${t.id?'<button type="button" class="danger" data-action="person-delete">Sil</button>':""}
        <button type="button" data-action="modal-close">Vazgec</button>
        <button class="primary" type="submit">Kaydet</button>
      </div>
    </form>
  `},at=()=>{const t=v(),e=r.id?t.vaccines.find(a=>a.id===r.id):{};return`
    <form class="modal" data-form="vaccine">
      <div class="modal-head"><h3>${e.id?"Asi Duzenle":"Asi Ekle"}</h3><button type="button" data-action="modal-close">Kapat</button></div>
      <div class="modal-body">
        <div class="grid-3">
          ${d("name","Asi Adi",e.name,"text","required")}
          ${d("dose","Doz",e.dose)}
          ${d("date","Uygulama Tarihi",e.date,"date","required")}
          ${d("nextDate","Sonraki Tarih",e.nextDate,"date")}
          ${d("lot","Parti No",e.lot)}
        </div>
        <label style="margin-top:0.8rem">Not<textarea name="note">${e.note||""}</textarea></label>
      </div>
      <div class="modal-foot">
        ${e.id?'<button type="button" class="danger" data-action="record-delete">Sil</button>':""}
        <button type="button" data-action="modal-close">Vazgec</button>
        <button class="primary" type="submit">Kaydet</button>
      </div>
    </form>
  `},it=()=>{const t=v(),e=r.id?t.checks.find(a=>a.id===r.id):{};return`
    <form class="modal" data-form="check">
      <div class="modal-head"><h3>${e.id?"Kontrol Duzenle":"Kontrol Ekle"}</h3><button type="button" data-action="modal-close">Kapat</button></div>
      <div class="modal-body">
        <div class="grid-3">
          ${d("type","Muayene/Tetkik Tipi",e.type,"text","required")}
          ${d("date","Son Tarih",e.date,"date","required")}
          ${d("period","Periyot (gun)",e.period||365,"number",'min="1"')}
          ${d("nextDate","Sonraki Tarih",e.nextDate,"date")}
          ${d("result","Sonuc",e.result)}
        </div>
        <label style="margin-top:0.8rem">Hekim Notu<textarea name="doctorNote">${e.doctorNote||""}</textarea></label>
      </div>
      <div class="modal-foot">
        ${e.id?'<button type="button" class="danger" data-action="record-delete">Sil</button>':""}
        <button type="button" data-action="modal-close">Vazgec</button>
        <button class="primary" type="submit">Kaydet</button>
      </div>
    </form>
  `},nt=()=>{$.addEventListener("input",t=>{["search","unitFilter","riskFilter"].includes(t.target.id)&&D()}),$.addEventListener("contextmenu",t=>{const e=t.target.closest("tr[data-person]");e&&(t.preventDefault(),u=e.dataset.person,r={type:"person-card",id:u},D())}),$.addEventListener("click",t=>{const e=t.target.closest("tr[data-person]");if(e){u=e.dataset.person,D();return}const a=t.target.closest("[data-person-card]");if(a){u=a.dataset.personCard,r={type:"person-card",id:u};return}const i=t.target.closest("[data-tab]");if(i){y=i.dataset.tab,document.querySelectorAll(".tab").forEach(s=>s.classList.toggle("active",s.dataset.tab===y)),M();return}const n=t.target.closest("[data-action]");n&&st(n.dataset.action,n.dataset.id)}),$.addEventListener("submit",t=>{t.preventDefault();const e=t.target.closest("[data-form]");e&&rt(e)}),document.querySelector("#restoreFile").addEventListener("change",ut)},st=(t,e)=>{var n;const a=v(),i={"person-new":()=>r={type:"person"},"person-edit":()=>r={type:"person",id:a==null?void 0:a.id},"person-delete":lt,"show-active":()=>{var s,o;g=!1,u=((s=k()[0])==null?void 0:s.id)||((o=l[0])==null?void 0:o.id)||null},"show-passive":()=>{var s,o;g=!0,u=((s=k()[0])==null?void 0:s.id)||((o=l[0])==null?void 0:o.id)||null},"toggle-passive":()=>{var s,o;g=!g,u=((s=k()[0])==null?void 0:s.id)||((o=l[0])==null?void 0:o.id)||null},"person-toggle-passive":w,"person-toggle-passive-alt":w,"person-passive":w,"vaccine-new":()=>r={type:"vaccine"},"vaccine-edit":()=>r={type:"vaccine",id:e},"check-new":()=>r={type:"check"},"check-edit":()=>r={type:"check",id:e},"record-delete":dt,"modal-close":()=>r=null,backup:ct,restore:()=>document.querySelector("#restoreFile").click(),"export-csv":pt,"import-csv":()=>document.querySelector("#importFile").click()};(n=i[t])==null||n.call(i),D()},ot=t=>Object.fromEntries(new FormData(t).entries()),rt=t=>{const e=ot(t),a=v();if(r.type==="person")if(r.id)Object.assign(l.find(i=>i.id===r.id),e);else{const i={id:b(),...e,vaccines:[],checks:[]};l.unshift(i),u=i.id}if(r.type==="person-card"){const i=l.find(o=>o.id===r.id)||a;i.birthDate=e.birthDate||void 0,i.startDate=e.startDate||void 0,i.finalControlDate=e.finalControlDate||void 0,e.smoking===""?i.smoking=void 0:i.smoking=e.smoking==="true";const n=Object.keys(e).filter(o=>o.startsWith("ill-name-")).sort((o,m)=>Number(o.split("-").pop())-Number(m.split("-").pop())),s=[];n.forEach(o=>{const m=o.split("-").pop(),c=e[o],h=e[`ill-icd-${m}`];c&&c.trim()&&s.push({name:c.trim(),icdCode:(h||"").trim()||void 0})}),i.illnesses=s}if(r.type==="vaccine"){const i={id:r.id||b(),...e};!i.nextDate&&i.date&&(i.nextDate=A(i.date,365)),C(a.vaccines,i)}if(r.type==="check"){const i={id:r.id||b(),...e};!i.nextDate&&i.date&&(i.nextDate=A(i.date,i.period||365)),C(a.checks,i)}r=null,S(),L()},C=(t,e)=>{const a=t.findIndex(i=>i.id===e.id);a>=0?t[a]=e:t.unshift(e)},lt=()=>{var i,n;const t=v();if(!t||!confirm(`${t.name} kaydi tamamen silinecek. Devam edilsin mi?`))return;l=l.filter(s=>s.id!==t.id),u=((i=k()[0])==null?void 0:i.id)||((n=l[0])==null?void 0:n.id)||null,r=null,S()},w=()=>{var e,a,i;const t=v();t&&(t.recordState=t.recordState==="passive"?"active":"passive",u=((e=k().find(n=>n.id!==t.id))==null?void 0:e.id)||((a=k()[0])==null?void 0:a.id)||((i=l.find(n=>n.id!==t.id))==null?void 0:i.id)||null,S())},dt=()=>{const t=v();if(!t||!(r!=null&&r.id)||!confirm("Kayit silinsin mi?"))return;const e=r.type==="vaccine"?"vaccines":"checks";t[e]=t[e].filter(a=>a.id!==r.id),r=null,S()},R=(t,e,a)=>{const i=new Blob([e],{type:a}),n=URL.createObjectURL(i),s=document.createElement("a");s.href=n,s.download=t,s.click(),URL.revokeObjectURL(n)},ct=()=>{R(`iyh-takip-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(l,null,2),"application/json")},ut=async t=>{var a;const e=t.target.files[0];if(e)try{const i=JSON.parse(await e.text());if(!Array.isArray(i))throw new Error("JSON dizi degil");l=i,u=((a=l[0])==null?void 0:a.id)||null,S(),L()}catch{alert("Yedek dosyasi okunamadi.")}finally{t.target.value=""}},pt=()=>{const t=[["Personel","TC","Sicil","Birim","Risk","Kayit Turu","Kayit","Sonraki Tarih","Durum"]];T().forEach(a=>{t.push([a.person.name,a.person.tc,a.person.sicil,a.person.unit,a.person.risk,a.kind,a.label,a.due,K(a.due).label])});const e=t.map(a=>a.map(i=>`"${String(i||"").replaceAll('"','""')}"`).join(",")).join(`
`);R(`iyh-takip-${new Date().toISOString().slice(0,10)}.csv`,e,"text/csv;charset=utf-8")};L();
