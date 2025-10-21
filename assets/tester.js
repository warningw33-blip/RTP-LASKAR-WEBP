// ====== 1. Gabung semua game dari file eksternal ======
const games = [
  ...(window.pragmaticGames || []),
  ...(window.pgsoftGames || []),
  ...(window.slot88xppGames || []),
  ...(window.habaneroGames || []),
  ...(window.spadegamingGames || []),
  ...(window.microgamingGames || []),
  ...(window.jiliGames || []),
  ...(window.jokerGames || [])

];

// ====== 2. Variabel Global ======
let currentFilter = "Pragmatic Play";
let currentSearch = "";
let lastSeed = getSeed();

// ====== 3. Waktu acak tiap 3 jam ======
function getSeed() {
  return Math.floor(new Date().getHours() / 3);
}

// ====== 4. Pilih provider (dari tombol scroll) ======
function selectProvider(el, provider) {
  document.querySelectorAll('.provider-item').forEach(p => p.classList.remove('active'));
  el.classList.add('active');
  currentFilter = provider;
  document.getElementById('providerNameDisplay').innerText = provider;
  renderGames();
}

// ====== 5. Scroll slider provider ======
function scrollProvider(dir) {
  const list = document.getElementById("providerList");
  list.scrollLeft += dir * 150;
}

function getRTPColor(rtp) {
  if (rtp >= 75) return '#4caf50'; // Hijau
  if (rtp >= 50) return '#ffa726'; // Oranye
  return '#ef5350'; // Merah
}
// ====== 6. Render Game List ======
function renderGames() {
  const container = document.getElementById("rtpContainer");
  container.innerHTML = "";
  const now = new Date();
  const jam = `${now.getHours()}:00 - ${now.getHours() + 1}:00 WIB`;

  // Urutkan berdasarkan RTP tertinggi
  const sortedGames = games
    .map((game, i) => ({ ...game, index: i, rtp: getRTPValue(i) }))
    .sort((a, b) => b.rtp - a.rtp);

  sortedGames.forEach(({ index, rtp, name, provider, image, mainLink }) => {
    const matchFilter = currentFilter === 'all' || provider === currentFilter;
    const matchSearch = name.toLowerCase().includes(currentSearch);
    if (!matchFilter || !matchSearch) return;

    const el = document.createElement("div");
    el.className = "rtp-card";
    el.innerHTML = `
      <img src="${image}" alt="${name}">
      <span class="provider">${provider}</span>
      <h3>${name}</h3>
      <div class="rtp-bar">
        <div class="rtp-fill ${getRTPClass(rtp)}" style="width:${rtp}%;">${rtp}%</div>
      </div>
      <div class="rtp-info">Jam<br>${jam}</div>
      <div class="rtp-actions">
        <a href="${mainLink}" class="btn-main" target="_blank">Klik Main</a>
        <button class="btn-pola" onclick="showPola('${name}', ${index})">Lihat Pola</button>
      </div>`;
    container.appendChild(el);
  });
}


// ====== 7. Generate RTP Konsisten per jam via localStorage ======
function getRTPValue(i) {
  const hour = new Date().getHours();
  const key = `rtp_${hour}_${i}`;
  const cached = localStorage.getItem(key);
  if (cached) return parseFloat(cached);

  const total = games.length;
  const greenLimit = Math.floor(total * 0.7);
  const orangeLimit = Math.floor(total * 0.9);

  let rtp;

  if (i < greenLimit) {
    rtp = (75 + Math.random() * 23.99).toFixed(2);
  } else if (i < orangeLimit) {
    rtp = (50 + Math.random() * 23.99).toFixed(2);
  } else {
    rtp = (30 + Math.random() * 19.99).toFixed(2);
  }

  localStorage.setItem(key, rtp);
  return parseFloat(rtp);
}

function getRTPClass(rtp) {
  if (rtp >= 80) return 'rtp-green';
  if (rtp >= 60) return 'rtp-yellow';
  return 'rtp-red';
}


