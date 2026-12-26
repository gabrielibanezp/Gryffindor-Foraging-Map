(function () {
  const { width: W, height: H } = window.MAP_INFO;
  const ROUTES = window.ROUTES;
  const STORE_KEY = "gryffindor-field-guide-progress";
  const EDIT_MODE = location.hash === "#edit";

  // pixel (x dari kiri, y dari atas) -> koordinat Leaflet
  const toLatLng = (x, y) => [H - y, x];
  const bounds = [[0, 0], [H, W]];

  // ---------- state ----------
  let progress = {};
  try { progress = JSON.parse(localStorage.getItem(STORE_KEY)) || {}; } catch (e) { }
  const save = () => localStorage.setItem(STORE_KEY, JSON.stringify(progress));
  const isDone = (rid, i) => !!(progress[rid] && progress[rid][i]);

  let currentId = ROUTES[0].id;
  let activeStep = -1;

  // ---------- map ----------
  const map = L.map("map", {
    crs: L.CRS.Simple,
    minZoom: -1,
    maxZoom: 3,
    zoomSnap: 0.25,
    zoomDelta: 0.5,
    attributionControl: false,
    maxBounds: [[-200, -200], [H + 200, W + 200]],
  });
  const baseLayer = L.imageOverlay(window.MAP_INFO.base, bounds).addTo(map);
  map.fitBounds(bounds);

  const routeLayers = {};
  const markerGroups = {};
  ROUTES.forEach((r) => {
    routeLayers[r.id] = L.imageOverlay(r.overlay, bounds, { className: "route-layer" });
    markerGroups[r.id] = L.layerGroup();
  });

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const tabsEl = $("tabs"), stepsEl = $("steps"), summaryEl = $("summary");
  const showAllEl = $("show-all"), showOrigEl = $("show-original");

  ROUTES.forEach((r) => {
    const b = document.createElement("button");
    b.className = "tab";
    b.dataset.id = r.id;
    b.setAttribute("role", "tab");
    b.innerHTML = `<img class="tab-icon" src="${r.icon}" alt="" style="border-color:${r.color}">${r.name}`;
    b.onclick = () => selectRoute(r.id);
    tabsEl.appendChild(b);
  });

  $("legend").innerHTML = ROUTES.map(
    (r) => `<div><img src="${r.icon}" alt=""><i style="background:${r.color}"></i>${r.name}</div>`
  ).join("");

  function pinIcon(route, i) {
    const cls = ["pin"];
    if (isDone(route.id, i)) cls.push("done");
    if (route.id === currentId && i === activeStep) cls.push("active");
    return L.divIcon({
      className: "",
      html: `<div class="${cls.join(" ")}" style="border-color:${route.color};background-image:url('${route.icon}')"><span style="background:${route.color}">${i + 1}</span></div>`,
      iconSize: [34, 34],
      iconAnchor: [17, 17],
    });
  }

  function buildMarkers(route) {
    const g = markerGroups[route.id];
    g.clearLayers();
    route.steps.forEach((s, i) => {
      if (s.radius) {
        L.circle(toLatLng(s.x, s.y), {
          radius: s.radius,
          color: route.color,
          weight: 2,
          dashArray: "5 4",
          fillColor: route.color,
          fillOpacity: 0.18,
          interactive: false,
        }).addTo(g);
      }
      L.marker(toLatLng(s.x, s.y), { icon: pinIcon(route, i), riseOnHover: true })
        .bindPopup(`<b>${i + 1}. ${s.title}</b><br>${s.text}`)
        .on("click", () => { if (route.id === currentId) setActive(i, false); })
        .addTo(g);
    });
  }

  function refreshLayers() {
    const showAll = showAllEl.checked;
    ROUTES.forEach((r) => {
      const visible = showAll || r.id === currentId;
      const layer = routeLayers[r.id];
      if (visible) layer.addTo(map); else layer.remove();
      if (r.id === currentId) {
        buildMarkers(r);
        markerGroups[r.id].addTo(map);
        layer.bringToFront();
      } else {
        markerGroups[r.id].remove();
      }
    });
  }

  function renderSteps() {
    const route = ROUTES.find((r) => r.id === currentId);
    summaryEl.innerHTML = `<img src="${route.icon}" alt="">`;
    summaryEl.append(route.summary);
    stepsEl.innerHTML = "";
    route.steps.forEach((s, i) => {
      const li = document.createElement("li");
      li.className = "step" + (isDone(route.id, i) ? " done" : "") + (i === activeStep ? " active" : "");
      li.innerHTML = `
        <span class="num" style="background:${route.color};color:#1a0d0a">${i + 1}</span>
        <div><p class="step-title"></p><p class="step-text"></p></div>
        <input type="checkbox" aria-label="Udah lewat" ${isDone(route.id, i) ? "checked" : ""}/>`;
      li.querySelector(".step-title").textContent = s.title;
      li.querySelector(".step-text").textContent = s.text;
      li.onclick = (e) => { if (e.target.tagName !== "INPUT") setActive(i, true); };
      li.querySelector("input").onchange = (e) => toggleDone(i, e.target.checked);
      stepsEl.appendChild(li);
    });
    const done = route.steps.filter((_, i) => isDone(route.id, i)).length;
    $("progress-fill").style.width = (100 * done) / route.steps.length + "%";
    $("progress-text").textContent = `${done}/${route.steps.length}`;
  }

  function selectRoute(id) {
    currentId = id;
    activeStep = -1;
    [...tabsEl.children].forEach((b) => b.classList.toggle("active", b.dataset.id === id));
    refreshLayers();
    renderSteps();
    const route = ROUTES.find((r) => r.id === id);
    const pts = route.steps.map((s) => toLatLng(s.x, s.y));
    map.flyToBounds(L.latLngBounds(pts).pad(0.25), { duration: 0.6 });
  }

  function setActive(i, fly) {
    activeStep = i;
    const route = ROUTES.find((r) => r.id === currentId);
    buildMarkers(route);
    renderSteps();
    const s = route.steps[i];
    if (fly) map.flyTo(toLatLng(s.x, s.y), Math.max(map.getZoom(), 1), { duration: 0.6 });
    stepsEl.children[i].scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function toggleDone(i, val) {
    progress[currentId] = progress[currentId] || {};
    progress[currentId][i] = val;
    save();
    buildMarkers(ROUTES.find((r) => r.id === currentId));
    renderSteps();
  }

  showAllEl.onchange = refreshLayers;
  showOrigEl.onchange = () => {
    baseLayer.setUrl(showOrigEl.checked ? window.MAP_INFO.original : window.MAP_INFO.base);
    // peta asli udah ada coretan rutenya, jadi overlay disembunyiin biar nggak dobel
    Object.values(routeLayers).forEach((l) => l.getElement() && l.getElement().classList.toggle("dim", showOrigEl.checked));
  };
  $("reset").onclick = () => {
    if (!confirm("Reset semua centang?")) return;
    progress = {};
    save();
    selectRoute(currentId);
  };

  // ---------- mode edit: klik peta -> koordinat ----------
  if (EDIT_MODE) {
    map.on("click", (e) => {
      const x = Math.round(e.latlng.lng), y = Math.round(H - e.latlng.lat);
      const txt = `x: ${x}, y: ${y},`;
      L.popup().setLatLng(e.latlng).setContent(`<b>Koordinat</b><br><code>${txt}</code>`).openOn(map);
      console.log(txt);
      if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => { });
    });
  }

  selectRoute(currentId);
})();

