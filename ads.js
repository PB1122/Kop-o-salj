// ---------- Data & util ----------
function uid(){ return Date.now().toString(36)+Math.random().toString(36).slice(2,8); }
function loadAds(){ try{ return JSON.parse(localStorage.getItem('ks_ads')||'[]'); } catch(e){ return []; } }
function saveAds(ads){ localStorage.setItem('ks_ads', JSON.stringify(ads)); }
function loadMessages(){ try{ return JSON.parse(localStorage.getItem('messages')||'[]'); } catch(e){ return []; } }
function saveMessages(msgs){ localStorage.setItem('messages', JSON.stringify(msgs)); }

function escapeHTML(str){
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}

// ---------- Demo Annons ----------
(function ensureDemo(){
  const ads = loadAds();
  if(!ads || ads.length===0){
    ads.push({
      id:uid(),
      title:'Begagnad cykel',
      price:1200,
      description:'Fint skick, 3 växlar, servad 2024',
      region:'Skåne län',
      city:'Malmö',
      category:'Fordon',
      image:'',
      created:new Date().toISOString()
    });
    saveAds(ads);
  }
})();

// ---------- Rendera annonser ----------
function renderAds(){
  const ads = loadAds();
  const messages = loadMessages();
  const adList = document.getElementById('adList');
  if(!adList) return;
  adList.innerHTML = '';

  ads.forEach(ad=>{
    const div = document.createElement('div');
    div.className = 'adItem';

    const adMessages = messages.filter(m=>m.adId===ad.id);
    let messagesHtml = '';
    if(adMessages.length){
      messagesHtml = '<div class="messageList">';
      adMessages.forEach(m=>{
        messagesHtml += `<p><strong>${escapeHTML(m.name||'Anonym')}:</strong> ${escapeHTML(m.msg)}</p>`;
      });
      messagesHtml += '</div>';
    }

    div.innerHTML = `
      <img src="${ad.image || 'placeholder.png'}" alt="Annonsbild">
      <div class="adInfo">
        <h2>${escapeHTML(ad.title)}</h2>
        <p><strong>Pris:</strong> ${ad.price} kr</p>
        <p><strong>Kategori:</strong> ${escapeHTML(ad.category)}</p>
        <p><strong>Län / Kommun:</strong> ${escapeHTML(ad.region)} / ${escapeHTML(ad.city)}</p>
        <p>${escapeHTML(ad.description)}</p>
        <div class="adButtons">
          <button class="editBtn">Redigera</button>
          <button class="deleteBtn">Ta bort</button>
          <button class="replyBtn">Svara</button>
        </div>
        <div class="replyForm" style="display:none;">
          <input type="text" placeholder="Ditt namn (valfritt)">
          <textarea placeholder="Skriv ditt meddelande här"></textarea>
          <button>Skicka</button>
          <p class="msgSent">Meddelande skickat!</p>
        </div>
        ${messagesHtml}
      </div>
    `;

    // Event listeners
    const [editBtn, deleteBtn, replyBtn] = div.querySelectorAll('.adButtons button');
    editBtn.addEventListener('click', ()=>window.location.href=`annons.html?id=${ad.id}`);
    deleteBtn.addEventListener('click', ()=>{
      if(confirm('Vill du verkligen ta bort denna annons?')){
        const newAds = loadAds().filter(a=>a.id!==ad.id);
        saveAds(newAds);
        renderAds();
      }
    });
    const replyForm = div.querySelector('.replyForm');
    replyBtn.addEventListener('click', ()=> replyForm.style.display = replyForm.style.display==='none' ? 'flex' : 'none');
    const sendBtn = replyForm.querySelector('button');
    sendBtn.addEventListener('click', ()=>{
      const name = replyForm.querySelector('input').value;
      const msg = replyForm.querySelector('textarea').value;
      if(!msg.trim()){ alert('Meddelande kan inte vara tomt!'); return; }
      const msgs = loadMessages();
      msgs.push({adId:ad.id, name, msg, created:new Date().toISOString()});
      saveMessages(msgs);
      replyForm.querySelector('.msgSent').style.display='block';
      replyForm.querySelector('input').value='';
      replyForm.querySelector('textarea').value='';
      renderAds();
    });

    adList.appendChild(div);
  });
}

// ---------- Annons formulär ----------
function populateSelects(){
  const categories = ['Elektronik','Fordon','Möbler','Kläder','Sport & Fritid','Övrigt'];
  const regions = ['Stockholms län','Västra Götalands län','Skåne län','Uppsala län','Västmanlands län','Södermanlands län'];
  const categorySel = document.getElementById('category');
  const regionSel = document.getElementById('region');
  const citySel = document.getElementById('city');
  if(categorySel) categories.forEach(c=>{ const opt=document.createElement('option'); opt.value=c; opt.text=c; categorySel.add(opt); });
  if(regionSel) regions.forEach(r=>{ const opt=document.createElement('option'); opt.value=r; opt.text=r; regionSel.add(opt); });

  if(regionSel && citySel){
    regionSel.addEventListener('change',()=>{
      const kommuner = {'Skåne län':['Malmö','Lund','Helsingborg'], 'Stockholms län':['Stockholm','Sundbyberg']};
      citySel.innerHTML='';
      (kommuner[regionSel.value]||[]).forEach(c=>{ const opt=document.createElement('option'); opt.value=c; opt.text=c; citySel.add(opt); });
    });
  }
}

function loadAd(adId){
  const ad = loadAds().find(a=>a.id===adId);
  if(!ad) return;
  document.getElementById('title').value = ad.title;
  document.getElementById('price').value = ad.price;
  document.getElementById('description').value = ad.description;
  document.getElementById('category').value = ad.category;
  document.getElementById('region').value = ad.region;
  document.getElementById('city').value = ad.city;
  document.getElementById('preview').src = ad.image || '';
}

// Förhandsgranskning bild
const imgInput = document.getElementById('image');
let imgData = '';
if(imgInput){
  imgInput.addEventListener('change', e=>{
    const file = e.target.files[0];
    if(file){
      const reader = new FileReader();
      reader.onload = evt => { imgData = evt.target.result; document.getElementById('preview').src = imgData; };
      reader.readAsDataURL(file);
    }
  });
}

// Spara annons
const adForm = document.getElementById('adForm');
if(adForm){
  adForm.addEventListener('submit', e=>{
    e.preventDefault();
    const ads = loadAds();
    const params = new URLSearchParams(window.location.search);
    const adId = params.get('id');
    const newAd = {
      id: adId || uid(),
      title: document.getElementById('title').value,
      price: document.getElementById('price').value,
      description: document.getElementById('description').value,
      category: document.getElementById('category').value,
      region: document.getElementById('region').value,
      city: document.getElementById('city').value,
      image: imgData,
      created: new Date().toISOString()
    };
    if(adId){
      const idx = ads.findIndex(a=>a.id===adId);
      if(idx>=0) ads[idx]=newAd;
    } else { ads.push(newAd); }
    saveAds(ads);
    window.location.href='index.html';
  });
}