// ====== 8. Generate POLA Konsisten per jam per game ======
function getPolaValue(i) {
const polaList = [
  "Manual 10x Turbo", "Manual 15x", "Manual 25x Quickspin",
  "Auto 20x Turbo", "Auto 30x", "Auto 40x Quick",
  "Buyspin 1x", "Buyspin 2x", "Buy Free Spin", "Buy 3x Turbo",
  "Manual 10x + Auto 20x", "Spin 15 Turbo", "Manual 20x → Auto 25x",
  "Buy 2x lalu Stop", "Quickspin 20x Manual", "Turbo 15x + Buy 1x",
  "Auto 25x + Manual 10x", "Buyspin 3x lalu Auto 15",
  "Manual 30x Full", "Spin 10x Buy Turbo",
  "Auto 15x + Quickspin 10x", "Manual 12x + Buy 2x",
  "Turbo 18x Manual", "Auto 22x Quick", "Buyspin 4x Turbo"
];

  const hour = new Date().getHours();
  const key = `pola_${hour}_${i}`;
  const cached = localStorage.getItem(key);
  if (cached) return JSON.parse(cached);

  const selected = [];
  while (selected.length < 3) {
    const pola = polaList[Math.floor(Math.random() * polaList.length)];
    if (!selected.includes(pola)) selected.push(pola);
  }

  localStorage.setItem(key, JSON.stringify(selected));
  return selected;
}

// ====== 9. Tampilkan Pola Popup ======
function showPola(title, i) {
  const popup = document.getElementById("polaPopup");
  const game = games[i]; // Ambil data game berdasarkan index

  // Set judul dan gambar
  document.getElementById("popupTitle").innerText = title;
  document.getElementById("popupImage").src = game.image;
  document.getElementById("popupImage").alt = game.name;

  // Pola
  const pola = getPolaValue(i);
  document.getElementById("popupPola").innerHTML = pola.map(p => `<li>${p}</li>`).join("");

  // Link main
  document.getElementById("mainLink").href = game.mainLink;

  popup.classList.add("show");
}


// ====== 10. Tutup Popup Pola ======
function closePola() {
  document.getElementById("polaPopup").classList.remove("show");
}

// ====== 11. Search Input Event ======
document.getElementById("searchInput").addEventListener("input", function () {
  currentSearch = this.value.trim().toLowerCase();
  renderGames();
});

// ====== 12. Update Jam (reset seed tiap jam) ======
setInterval(() => {
  const newSeed = getSeed();
  if (newSeed !== lastSeed) {
    localStorage.clear();
    lastSeed = newSeed;
    renderGames();
  }
}, 60000);

// ====== 13. Awal Render ======
renderGames();

// ====== 14. TAB: Hanya "All" ======
let currentTab = 'all';
document.querySelectorAll('.filter-tabs button').forEach((btn) => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('.filter-tabs button').forEach(el => el.classList.remove('active'));
    this.classList.add('active');
    currentTab = 'all';
    renderRTP();
  });
});


// ====== 15. RenderRTP versi TAB ======
function renderRTP(allowedIndexes = null) {
  const container = document.getElementById("rtpContainer");
  const now = new Date();
  const jam = `${now.getHours()}:00 - ${now.getHours() + 1}:00 WIB`;
  container.innerHTML = "";

  // Urutkan berdasarkan RTP tertinggi
  const sortedGames = games
    .map((game, i) => ({ ...game, index: i, rtp: getRTPValue(i) }))
    .sort((a, b) => b.rtp - a.rtp);

  sortedGames.forEach(({ index, rtp, name, provider, image, mainLink }) => {
    const matchesProvider = currentFilter === 'all' || provider === currentFilter;
    const matchesSearch = name.toLowerCase().includes(currentSearch);
    const isAllowed = !allowedIndexes || allowedIndexes.includes(index);

    if (!matchesProvider || !matchesSearch || !isAllowed) return;

    const el = document.createElement("div");
    el.className = "rtp-card";
    el.innerHTML = `
      <img src="${image}" alt="${name}">
      <span class="provider">${provider}</span>
      <h3>${name}</h3>
      <div class="rtp-bar">
        <div class="rtp-fill ${getRTPClass(rtp)}" style="--target-width:${rtp}%;">${rtp}%</div>
      </div>
      <div class="rtp-info">Jam<br>${jam}</div>
      <div class="rtp-actions">
        <a href="${mainLink}" class="btn-main" target="_blank">Main</a>
        <button class="btn-pola" onclick="showPola('${name}', ${index})">Lihat Pola</button>
      </div>`;
    container.appendChild(el);
  });
}
