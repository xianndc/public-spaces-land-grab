/**
 * Public Spaces Land Grab - Interactive Web Map Application
 * Author: Antigravity Assistant & Sticky Comics
 */

(function () {
  "use strict";

  // State Management
  let allSites = [];
  let filteredSites = [];
  let currentSiteIndex = -1;
  let activeMarker = null;
  let markersMap = new Map(); // id -> L.marker
  let map = null;
  let markersLayerGroup = null;
  let currentFilter = "all";
  let searchQuery = "";

  // DC Landmark Coordinates
  const DC_CENTER = [38.891, -77.038];
  const DEFAULT_ZOOM = 14;

  // Tile Providers
  const TILE_LAYERS = {
    positron: L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 20,
      }
    ),
    darkmatter: L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 20,
      }
    ),
    satellite: L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      {
        attribution:
          "Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community",
        maxZoom: 19,
      }
    ),
    osm: L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }),
  };

  // DOM Elements
  const elDrawer = document.getElementById("drawer");
  const elDrawerClose = document.getElementById("drawer-close");
  const elDrawerBadges = document.getElementById("drawer-badges");
  const elDrawerTitle = document.getElementById("drawer-title");
  const elDrawerSubtitle = document.getElementById("drawer-subtitle");
  const elArticleSection = document.getElementById("drawer-article-section");
  const elPropertyTable = document.getElementById("drawer-properties");
  const elDrawerDesc = document.getElementById("drawer-description");
  const elAddressText = document.getElementById("drawer-address-text");
  const elGmapsLink = document.getElementById("drawer-gmaps-link");
  const elCopyAddressBtn = document.getElementById("drawer-copy-address");
  const elPrevSiteBtn = document.getElementById("tour-prev-btn");
  const elNextSiteBtn = document.getElementById("tour-next-btn");
  const elTourIndicator = document.getElementById("tour-indicator");
  const elSearchInput = document.getElementById("search-input");
  const elClearSearch = document.getElementById("clear-search-btn");
  const elSiteCount = document.getElementById("site-count");
  const elResetViewBtn = document.getElementById("reset-view-btn");
  const elFitAllBtn = document.getElementById("fit-all-btn");

  // Initialize Application
  async function init() {
    initMap();
    await loadData();
    setupEventListeners();
    applyFilterAndSearch();

    // Check for hash link on load
    handleUrlHash();
  }

  // Initialize Leaflet Map
  function initMap() {
    map = L.map("map", {
      center: DC_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      layers: [TILE_LAYERS.positron],
    });

    // Custom positioned zoom control
    L.control
      .zoom({
        position: "topright",
      })
      .addTo(map);

    // Layer switcher control
    L.control
      .layers(
        {
          "CartoDB Positron (Light)": TILE_LAYERS.positron,
          "CartoDB Dark Matter": TILE_LAYERS.darkmatter,
          "Satellite (Esri)": TILE_LAYERS.satellite,
          OpenStreetMap: TILE_LAYERS.osm,
        },
        null,
        { position: "topright" }
      )
      .addTo(map);

    markersLayerGroup = L.layerGroup().addTo(map);

    // Map click to close drawer if clicking blank map
    map.on("click", (e) => {
      // Only close if not clicking a marker
      if (!e.originalEvent._markerClicked) {
        closeDrawer();
      }
    });
  }

  // Load Dataset (from window.SITES_DATA or fetch)
  async function loadData() {
    if (window.SITES_DATA && Array.isArray(window.SITES_DATA)) {
      allSites = window.SITES_DATA;
    } else {
      try {
        const resp = await fetch("data/sites.json");
        allSites = await resp.json();
      } catch (err) {
        console.error("Failed to fetch data/sites.json", err);
      }
    }

    filteredSites = [...allSites];
    updateFilterCounts();
  }

  // Generate Marker SVG Icons
  function createMarkerIcon(site) {
    const hasArticle = site.links && site.links.length > 0;
    const isTrump = site.isTrumpProject;
    const isClosed = site.publicAccessibility && site.publicAccessibility.toLowerCase().includes("closed");
    const isRestricted = site.publicAccessibility && site.publicAccessibility.toLowerCase().includes("restricted");

    let markerClass = "custom-marker";
    let bgColor = "#2563eb"; // default blue
    let iconSvg = "";
    let size = 30;

    if (hasArticle) {
      markerClass += " has-article";
      bgColor = "#dc2626"; // vibrant red/crimson
      size = 36;
      iconSvg = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/>
          <path d="M18 14h-8"/>
          <path d="M15 18h-5"/>
          <path d="M10 6h8v4h-8V6Z"/>
        </svg>`;
    } else if (isClosed) {
      bgColor = "#991b1b"; // dark red
      size = 32;
      iconSvg = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/>
          <line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>
        </svg>`;
    } else if (isTrump) {
      bgColor = "#d97706"; // amber vanity
      size = 32;
      iconSvg = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>`;
    } else if (isRestricted) {
      bgColor = "#475569"; // slate restricted
      size = 28;
      iconSvg = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>`;
    } else {
      // Standard public park / landmark
      bgColor = "#2563eb";
      size = 28;
      iconSvg = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z"/>
          <circle cx="12" cy="10" r="3"/>
        </svg>`;
    }

    const html = `
      <div class="${markerClass}" style="width: ${size}px; height: ${size}px;">
        <div class="custom-marker-inner" style="background-color: ${bgColor};">
          ${iconSvg}
        </div>
      </div>
    `;

    return L.divIcon({
      html: html,
      className: "custom-div-icon",
      iconSize: [size, size],
      iconAnchor: [size / 2, size / 2],
      tooltipAnchor: [0, -size / 2],
    });
  }

  // Render Markers on Map
  function renderMarkers() {
    markersLayerGroup.clearLayers();
    markersMap.clear();

    filteredSites.forEach((site, index) => {
      if (typeof site.lat !== "number" || typeof site.lng !== "number") return;

      const icon = createMarkerIcon(site);
      const marker = L.marker([site.lat, site.lng], { icon: icon });

      // Hover Tooltip
      const tooltipContent = `
        <strong>${escapeHtml(site.place)}</strong>
        ${site.projectName ? `<br><span style="color:#fbbf24">${escapeHtml(site.projectName)}</span>` : ""}
        ${site.links && site.links.length > 0 ? `<br><span style="color:#f87171">📰 Article available</span>` : ""}
      `;
      marker.bindTooltip(tooltipContent, {
        direction: "top",
        offset: [0, -10],
        className: "custom-tooltip",
      });

      marker.on("click", (e) => {
        if (e.originalEvent) {
          e.originalEvent._markerClicked = true;
        }
        openDrawer(site, index);
      });

      marker.addTo(markersLayerGroup);
      markersMap.set(site.id, marker);
    });

    updateCounter();
  }

  // Open Drawer with Site Information
  function openDrawer(site, index) {
    currentSiteIndex = index !== undefined ? index : filteredSites.findIndex((s) => s.id === site.id);

    // Update active marker styling
    if (activeMarker) {
      const el = activeMarker.getElement();
      if (el) el.querySelector(".custom-marker")?.classList.remove("selected");
    }

    const marker = markersMap.get(site.id);
    if (marker) {
      activeMarker = marker;
      const el = marker.getElement();
      if (el) el.querySelector(".custom-marker")?.classList.add("selected");
    }

    // Populate Badges
    elDrawerBadges.innerHTML = "";
    if (site.links && site.links.length > 0) {
      elDrawerBadges.appendChild(createBadge("Sticky Comics Investigation", "badge-article"));
    }
    if (site.isTrumpProject) {
      elDrawerBadges.appendChild(createBadge("Vanity Project", "badge-vanity"));
    }
    if (site.publicAccessibility) {
      const isClosed = site.publicAccessibility.toLowerCase().includes("closed");
      elDrawerBadges.appendChild(
        createBadge(site.publicAccessibility, isClosed ? "badge-closed" : "badge-public")
      );
    }
    if (site.category) {
      elDrawerBadges.appendChild(createBadge(site.category, ""));
    }

    // Populate Title & Subtitle
    elDrawerTitle.textContent = site.place;
    if (site.projectName) {
      elDrawerSubtitle.textContent = `Project: ${site.projectName}`;
      elDrawerSubtitle.style.display = "block";
    } else {
      elDrawerSubtitle.style.display = "none";
    }

    // Populate Substack Article Feature
    if (site.links && site.links.length > 0) {
      const firstLink = site.links[0];
      elArticleSection.innerHTML = `
        <div class="article-feature-card">
          <div class="article-feature-header">
            <span>📰 Featured Sticky Comics Investigation</span>
          </div>
          <div class="article-feature-title">
            "${escapeHtml(firstLink.title || "Read the full investigative report on Sticky Comics")}"
          </div>
          <a href="${escapeHtml(firstLink.url)}" target="_blank" rel="noopener noreferrer" class="article-feature-link">
            Read on Substack &rarr;
          </a>
        </div>
      `;
      elArticleSection.style.display = "block";
    } else {
      elArticleSection.innerHTML = "";
      elArticleSection.style.display = "none";
    }

    // Populate Property Rows
    elPropertyTable.innerHTML = "";
    if (site.projectStatus) {
      addPropertyRow("Status", site.projectStatus, site.projectStatus.toLowerCase().includes("threat") ? "highlight-danger" : "");
    }
    if (site.whoOwnsIt) {
      addPropertyRow("Who owns it", site.whoOwnsIt);
    }
    if (site.whoWantsIt) {
      addPropertyRow("Who wants it", site.whoWantsIt, "highlight-warning");
    }
    if (site.publicAccessibility) {
      addPropertyRow("Accessibility", site.publicAccessibility);
    }
    if (site.projectStart) {
      addPropertyRow("Project Start", site.projectStart);
    }

    // Description
    elDrawerDesc.textContent = site.description || "No description currently recorded in dataset.";

    // Address & Actions
    elAddressText.textContent = site.address || "Washington, DC";
    elGmapsLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      site.address || `${site.lat},${site.lng}`
    )}`;

    // Update Tour Nav Buttons
    updateTourControls();

    // Open drawer CSS
    elDrawer.classList.add("open");

    // Center map smoothly (offset slightly on desktop so marker is not hidden beneath drawer)
    centerMapOnSite(site);

    // Update URL Hash without reload
    history.replaceState(null, "", `#${site.id}`);
  }

  // Smoothly center map taking drawer width into account
  function centerMapOnSite(site) {
    if (!map || typeof site.lat !== "number") return;

    const zoom = Math.max(map.getZoom(), 15);
    const targetLatLng = L.latLng(site.lat, site.lng);

    // On desktop, shift map center slightly east so point stays visible to the left of the drawer
    if (window.innerWidth > 768) {
      const targetPoint = map.project(targetLatLng, zoom);
      const shiftedPoint = targetPoint.add([150, 0]);
      const shiftedLatLng = map.unproject(shiftedPoint, zoom);
      map.flyTo(shiftedLatLng, zoom, { duration: 0.6 });
    } else {
      map.flyTo(targetLatLng, zoom, { duration: 0.6 });
    }
  }

  function closeDrawer() {
    elDrawer.classList.remove("open");
    if (activeMarker) {
      const el = activeMarker.getElement();
      if (el) el.querySelector(".custom-marker")?.classList.remove("selected");
      activeMarker = null;
    }
    currentSiteIndex = -1;
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }

  function addPropertyRow(label, value, extraClass = "") {
    const row = document.createElement("div");
    row.className = "property-row";
    row.innerHTML = `
      <div class="property-label">${escapeHtml(label)}</div>
      <div class="property-value ${extraClass}">${escapeHtml(value)}</div>
    `;
    elPropertyTable.appendChild(row);
  }

  function createBadge(text, className) {
    const badge = document.createElement("span");
    badge.className = `drawer-badge ${className}`;
    badge.textContent = text;
    return badge;
  }

  // Update Tour Next / Prev Buttons
  function updateTourControls() {
    if (filteredSites.length <= 1) {
      elPrevSiteBtn.disabled = true;
      elNextSiteBtn.disabled = true;
      elTourIndicator.textContent = "1 of 1";
      return;
    }

    elPrevSiteBtn.disabled = currentSiteIndex <= 0;
    elNextSiteBtn.disabled = currentSiteIndex >= filteredSites.length - 1;
    elTourIndicator.textContent = `${currentSiteIndex + 1} of ${filteredSites.length}`;
  }

  // Tour Navigation
  function navigateTour(direction) {
    const nextIndex = currentSiteIndex + direction;
    if (nextIndex >= 0 && nextIndex < filteredSites.length) {
      openDrawer(filteredSites[nextIndex], nextIndex);
    }
  }

  // Filter & Search Logic
  function applyFilterAndSearch() {
    const query = searchQuery.trim().toLowerCase();

    filteredSites = allSites.filter((site) => {
      // 1. Category / Attribute Filter
      if (currentFilter === "articles") {
        if (!site.links || site.links.length === 0) return false;
      } else if (currentFilter === "vanity") {
        if (!site.isTrumpProject) return false;
      } else if (currentFilter === "waterfront") {
        const cat = (site.category || "").toLowerCase();
        const desc = (site.description || "").toLowerCase();
        const place = (site.place || "").toLowerCase();
        if (
          !cat.includes("waterfront") &&
          !desc.includes("waterfront") &&
          !place.includes("potomac") &&
          !place.includes("basin") &&
          !place.includes("bridge")
        ) {
          return false;
        }
      } else if (currentFilter === "closed") {
        const access = (site.publicAccessibility || "").toLowerCase();
        if (!access.includes("closed") && !access.includes("restricted")) return false;
      }

      // 2. Search Query Matching
      if (query) {
        const matchPlace = (site.place || "").toLowerCase().includes(query);
        const matchProj = (site.projectName || "").toLowerCase().includes(query);
        const matchDesc = (site.description || "").toLowerCase().includes(query);
        const matchAddr = (site.address || "").toLowerCase().includes(query);
        const matchOwn = (site.whoOwnsIt || "").toLowerCase().includes(query);
        const matchWant = (site.whoWantsIt || "").toLowerCase().includes(query);
        if (!matchPlace && !matchProj && !matchDesc && !matchAddr && !matchOwn && !matchWant) {
          return false;
        }
      }

      return true;
    });

    renderMarkers();

    // If currently selected site is now filtered out, close drawer
    if (currentSiteIndex !== -1) {
      const stillVisible = filteredSites.some((s) => s.id === allSites[currentSiteIndex]?.id);
      if (!stillVisible) {
        closeDrawer();
      } else {
        currentSiteIndex = filteredSites.findIndex((s) => s.id === allSites[currentSiteIndex]?.id);
        updateTourControls();
      }
    }
  }

  function updateFilterCounts() {
    const countAll = allSites.length;
    const countArticles = allSites.filter((s) => s.links && s.links.length > 0).length;
    const countVanity = allSites.filter((s) => s.isTrumpProject).length;
    const countWaterfront = allSites.filter((s) => {
      const str = `${s.category} ${s.description} ${s.place}`.toLowerCase();
      return str.includes("waterfront") || str.includes("potomac") || str.includes("basin") || str.includes("bridge");
    }).length;
    const countClosed = allSites.filter((s) => {
      const a = (s.publicAccessibility || "").toLowerCase();
      return a.includes("closed") || a.includes("restricted");
    }).length;

    const elBadgeAll = document.getElementById("badge-count-all");
    const elBadgeArt = document.getElementById("badge-count-articles");
    const elBadgeVanity = document.getElementById("badge-count-vanity");
    const elBadgeWater = document.getElementById("badge-count-waterfront");
    const elBadgeClosed = document.getElementById("badge-count-closed");

    if (elBadgeAll) elBadgeAll.textContent = countAll;
    if (elBadgeArt) elBadgeArt.textContent = countArticles;
    if (elBadgeVanity) elBadgeVanity.textContent = countVanity;
    if (elBadgeWater) elBadgeWater.textContent = countWaterfront;
    if (elBadgeClosed) elBadgeClosed.textContent = countClosed;
  }

  function updateCounter() {
    if (elSiteCount) {
      elSiteCount.textContent = `Showing ${filteredSites.length} of ${allSites.length} sites`;
    }
  }

  // Event Listeners
  function setupEventListeners() {
    // Drawer Close Button
    elDrawerClose.addEventListener("click", closeDrawer);

    // Tour Next / Prev
    elPrevSiteBtn.addEventListener("click", () => navigateTour(-1));
    elNextSiteBtn.addEventListener("click", () => navigateTour(1));

    // Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeDrawer();
      } else if (elDrawer.classList.contains("open")) {
        if (e.key === "ArrowLeft") {
          navigateTour(-1);
        } else if (e.key === "ArrowRight") {
          navigateTour(1);
        }
      }
    });

    // Copy Address Button
    elCopyAddressBtn.addEventListener("click", () => {
      const address = elAddressText.textContent;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(address).then(() => {
          const original = elCopyAddressBtn.innerHTML;
          elCopyAddressBtn.innerHTML = `<span>✓ Copied</span>`;
          setTimeout(() => {
            elCopyAddressBtn.innerHTML = original;
          }, 1800);
        });
      }
    });

    // Filter Pills
    const filterPills = document.querySelectorAll(".filter-pill");
    filterPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        filterPills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        currentFilter = pill.getAttribute("data-filter");
        applyFilterAndSearch();
      });
    });

    // Search Input
    elSearchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      elClearSearch.style.display = searchQuery ? "block" : "none";
      applyFilterAndSearch();
    });

    elClearSearch.addEventListener("click", () => {
      elSearchInput.value = "";
      searchQuery = "";
      elClearSearch.style.display = "none";
      applyFilterAndSearch();
      elSearchInput.focus();
    });

    // Reset View Button
    elResetViewBtn.addEventListener("click", () => {
      map.flyTo(DC_CENTER, DEFAULT_ZOOM, { duration: 0.8 });
    });

    // Fit All Markers Button
    elFitAllBtn.addEventListener("click", () => {
      if (filteredSites.length > 0) {
        const bounds = L.latLngBounds(filteredSites.map((s) => [s.lat, s.lng]));
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
      }
    });

    // Popstate / Hashchange
    window.addEventListener("hashchange", handleUrlHash);
  }

  function handleUrlHash() {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;

    const site = allSites.find((s) => s.id === hash);
    if (site) {
      // Ensure filter doesn't hide it
      openDrawer(site);
    }
  }

  // Utility to escape HTML
  function escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // Run on DOM Ready
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
