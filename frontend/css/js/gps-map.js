/**
 * Định vị GPS chỗ ở sinh viên & Bản đồ vệ tinh khoảng cách công ty
 * Dùng Leaflet + Esri World Imagery (vệ tinh) + OpenStreetMap Nominatim (không cần API key)
 */
(function (global) {
  const LOCATION_KEY = 'hutech.studentLocation';
  let leafletPromise = null;

  function safeParse(str, fallback = null) {
    try { return str ? JSON.parse(str) : fallback; } catch { return fallback; }
  }

  function escHtml(v) {
    return String(v ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function getCurrentUser() {
    return safeParse(localStorage.getItem('HUTECH IT_user'), null);
  }

  function getUserLocationKey() {
    const user = getCurrentUser();
    if (user?.email) {
      return `${LOCATION_KEY}.${encodeURIComponent(user.email.trim().toLowerCase())}`;
    }
    return LOCATION_KEY;
  }

  function getStudentLocation() {
    const perUser = safeParse(localStorage.getItem(getUserLocationKey()), null);
    if (perUser && Number.isFinite(Number(perUser.lat)) && Number.isFinite(Number(perUser.lng))) {
      return {
        address: String(perUser.address || '').trim(),
        lat: Number(perUser.lat),
        lng: Number(perUser.lng),
        updatedAt: perUser.updatedAt || '',
        source: perUser.source || 'gps'
      };
    }
    const shared = safeParse(localStorage.getItem(LOCATION_KEY), null);
    if (shared && Number.isFinite(Number(shared.lat)) && Number.isFinite(Number(shared.lng))) {
      return {
        address: String(shared.address || '').trim(),
        lat: Number(shared.lat),
        lng: Number(shared.lng),
        updatedAt: shared.updatedAt || '',
        source: shared.source || 'gps'
      };
    }
    return null;
  }

  function saveStudentLocation(loc) {
    if (!loc || !Number.isFinite(Number(loc.lat)) || !Number.isFinite(Number(loc.lng))) return null;
    const record = {
      address: String(loc.address || '').trim() || `${Number(loc.lat).toFixed(5)}, ${Number(loc.lng).toFixed(5)}`,
      lat: Number(Number(loc.lat).toFixed(6)),
      lng: Number(Number(loc.lng).toFixed(6)),
      updatedAt: new Date().toLocaleString('vi-VN'),
      source: loc.source || 'gps'
    };
    const key = getUserLocationKey();
    localStorage.setItem(key, JSON.stringify(record));
    localStorage.setItem(LOCATION_KEY, JSON.stringify(record));

    // Đồng bộ địa chỉ sang hồ sơ sinh viên (hutech.profile)
    try {
      const profileBaseKey = (typeof PORTAL_KEYS !== 'undefined' && PORTAL_KEYS.profile) ? PORTAL_KEYS.profile : 'hutech.profile';
      const user = getCurrentUser();
      const keysToSync = [profileBaseKey];
      if (user?.email) {
        keysToSync.push(`${profileBaseKey}.${encodeURIComponent(user.email.trim().toLowerCase())}`);
      }
      const sharedProfile = safeParse(localStorage.getItem(profileBaseKey), {}) || {};
      keysToSync.forEach(pKey => {
        const existing = safeParse(localStorage.getItem(pKey), null);
        const profile = (existing && typeof existing === 'object' && Object.keys(existing).length > 0)
          ? existing
          : { ...sharedProfile };
        if (!profile['Thông tin cá nhân'] || typeof profile['Thông tin cá nhân'] !== 'object') {
          profile['Thông tin cá nhân'] = {};
        }
        profile['Thông tin cá nhân'].field6 = record.address;
        profile['Chỗ ở hiện tại'] = record;
        localStorage.setItem(pKey, JSON.stringify(profile));
      });
    } catch { /* ignore storage sync errors */ }

    global.dispatchEvent(new CustomEvent('student-location-updated', { detail: record }));
    return record;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const toRad = d => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function evaluateProximity(km) {
    if (!Number.isFinite(km)) return null;
    // Ước tính quãng đường thực tế (~1.25x đường chim bay) và tốc độ xe máy nội đô ~26 km/h
    const roadKm = km * 1.25;
    const minutes = Math.max(3, Math.round((roadKm / 26) * 60));
    const timeText = minutes >= 60
      ? `${Math.floor(minutes / 60)} giờ ${minutes % 60 ? `${minutes % 60} phút` : ''}`.trim()
      : `~${minutes} phút`;

    if (km <= 5) {
      return { level: 'very-near', label: 'Rất gần bạn', color: '#047857', bg: '#dcfce7', border: '#86efac', kmText: `${km.toFixed(1)} km`, timeText };
    }
    if (km <= 12) {
      return { level: 'near', label: 'Khá gần · Thuận tiện di chuyển', color: '#1d4ed8', bg: '#dbeafe', border: '#93c5fd', kmText: `${km.toFixed(1)} km`, timeText };
    }
    if (km <= 25) {
      return { level: 'medium', label: 'Khoảng cách trung bình', color: '#b45309', bg: '#fef3c7', border: '#fcd34d', kmText: `${km.toFixed(1)} km`, timeText };
    }
    return { level: 'far', label: 'Khá xa chỗ ở hiện tại', color: '#dc2626', bg: '#fee2e2', border: '#fca5a5', kmText: `${km.toFixed(1)} km`, timeText };
  }

  function findCompanyForJob(jobOrCompany) {
    if (!jobOrCompany || typeof DOANH_NGHIEP === 'undefined') return null;
    if (Number.isFinite(Number(jobOrCompany.Lat)) && Number.isFinite(Number(jobOrCompany.Lng))) {
      return jobOrCompany;
    }
    let found = null;
    if (jobOrCompany.MaDoanhNghiep) {
      found = DOANH_NGHIEP.find(c => Number(c.MaDoanhNghiep) === Number(jobOrCompany.MaDoanhNghiep));
    }
    if (!found && jobOrCompany.TenDoanhNghiep) {
      const target = String(jobOrCompany.TenDoanhNghiep).trim().toLowerCase();
      found = DOANH_NGHIEP.find(c => c.TenDoanhNghiep.toLowerCase() === target)
        || DOANH_NGHIEP.find(c => c.TenDoanhNghiep.toLowerCase().includes(target) || target.includes(c.TenDoanhNghiep.toLowerCase()));
    }
    if (found) return found;
    // Fallback theo tỉnh thành nếu là tin tự đăng
    const city = String(jobOrCompany.TenTinhThanh || '').toLowerCase();
    const fallbackCoords = city.includes('hà nội')
      ? { Lat: 21.0285, Lng: 105.8542, DiaChi: 'Hà Nội' }
      : city.includes('đà nẵng')
        ? { Lat: 16.0544, Lng: 108.2022, DiaChi: 'Đà Nẵng' }
        : city.includes('cần thơ')
          ? { Lat: 10.0452, Lng: 105.7469, DiaChi: 'Cần Thơ' }
          : { Lat: 10.7769, Lng: 106.7009, DiaChi: jobOrCompany.TenTinhThanh || 'TP. Hồ Chí Minh' };
    return {
      TenDoanhNghiep: jobOrCompany.TenDoanhNghiep || 'Doanh nghiệp',
      DiaChi: fallbackCoords.DiaChi,
      Lat: fallbackCoords.Lat,
      Lng: fallbackCoords.Lng
    };
  }

  async function reverseGeocode(lat, lng) {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&zoom=17&addressdetails=1&accept-language=vi`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) return null;
      const data = await res.json();
      if (data?.display_name) {
        const parts = data.display_name.split(',').map(s => s.trim()).filter(Boolean);
        return parts.slice(0, 4).join(', ');
      }
      return null;
    } catch {
      return null;
    }
  }

  async function geocodeAddress(query) {
    const clean = String(query || '').trim();
    if (!clean) return null;
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(clean)}&countrycodes=vn&limit=1&accept-language=vi`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) return null;
      const list = await res.json();
      if (Array.isArray(list) && list[0]) {
        const parts = String(list[0].display_name || clean).split(',').map(s => s.trim()).filter(Boolean);
        return {
          lat: Number(list[0].lat),
          lng: Number(list[0].lon),
          address: parts.slice(0, 4).join(', ')
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  function detectCurrentGPS() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Trình duyệt của bạn không hỗ trợ định vị GPS.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        async pos => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          const address = (await reverseGeocode(lat, lng)) || `Tọa độ GPS (${lat.toFixed(5)}, ${lng.toFixed(5)})`;
          resolve({ lat, lng, address, source: 'gps' });
        },
        err => {
          const messages = {
            1: 'Bạn đã từ chối quyền truy cập vị trí. Hãy cho phép định vị trên trình duyệt hoặc nhập địa chỉ thủ công.',
            2: 'Không thể xác định vị trí GPS lúc này. Hãy thử lại hoặc chọn trực tiếp trên bản đồ.',
            3: 'Hết thời gian chờ tín hiệu GPS. Vui lòng thử lại.'
          };
          reject(new Error(messages[err.code] || 'Không thể lấy tọa độ GPS.'));
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
      );
    });
  }

  function ensureLeaflet() {
    if (global.L) return Promise.resolve(global.L);
    if (leafletPromise) return leafletPromise;
    leafletPromise = new Promise((resolve, reject) => {
      if (!document.getElementById('leaflet-css-cdn')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css-cdn';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => resolve(global.L);
      script.onerror = () => reject(new Error('Không thể tải thư viện bản đồ vệ tinh.'));
      document.head.appendChild(script);
    });
    return leafletPromise;
  }

  function makePinIcon(L, color, labelChar) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="44" viewBox="0 0 34 44">
      <path d="M17 1C8.2 1 1 8.2 1 17c0 11.4 16 25.5 16 25.5S33 28.4 33 17C33 8.2 25.8 1 17 1z" fill="${color}" stroke="#ffffff" stroke-width="2.5"/>
      <circle cx="17" cy="16.5" r="7.5" fill="#ffffff"/>
      <text x="17" y="20.5" text-anchor="middle" font-family="Arial,sans-serif" font-size="11" font-weight="800" fill="${color}">${labelChar}</text>
    </svg>`;
    return L.divIcon({
      className: 'gps-custom-pin',
      html: svg,
      iconSize: [34, 44],
      iconAnchor: [17, 43],
      popupAnchor: [0, -38]
    });
  }

  async function mountSatelliteMap(container, options = {}) {
    const L = await ensureLeaflet();
    if (!container) return null;

    const initialLat = Number.isFinite(options.lat) ? options.lat : 10.8019;
    const initialLng = Number.isFinite(options.lng) ? options.lng : 106.7145;
    const initialZoom = options.zoom || 15;

    const map = L.map(container, {
      center: [initialLat, initialLng],
      zoom: initialZoom,
      zoomControl: true
    });

    const satelliteTiles = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 19, attribution: 'Vệ tinh © Esri World Imagery' }
    );
    const satelliteLabels = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 19, opacity: 0.9 }
    );
    const satelliteGroup = L.layerGroup([satelliteTiles, satelliteLabels]);

    const streetTiles = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      { maxZoom: 19, attribution: '© OpenStreetMap' }
    );

    let mode = 'satellite';
    satelliteGroup.addTo(map);

    const setMode = nextMode => {
      if (nextMode === mode) return;
      mode = nextMode;
      if (mode === 'satellite') {
        map.removeLayer(streetTiles);
        satelliteGroup.addTo(map);
      } else {
        map.removeLayer(satelliteGroup);
        streetTiles.addTo(map);
      }
    };

    return {
      L,
      map,
      setMode,
      getMode: () => mode,
      studentIcon: makePinIcon(L, '#059669', 'SV'),
      companyIcon: makePinIcon(L, '#dc2626', 'CT')
    };
  }

  function injectStyles() {
    if (document.getElementById('gps-map-module-styles')) return;
    const style = document.createElement('style');
    style.id = 'gps-map-module-styles';
    style.textContent = `
      .gps-custom-pin { background: transparent; border: none; }
      .gps-card { background: #fff; border: 1px solid var(--border, #e2e8f0); border-radius: 16px; padding: 20px; }
      .gps-map-wrap { position: relative; width: 100%; height: 320px; border-radius: 14px; overflow: hidden; border: 1px solid #cbd5e1; background: #0f172a; }
      .gps-map-layer-toggle {
        position: absolute; top: 10px; right: 10px; z-index: 500;
        display: inline-flex; background: rgba(15, 23, 42, 0.85); padding: 3px; border-radius: 10px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.25); backdrop-filter: blur(6px);
      }
      .gps-map-layer-toggle button {
        border: none; background: transparent; color: #e2e8f0; font-size: 12px; font-weight: 600;
        padding: 5px 10px; border-radius: 8px; cursor: pointer; transition: .15s;
      }
      .gps-map-layer-toggle button.active { background: #10b981; color: #ffffff; }
      .gps-distance-banner {
        display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px;
        padding: 12px 14px; border-radius: 12px; border: 1px solid #cbd5e1; background: #f8fafc;
        margin-bottom: 12px; font-size: 13.5px;
      }
      .gps-prox-pill {
        display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: 999px;
        font-size: 12px; font-weight: 700; border: 1px solid transparent;
      }
      .gps-modal-backdrop {
        position: fixed; inset: 0; z-index: 9999; background: rgba(15, 23, 42, 0.65);
        backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; padding: 16px;
      }
      .gps-modal-box {
        width: min(760px, 100%); max-height: 92vh; overflow-y: auto; background: #ffffff;
        border-radius: 18px; padding: 20px; box-shadow: 0 24px 60px rgba(15, 23, 42, 0.35);
      }
      .gps-modal-head {
        display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
        margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px solid #e2e8f0;
      }
      .gps-modal-head h3 { margin: 0; font-size: 18px; color: #0f172a; }
      .gps-modal-head p { margin: 4px 0 0; font-size: 13px; color: #64748b; }
      .gps-modal-close {
        border: 1px solid #cbd5e1; background: #fff; width: 34px; height: 34px; border-radius: 10px;
        font-size: 18px; cursor: pointer; color: #475569; flex-shrink: 0;
      }
      .gps-modal-actions {
        display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; justify-content: space-between; align-items: center;
      }
      .gps-apply-banner {
        padding: 12px 14px; border-radius: 12px; border: 1px solid #bbf7d0; background: #f0fdf4;
        margin-bottom: 14px; font-size: 13px; color: #1e293b;
      }
      .gps-apply-banner-row {
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
      }
    `;
    document.head.appendChild(style);
  }

  async function renderCompanyDistanceWidget(container, jobOrCompany) {
    injectStyles();
    const company = findCompanyForJob(jobOrCompany);
    if (!container || !company) return;

    const mapId = `gpsSatMap_${Math.random().toString(36).slice(2, 9)}`;
    container.innerHTML = `
      <div class="gps-distance-banner" data-gps-summary></div>
      <div class="gps-map-wrap">
        <div class="gps-map-layer-toggle" role="group" aria-label="Chế độ bản đồ">
          <button type="button" class="active" data-layer="satellite"><i class="fas fa-satellite"></i> Vệ tinh</button>
          <button type="button" data-layer="street"><i class="fas fa-map"></i> Bản đồ</button>
        </div>
        <div id="${mapId}" style="width:100%;height:100%;"></div>
      </div>
      <div class="gps-modal-actions">
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="btn btn-outline" data-gps-detect style="padding:7px 12px;font-size:13px;">
            <i class="fas fa-location-crosshairs"></i> Định vị GPS của tôi
          </button>
          <a href="${location.pathname.includes('/pages/') ? 'ho-so.html#gps-location-card' : 'pages/ho-so.html#gps-location-card'}" class="btn btn-outline" style="padding:7px 12px;font-size:13px;">
            <i class="fas fa-house-user"></i> Đổi chỗ ở trong Hồ sơ
          </a>
        </div>
        <a data-gps-gmaps target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="padding:7px 14px;font-size:13px;">
          <i class="fas fa-diamond-turn-right"></i> Chỉ đường Google Maps
        </a>
      </div>
    `;

    const summaryEl = container.querySelector('[data-gps-summary]');
    const gmapsLink = container.querySelector('[data-gps-gmaps]');
    const detectBtn = container.querySelector('[data-gps-detect]');
    const mapDiv = document.getElementById(mapId);

    let mapApi = null;
    let studentMarker = null;
    let companyMarker = null;
    let routeLine = null;

    const updateView = () => {
      const studentLoc = getStudentLocation();
      const cLat = Number(company.Lat);
      const cLng = Number(company.Lng);

      if (studentLoc) {
        const km = haversineKm(studentLoc.lat, studentLoc.lng, cLat, cLng);
        const prox = evaluateProximity(km);
        summaryEl.innerHTML = `
          <div>
            <div style="font-weight:700;color:#0f172a;margin-bottom:3px;">
              <i class="fas fa-building" style="color:#dc2626;"></i> ${escHtml(company.TenDoanhNghiep)}
              <span style="font-weight:400;color:#64748b;">· ${escHtml(company.DiaChi || '')}</span>
            </div>
            <div style="color:#475569;font-size:12.5px;">
              <i class="fas fa-house-user" style="color:#059669;"></i> Chỗ ở hiện tại: <strong>${escHtml(studentLoc.address)}</strong>
            </div>
          </div>
          <div style="text-align:right;">
            <span class="gps-prox-pill" style="background:${prox.bg};color:${prox.color};border-color:${prox.border};">
              <i class="fas fa-route"></i> ${prox.kmText} · ${prox.timeText} · ${prox.label}
            </span>
          </div>
        `;
        gmapsLink.href = `https://www.google.com/maps/dir/?api=1&origin=${studentLoc.lat},${studentLoc.lng}&destination=${cLat},${cLng}&travelmode=driving`;
      } else {
        summaryEl.innerHTML = `
          <div>
            <div style="font-weight:700;color:#0f172a;margin-bottom:3px;">
              <i class="fas fa-building" style="color:#dc2626;"></i> ${escHtml(company.TenDoanhNghiep)}
              <span style="font-weight:400;color:#64748b;">· ${escHtml(company.DiaChi || '')}</span>
            </div>
            <div style="color:#b45309;font-size:12.5px;">
              <i class="fas fa-circle-info"></i> Bạn chưa định vị chỗ ở hiện tại. Bấm <strong>"Định vị GPS của tôi"</strong> để đo khoảng cách chính xác.
            </div>
          </div>
        `;
        gmapsLink.href = `https://www.google.com/maps/search/?api=1&query=${cLat},${cLng}`;
      }

      if (!mapApi) return;
      const { L, map, studentIcon, companyIcon } = mapApi;
      if (companyMarker) map.removeLayer(companyMarker);
      if (studentMarker) map.removeLayer(studentMarker);
      if (routeLine) map.removeLayer(routeLine);

      companyMarker = L.marker([cLat, cLng], { icon: companyIcon })
        .addTo(map)
        .bindPopup(`<strong>${escHtml(company.TenDoanhNghiep)}</strong><br><small>${escHtml(company.DiaChi || '')}</small>`);

      if (studentLoc) {
        studentMarker = L.marker([studentLoc.lat, studentLoc.lng], { icon: studentIcon })
          .addTo(map)
          .bindPopup(`<strong>Chỗ ở của bạn</strong><br><small>${escHtml(studentLoc.address)}</small>`);
        routeLine = L.polyline([[studentLoc.lat, studentLoc.lng], [cLat, cLng]], {
          color: '#34d399',
          weight: 3.5,
          dashArray: '8 8',
          opacity: 0.95
        }).addTo(map);
        map.fitBounds([[studentLoc.lat, studentLoc.lng], [cLat, cLng]], { padding: [45, 45], maxZoom: 15 });
      } else {
        map.setView([cLat, cLng], 16);
        companyMarker.openPopup();
      }
    };

    try {
      mapApi = await mountSatelliteMap(mapDiv, { lat: Number(company.Lat), lng: Number(company.Lng), zoom: 16 });
      container.querySelectorAll('.gps-map-layer-toggle button').forEach(btn => {
        btn.addEventListener('click', () => {
          container.querySelectorAll('.gps-map-layer-toggle button').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          mapApi.setMode(btn.dataset.layer);
        });
      });
      updateView();
      setTimeout(() => mapApi?.map?.invalidateSize(), 180);
    } catch (err) {
      mapDiv.innerHTML = `<div style="color:#fff;padding:24px;text-align:center;">${escHtml(err.message)}</div>`;
      updateView();
    }

    detectBtn.addEventListener('click', async () => {
      const oldHtml = detectBtn.innerHTML;
      detectBtn.disabled = true;
      detectBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Đang lấy GPS...';
      try {
        const loc = await detectCurrentGPS();
        saveStudentLocation(loc);
        updateView();
      } catch (err) {
        alert(err.message);
      } finally {
        detectBtn.disabled = false;
        detectBtn.innerHTML = oldHtml;
      }
    });

    const onLocUpdated = () => updateView();
    global.addEventListener('student-location-updated', onLocUpdated);
    return { updateView, destroy: () => global.removeEventListener('student-location-updated', onLocUpdated) };
  }

  function openCompanySatelliteModal(jobOrCompany) {
    injectStyles();
    const company = findCompanyForJob(jobOrCompany);
    if (!company) return;

    document.querySelector('.gps-modal-backdrop')?.remove();
    const backdrop = document.createElement('div');
    backdrop.className = 'gps-modal-backdrop';
    backdrop.innerHTML = `
      <div class="gps-modal-box" role="dialog" aria-modal="true" aria-label="Bản đồ vệ tinh vị trí công ty">
        <div class="gps-modal-head">
          <div>
            <h3><i class="fas fa-satellite" style="color:#059669;"></i> Vị trí vệ tinh: ${escHtml(company.TenDoanhNghiep)}</h3>
            <p>${escHtml(company.DiaChi || 'Việt Nam')} — Xem khoảng cách từ chỗ ở hiện tại của bạn</p>
          </div>
          <button type="button" class="gps-modal-close" aria-label="Đóng">&times;</button>
        </div>
        <div data-gps-modal-body></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    let widgetHandle = null;
    const close = () => {
      widgetHandle?.destroy?.();
      backdrop.remove();
    };
    backdrop.querySelector('.gps-modal-close').addEventListener('click', close);
    backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
    document.addEventListener('keydown', function onKey(e) {
      if (e.key === 'Escape') {
        close();
        document.removeEventListener('keydown', onKey);
      }
    });

    renderCompanyDistanceWidget(backdrop.querySelector('[data-gps-modal-body]'), company)
      .then(h => { widgetHandle = h; });
  }

  global.GPSMap = {
    getStudentLocation,
    saveStudentLocation,
    detectCurrentGPS,
    geocodeAddress,
    reverseGeocode,
    haversineKm,
    evaluateProximity,
    findCompanyForJob,
    mountSatelliteMap,
    renderCompanyDistanceWidget,
    openCompanySatelliteModal,
    injectStyles
  };
})(window);
