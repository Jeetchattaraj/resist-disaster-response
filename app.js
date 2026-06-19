/* -------------------------------------------------------------
   RESISTX // TACTICAL SIMULATION ENGINE (LEAFLET + SVG FALLBACK)
   ------------------------------------------------------------- */

// CONFIGURATION & GLOBAL STATE
const CONFIG = {
    SAFE_ZONE_COORDS: { x: 580, y: 230, latLng: [28.6139, 77.2090] }, // Delhi Center (Sector C4 Base)
    GRID_COORDS: {
        'A1': { x: 80, y: 80, latLng: [28.625, 77.195], name: "Punjabi Bagh" },
        'A2': { x: 240, y: 80, latLng: [28.625, 77.202], name: "Rajouri Garden" },
        'A3': { x: 400, y: 80, latLng: [28.625, 77.209], name: "Karol Bagh" },
        'A4': { x: 560, y: 80, latLng: [28.625, 77.216], name: "Pahar Ganj" },
        'A5': { x: 720, y: 80, latLng: [28.625, 77.223], name: "Chandni Chowk" },
        
        'B1': { x: 160, y: 180, latLng: [28.619, 77.195], name: "Patel Nagar" },
        'B2': { x: 280, y: 150, latLng: [28.619, 77.202], name: "Rajendra Nagar" },
        'B3': { x: 480, y: 120, latLng: [28.619, 77.209], name: "Connaught Place" },
        'B4': { x: 600, y: 180, latLng: [28.619, 77.216], name: "Barakhamba Road" },
        'B5': { x: 740, y: 150, latLng: [28.619, 77.223], name: "Pragati Maidan" },
        
        'C1': { x: 140, y: 280, latLng: [28.6139, 77.195], name: "Dhaula Kuan" },
        'C2': { x: 300, y: 250, latLng: [28.6139, 77.202], name: "Chanakyapuri" },
        'C3': { x: 440, y: 260, latLng: [28.6139, 77.209], name: "Rashtrapati Bhavan" },
        'C4': { x: 580, y: 230, latLng: [28.6139, 77.216], name: "Central Secretariat" }, // Base Station Sector
        'C5': { x: 760, y: 280, latLng: [28.6139, 77.223], name: "India Gate" },
        
        'D1': { x: 100, y: 380, latLng: [28.608, 77.195], name: "Moti Bagh" },
        'D2': { x: 260, y: 360, latLng: [28.608, 77.202], name: "Sarojini Nagar" },
        'D3': { x: 460, y: 380, latLng: [28.608, 77.209], name: "Safdarjung" },
        'D4': { x: 620, y: 360, latLng: [28.608, 77.216], name: "Lodhi Garden" },
        'D5': { x: 700, y: 380, latLng: [28.608, 77.223], name: "Khan Market" },
        
        'E1': { x: 120, y: 440, latLng: [28.602, 77.195], name: "RK Puram" },
        'E2': { x: 340, y: 420, latLng: [28.602, 77.202], name: "IIT Gate" },
        'E3': { x: 480, y: 440, latLng: [28.602, 77.209], name: "Hauz Khas" },
        'E4': { x: 640, y: 450, latLng: [28.602, 77.216], name: "Green Park" },
        'E5': { x: 760, y: 430, latLng: [28.602, 77.223], name: "Saket" }
    },
    HAZARDS: ['Flood Blockage', 'Structural Debris', 'Toxic Gas Leak'],
    GRID_KEYS: ['A1', 'A3', 'B1', 'B3', 'B4', 'C2', 'D2', 'D4', 'E2', 'E3', 'E5']
};

let STATE = {
    sosAlerts: [
        {
            id: 101,
            timestamp: "2026-06-19 20:45:10",
            grid: "B3",
            hazard: "Flood Blockage",
            severity: "Critical",
            victims: 4,
            resolved: false,
            coords: { x: 480, y: 120, latLng: [28.619, 77.209] },
            teamAssigned: null
        },
        {
            id: 102,
            timestamp: "2026-06-19 20:52:18",
            grid: "D4",
            hazard: "Structural Debris",
            severity: "Critical",
            victims: 2,
            resolved: false,
            coords: { x: 620, y: 360, latLng: [28.608, 77.216] },
            teamAssigned: null
        },
        {
            id: 103,
            timestamp: "2026-06-19 20:58:05",
            grid: "B1",
            hazard: "Toxic Gas Leak",
            severity: "Moderate",
            victims: 1,
            resolved: false,
            coords: { x: 160, y: 220, latLng: [28.619, 77.195] },
            teamAssigned: null
        }
    ],
    teams: {
        alpha: {
            id: 'alpha',
            name: "RESCUE UNIT ALPHA",
            status: "IDLE", // IDLE, TRANSIT, ON-SITE, RETURNING
            assignedGrid: "NONE",
            assignedBeaconId: null,
            coords: { x: 580, y: 230, latLng: [28.6139, 77.2090] }, // Base C4
            color: "#00f0ff"
        },
        beta: {
            id: 'beta',
            name: "RESCUE UNIT BETA",
            status: "IDLE",
            assignedGrid: "NONE",
            assignedBeaconId: null,
            coords: { x: 580, y: 230, latLng: [28.6139, 77.2090] },
            color: "#ffcc00"
        },
        zulu: {
            id: 'zulu',
            name: "DRONE SWARM ZULU",
            status: "IDLE",
            assignedGrid: "NONE",
            assignedBeaconId: null,
            coords: { x: 580, y: 230, latLng: [28.6139, 77.2090] },
            color: "#00ff66"
        }
    },
    detectedAnomalies: [],
    selectedLayer: "all",
    selectedBeacon: null
};

// Map engine triggers
let lMap = null;
let leafletMarkers = {};
let leafletTeams = {};
let isLeafletActive = false;

// AUDIO SYNTHESIZER (WEB AUDIO API)
class TacticalSynth {
    constructor() {
        this.ctx = null;
        this.muted = true;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playClick() {
        if (this.muted) return;
        this.init();
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1500, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.05);
        
        gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.05);
    }

    playSonar() {
        if (this.muted) return;
        this.init();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(980, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + 0.4);

        gain.gain.setValueAtTime(0.05, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.4);
    }

    playWarning() {
        if (this.muted) return;
        this.init();

        const now = this.ctx.currentTime;
        const dur = 0.6;
        
        const osc1 = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(580, now);
        osc1.frequency.linearRampToValueAtTime(700, now + dur/2);
        osc1.frequency.linearRampToValueAtTime(580, now + dur);

        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0.02, now + dur - 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

        osc1.connect(gain);
        gain.connect(this.ctx.destination);
        osc1.start();
        osc1.stop(now + dur);
    }

    playSuccess() {
        if (this.muted) return;
        this.init();

        const now = this.ctx.currentTime;
        const freqs = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        
        freqs.forEach((f, index) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(f, now + (index * 0.08));
            
            gain.gain.setValueAtTime(0.04, now + (index * 0.08));
            gain.gain.exponentialRampToValueAtTime(0.001, now + (index * 0.08) + 0.3);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + (index * 0.08));
            osc.stop(now + (index * 0.08) + 0.3);
        });
    }

    playResolve() {
        if (this.muted) return;
        this.init();
        
        const now = this.ctx.currentTime;
        const freqs = [659.25, 880.00, 1318.51]; // E5, A5, E6

        freqs.forEach((f, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, now + (idx * 0.06));
            gain.gain.setValueAtTime(0.05, now + (idx * 0.06));
            gain.gain.exponentialRampToValueAtTime(0.001, now + (idx * 0.06) + 0.25);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + (idx * 0.06));
            osc.stop(now + (idx * 0.06) + 0.25);
        });
    }
}

const synth = new TacticalSynth();

// LOCAL STORAGE PERSISTENCE ENGINE
const DB = {
    save() {
        try {
            localStorage.setItem('resistx_state_leaflet', JSON.stringify({
                sosAlerts: STATE.sosAlerts,
                detectedAnomalies: STATE.detectedAnomalies
            }));
            
            const lastSyncSpan = document.getElementById('last-sync-time');
            if (lastSyncSpan) {
                const now = new Date();
                lastSyncSpan.textContent = `SYNCED ${now.toLocaleTimeString()}`;
            }
        } catch (e) {
            console.error("Local Cache Save Failed", e);
        }
    },
    load() {
        try {
            const cached = localStorage.getItem('resistx_state_leaflet');
            if (cached) {
                const parsed = JSON.parse(cached);
                STATE.sosAlerts = parsed.sosAlerts || STATE.sosAlerts;
                STATE.detectedAnomalies = parsed.detectedAnomalies || STATE.detectedAnomalies;
            }
        } catch(e) {
            console.warn("Using default simulation telemetry.", e);
        }
    }
};

// INITIALIZATION
window.addEventListener('DOMContentLoaded', () => {
    // Load local state
    DB.load();
    
    // Wire UI Elements
    initEventHandlers();
    
    // Core Clock Start
    setInterval(updateClock, 1000);
    updateClock();

    // Start background SOS alerts simulation timer
    setInterval(simulatePeriodicSOS, 38000); 

    // Detect if Leaflet is active (we are online / script CDN loaded)
    isLeafletActive = (typeof L !== 'undefined');
    
    if (isLeafletActive) {
        initLeafletMap();
    } else {
        // Fallback to SVG
        document.getElementById('tactical-map').classList.add('hidden');
        document.getElementById('fallback-map').classList.remove('hidden');
        document.getElementById('status-net').querySelector('.accent-yellow').textContent = "OFF-GRID / LOCAL SVG";
        
        // Render initial SVG items
        renderMapMarkers();
        initRadarAnimationLoop();
    }

    // Render Initial Tables & Metrics
    updateMetrics();
    renderSOSLog();

    if (STATE.detectedAnomalies.length > 0) {
        renderAnomalyList();
    }
});

// LEAFLET MAP INITIALIZATION
function initLeafletMap() {
    // Center at Delhi safe station coordinates
    lMap = L.map('tactical-map', {
        center: CONFIG.SAFE_ZONE_COORDS.latLng,
        zoom: 14,
        zoomControl: true,
        attributionControl: false
    });

    // Add standard OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18
    }).addTo(lMap);

    // Drop Base station marker
    const baseIcon = L.divIcon({
        className: 'leaflet-base-station-node',
        html: `
            <div style="width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; position: relative;">
                <div style="position: absolute; width: 14px; height: 14px; background: var(--cyber-green); border: 2px solid #fff; box-shadow: 0 0 10px var(--cyber-green); border-radius: 3px; transform: rotate(45deg);"></div>
                <span style="position: absolute; bottom:-12px; font-family: var(--font-mono); font-size: 8px; color: var(--cyber-green); white-space: nowrap;">BASE CAMP (C4)</span>
            </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });
    L.marker(CONFIG.SAFE_ZONE_COORDS.latLng, { icon: baseIcon }).addTo(lMap);

    // Draw Heatmaps using Leaflet Vector circles
    drawLeafletHeatmaps();

    // Map Click Listener -> Add custom SOS Beacon
    lMap.on('click', (e) => {
        // Calculate nearest grid key
        const gridKey = getNearestGridKey(e.latlng.lat, e.latlng.lng);
        generateSOSAlertAtCoordinates(e.latlng.lat, e.latlng.lng, gridKey);
    });

    // Draw active alerts and operational teams
    renderMapMarkers();
    initLeafletTeams();
}

// DRAW LEAFLET HEATMAP RINGS
let leafletHeatmapLayers = [];
function drawLeafletHeatmaps() {
    // Clear old heat layers
    leafletHeatmapLayers.forEach(l => lMap.removeLayer(l));
    leafletHeatmapLayers = [];

    // Red danger zone 1
    const high1 = L.circle([28.619, 77.209], {
        color: 'var(--cyber-red)', fillColor: 'var(--cyber-red)', fillOpacity: 0.15, radius: 450, className: 'leaflet-layer-high'
    }).addTo(lMap);
    
    // Red danger zone 2
    const high2 = L.circle([28.608, 77.216], {
        color: 'var(--cyber-red)', fillColor: 'var(--cyber-red)', fillOpacity: 0.15, radius: 350, className: 'leaflet-layer-high'
    }).addTo(lMap);

    // Yellow danger zone 1
    const med1 = L.circle([28.619, 77.195], {
        color: 'var(--cyber-yellow)', fillColor: 'var(--cyber-yellow)', fillOpacity: 0.1, radius: 500, className: 'leaflet-layer-med'
    }).addTo(lMap);

    // Yellow danger zone 2
    const med2 = L.circle([28.602, 77.202], {
        color: 'var(--cyber-yellow)', fillColor: 'var(--cyber-yellow)', fillOpacity: 0.1, radius: 400, className: 'leaflet-layer-med'
    }).addTo(lMap);

    // Green Safe center zone
    const safe1 = L.circle(CONFIG.SAFE_ZONE_COORDS.latLng, {
        color: 'var(--cyber-green)', fillColor: 'var(--cyber-green)', fillOpacity: 0.08, radius: 420, className: 'leaflet-layer-safe'
    }).addTo(lMap);

    leafletHeatmapLayers.push(high1, high2, med1, med2, safe1);
}

// FIND NEAREST GRID KEY BY GEOGRAPHIC DISTANCE
function getNearestGridKey(lat, lng) {
    let nearestGrid = 'C4';
    let minDistance = Infinity;

    Object.keys(CONFIG.GRID_COORDS).forEach(key => {
        const gridLatLng = CONFIG.GRID_COORDS[key].latLng;
        const d = Math.pow(gridLatLng[0] - lat, 2) + Math.pow(gridLatLng[1] - lng, 2);
        if (d < minDistance) {
            minDistance = d;
            nearestGrid = key;
        }
    });

    return nearestGrid;
}

// RENDER SATELLITE DETECTION HISTORY
function renderAnomalyList() {
    const list = document.getElementById('anomalies-list-container');
    if (!list) return;
    if (STATE.detectedAnomalies.length === 0) {
        list.innerHTML = '<div class="empty-state">No orbital scans performed in this session. Click scan above to parse.</div>';
        return;
    }
    list.innerHTML = STATE.detectedAnomalies.map(item => {
        const areaName = CONFIG.GRID_COORDS[item.grid] ? CONFIG.GRID_COORDS[item.grid].name : item.grid;
        return `
            <div class="anomaly-item ${item.critical ? 'critical' : ''}">
                <span>${item.desc}</span>
                <span class="anomaly-grid-coord">[${areaName}]</span>
            </div>
        `;
    }).join('');
}

// CLOCK UPDATE
function updateClock() {
    const timestampDiv = document.getElementById('current-time');
    if (timestampDiv) {
        const now = new Date();
        const formatted = now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';
        timestampDiv.textContent = formatted;
    }
    
    const coordsDiv = document.getElementById('live-coords');
    if (coordsDiv && Math.random() > 0.85) {
        if (isLeafletActive && lMap) {
            const center = lMap.getCenter();
            coordsDiv.textContent = `LAT: ${center.lat.toFixed(4)}° N | LON: ${center.lng.toFixed(4)}° E | ZOOM: ${lMap.getZoom()}`;
        } else {
            const latOffset = (Math.random() - 0.5) * 0.001;
            const lonOffset = (Math.random() - 0.5) * 0.001;
            const baseLat = 28.6139 + latOffset;
            const baseLon = 77.2090 + lonOffset;
            coordsDiv.textContent = `LAT: ${baseLat.toFixed(4)}° N | LON: ${baseLon.toFixed(4)}° E | ALT: 215m`;
        }
    }
}

// METRICS PANEL UPDATES
function updateMetrics() {
    const unaddressedSOSCount = STATE.sosAlerts.filter(a => !a.resolved).length;
    const hazardsCount = STATE.sosAlerts.filter(a => !a.resolved).length + STATE.detectedAnomalies.length;
    
    let activeResponders = 6;
    Object.values(STATE.teams).forEach(team => {
        if (team.status !== 'IDLE') activeResponders -= 2;
    });
    if (activeResponders < 0) activeResponders = 0;

    document.getElementById('counter-sos').textContent = unaddressedSOSCount;
    document.getElementById('counter-hazards').textContent = hazardsCount;
    document.getElementById('counter-operatives').textContent = `${activeResponders} / 6`;
}

// EMERGENCY LOG TABLE RENDER
function renderSOSLog() {
    const tbody = document.getElementById('sos-log-tbody');
    const emptyState = document.getElementById('sos-table-empty');
    
    if (STATE.sosAlerts.length === 0) {
        tbody.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    } else {
        emptyState.classList.add('hidden');
    }

    const sorted = [...STATE.sosAlerts].sort((a,b) => {
        if (a.resolved !== b.resolved) {
            return a.resolved ? 1 : -1;
        }
        return b.id - a.id;
    });

    tbody.innerHTML = sorted.map(alert => {
        const timePart = alert.timestamp.split(' ')[1] || alert.timestamp;
        const severityClass = alert.resolved ? 'resolved' : alert.severity.toLowerCase();
        const severityLabel = alert.resolved ? 'RESOLVED' : alert.severity.toUpperCase();
        
        let actionBtn = '';
        if (!alert.resolved) {
            actionBtn = `<button class="table-btn-resolve" onclick="resolveBeaconDirectly(${alert.id})">RESOLVE</button>`;
        } else {
            actionBtn = `<span style="font-family:var(--font-mono);font-size:9px;color:var(--cyber-green);">OK</span>`;
        }

        const trClass = alert.resolved ? 'resolved-row' : (alert.severity === 'Critical' ? 'critical-row' : '');

        const areaName = CONFIG.GRID_COORDS[alert.grid] ? CONFIG.GRID_COORDS[alert.grid].name : alert.grid;
        return `
            <tr class="${trClass}" style="cursor: pointer;" onclick="highlightMarkerOnTableClick(${alert.id})">
                <td>${timePart}</td>
                <td><span class="accent-yellow font-weight-bold" style="font-family: var(--font-sans); font-size: 11px;">${areaName}</span> <span style="font-size: 8px; color: var(--text-muted);">(${alert.grid})</span></td>
                <td>${alert.hazard}</td>
                <td><span class="severity-pill ${severityClass}">${severityLabel}</span></td>
                <td class="text-right" onclick="event.stopPropagation()">${actionBtn}</td>
            </tr>
        `;
    }).join('');
}

// RENDER BEACON MAP MARKERS (Supports Leaflet Layers & SVG Fallbacks)
function renderMapMarkers() {
    if (isLeafletActive && lMap) {
        // --- LEAFLET LAYER RENDERING ---
        
        // Remove layers filtered out or resolved
        Object.keys(leafletMarkers).forEach(id => {
            const alert = STATE.sosAlerts.find(a => a.id == id);
            
            // Check if filtered out
            let isFiltered = false;
            if (STATE.selectedLayer !== 'all') {
                if (STATE.selectedLayer === 'high' && alert && alert.severity !== 'Critical') isFiltered = true;
                if (STATE.selectedLayer === 'med' && alert && alert.severity !== 'Moderate') isFiltered = true;
                if (STATE.selectedLayer === 'safe') isFiltered = true;
            }

            if (!alert || isFiltered) {
                lMap.removeLayer(leafletMarkers[id]);
                delete leafletMarkers[id];
            }
        });

        // Add or update active layers
        STATE.sosAlerts.forEach(alert => {
            let isFiltered = false;
            if (STATE.selectedLayer !== 'all') {
                if (STATE.selectedLayer === 'high' && alert.severity !== 'Critical') isFiltered = true;
                if (STATE.selectedLayer === 'med' && alert.severity !== 'Moderate') isFiltered = true;
                if (STATE.selectedLayer === 'safe') isFiltered = true;
            }
            if (isFiltered) return;

            const severityClass = alert.resolved ? 'resolved' : alert.severity.toLowerCase();
            const pulseClass = alert.resolved ? 'resolved' : (alert.severity === 'Critical' ? '' : 'moderate');

            const customHtmlIcon = `
                <div class="leaflet-pulse-marker ${pulseClass}" title="Beacon #${alert.id}"></div>
            `;

            const icon = L.divIcon({
                className: 'leaflet-custom-marker',
                html: customHtmlIcon,
                iconSize: [12, 12],
                iconAnchor: [6, 6]
            });

            if (leafletMarkers[alert.id]) {
                // Marker exists, update position and icon styling
                leafletMarkers[alert.id].setLatLng(alert.coords.latLng);
                leafletMarkers[alert.id].setIcon(icon);
            } else {
                // Create new Leaflet marker
                const m = L.marker(alert.coords.latLng, { icon: icon }).addTo(lMap);
                m.on('click', (e) => {
                    openMapHUD(alert);
                });
                leafletMarkers[alert.id] = m;
            }
        });

    } else {
        // --- SVG FALLBACK RENDERING ---
        const container = document.getElementById('map-markers-container');
        if (!container) return;
        container.innerHTML = '';

        STATE.sosAlerts.forEach(alert => {
            if (STATE.selectedLayer !== 'all') {
                if (STATE.selectedLayer === 'high' && alert.severity !== 'Critical') return;
                if (STATE.selectedLayer === 'med' && alert.severity !== 'Moderate') return;
                if (STATE.selectedLayer === 'safe') return;
            }

            const isResolved = alert.resolved;
            const markerColor = isResolved ? 'var(--cyber-green)' : (alert.severity === 'Critical' ? 'var(--cyber-red)' : 'var(--cyber-yellow)');
            
            const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            group.setAttribute('class', `map-marker beacon-${alert.id}`);
            group.setAttribute('id', `map-marker-${alert.id}`);
            
            if (!isResolved) {
                const pulseCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
                pulseCircle.setAttribute('cx', alert.coords.x);
                pulseCircle.setAttribute('cy', alert.coords.y);
                pulseCircle.setAttribute('r', '8');
                pulseCircle.setAttribute('fill', 'none');
                pulseCircle.setAttribute('stroke', markerColor);
                pulseCircle.setAttribute('class', 'marker-pulse-ring');
                group.appendChild(pulseCircle);
            }

            const coreCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            coreCircle.setAttribute('cx', alert.coords.x);
            coreCircle.setAttribute('cy', alert.coords.y);
            coreCircle.setAttribute('r', '6');
            coreCircle.setAttribute('fill', markerColor);
            coreCircle.setAttribute('class', 'marker-core');
            if (!isResolved) coreCircle.setAttribute('filter', 'url(#glow-light)');
            group.appendChild(coreCircle);

            group.addEventListener('click', (e) => {
                e.stopPropagation();
                openMapHUD(alert);
            });

            container.appendChild(group);
        });
    }
}

// INITIALIZE LEAFLET DEPLOYED RESPONDERS
function initLeafletTeams() {
    Object.keys(STATE.teams).forEach(teamId => {
        const team = STATE.teams[teamId];
        
        const teamIcon = L.divIcon({
            className: `leaflet-team-node ${teamId}`,
            html: `
                <div class="leaflet-team-node ${teamId}">
                    <span class="leaflet-team-label">${teamId.toUpperCase()}</span>
                </div>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });

        const m = L.marker(team.coords.latLng, { icon: teamIcon }).addTo(lMap);
        leafletTeams[teamId] = m;
    });
}

// HUD DISPLAY OVERLAY CONTROLLER
function openMapHUD(beacon) {
    STATE.selectedBeacon = beacon;
    synth.playClick();

    const popup = document.getElementById('map-hud-popup');
    const badge = document.getElementById('hud-severity-badge');
    const title = document.getElementById('hud-marker-id');
    const coords = document.getElementById('hud-coords');
    const type = document.getElementById('hud-incident-type');
    const casualties = document.getElementById('hud-casualties');
    const status = document.getElementById('hud-status');
    const teamRow = document.getElementById('hud-rescue-details-row');
    const teamAssigned = document.getElementById('hud-deployed-team');
    
    const btnAction = document.getElementById('hud-btn-action');
    const btnResolve = document.getElementById('hud-btn-resolve');

    title.textContent = `BEACON #${beacon.id}`;
    
    const areaName = CONFIG.GRID_COORDS[beacon.grid] ? CONFIG.GRID_COORDS[beacon.grid].name : beacon.grid;
    if (isLeafletActive) {
        coords.textContent = `${areaName} (Lat: ${beacon.coords.latLng[0].toFixed(4)}, Lng: ${beacon.coords.latLng[1].toFixed(4)})`;
    } else {
        coords.textContent = `${areaName} (Grid ${beacon.grid}) [X:${beacon.coords.x}, Y:${beacon.coords.y}]`;
    }
    
    type.textContent = beacon.hazard;
    casualties.textContent = `${beacon.victims} Persons Trapped`;

    badge.className = 'hud-badge';
    if (beacon.resolved) {
        badge.classList.add('resolved');
        badge.textContent = 'RESOLVED';
        status.textContent = 'RESOLVED';
        status.className = 'hud-value accent-green';
        btnAction.classList.add('hidden');
        btnResolve.classList.add('hidden');
        teamRow.classList.add('hidden');
    } else {
        const severityLower = beacon.severity.toLowerCase();
        badge.classList.add(severityLower);
        badge.textContent = beacon.severity.toUpperCase();
        
        status.textContent = 'UNRESOLVED / ALARM';
        status.className = 'hud-value text-red';
        btnAction.classList.remove('hidden');
        btnResolve.classList.remove('hidden');
        
        if (beacon.teamAssigned) {
            teamRow.classList.remove('hidden');
            teamAssigned.textContent = STATE.teams[beacon.teamAssigned].name;
            btnAction.textContent = "TEAM EN-ROUTE - ESCORT IN PROGRESS";
            btnAction.disabled = true;
            btnAction.style.opacity = "0.6";
        } else {
            teamRow.classList.add('hidden');
            btnAction.disabled = false;
            btnAction.style.opacity = "1";
            
            let recommendedTeam = 'alpha';
            if (beacon.hazard.includes('Debris')) recommendedTeam = 'beta';
            if (beacon.hazard.includes('Gas')) recommendedTeam = 'zulu';

            btnAction.textContent = `DISPATCH RESCUE ${recommendedTeam.toUpperCase()}`;
            btnAction.setAttribute('data-target-team', recommendedTeam);
        }
    }

    popup.classList.remove('hidden');

    // Pan map to centered marker on Leaflet
    if (isLeafletActive && lMap) {
        lMap.panTo(beacon.coords.latLng);
    } else {
        document.querySelectorAll('.map-marker').forEach(m => m.classList.remove('focused-marker'));
        const mapMarkerElement = document.getElementById(`map-marker-${beacon.id}`);
        if (mapMarkerElement) {
            mapMarkerElement.classList.add('focused-marker');
        }
    }

    document.getElementById('overlay-grid-lock').textContent = `SECTOR ${beacon.grid}`;
}

function closeMapHUD() {
    document.getElementById('map-hud-popup').classList.add('hidden');
    if (!isLeafletActive) {
        document.querySelectorAll('.map-marker').forEach(m => m.classList.remove('focused-marker'));
    }
    STATE.selectedBeacon = null;
    synth.playClick();
}

// HIGHLIGHT MARKER VIA ROW LOG CLICK
function highlightMarkerOnTableClick(beaconId) {
    const beacon = STATE.sosAlerts.find(a => a.id === beaconId);
    if (beacon) {
        openMapHUD(beacon);
        
        const mapEl = document.getElementById(isLeafletActive ? 'tactical-map' : 'fallback-map');
        if (mapEl) {
            mapEl.style.boxShadow = 'inset 0 0 20px rgba(0, 240, 255, 0.4)';
            setTimeout(() => {
                mapEl.style.boxShadow = 'none';
            }, 300);
        }
    }
}

// RESOLVE INCIDENT DIRECTLY
function resolveBeaconDirectly(beaconId) {
    const beacon = STATE.sosAlerts.find(a => a.id === beaconId);
    if (beacon) {
        beacon.resolved = true;
        beacon.teamAssigned = null;
        
        synth.playResolve();
        renderSOSLog();
        renderMapMarkers();
        updateMetrics();
        
        if (STATE.selectedBeacon && STATE.selectedBeacon.id === beaconId) {
            openMapHUD(beacon);
        }

        showGlobalNotification("🚨 BEACON SECURED", `Emergency Beacon #${beaconId} resolved successfully. Local cache synchronized.`, false);
        DB.save();
    }
}
window.resolveBeaconDirectly = resolveBeaconDirectly;
window.highlightMarkerOnTableClick = highlightMarkerOnTableClick;

// EVENT HANDLERS
function initEventHandlers() {
    // Audio Toggle
    const audioBtn = document.getElementById('audio-toggle-btn');
    audioBtn.addEventListener('click', () => {
        synth.muted = !synth.muted;
        if (synth.muted) {
            audioBtn.classList.add('muted');
            document.getElementById('audio-toggle-label').textContent = 'AUDIO: OFF';
        } else {
            audioBtn.classList.remove('muted');
            document.getElementById('audio-toggle-label').textContent = 'AUDIO: ON';
            synth.playClick();
        }
    });

    // Heatmap Layer Filter Buttons
    document.querySelectorAll('.btn-layer').forEach(btn => {
        btn.addEventListener('click', (e) => {
            synth.playClick();
            document.querySelectorAll('.btn-layer').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            const layer = e.target.getAttribute('data-layer');
            STATE.selectedLayer = layer;
            
            if (isLeafletActive && lMap) {
                // Filter Leaflet Vector layer displays
                document.querySelectorAll('.leaflet-layer-high').forEach(el => el.style.display = (layer === 'all' || layer === 'high') ? 'block' : 'none');
                document.querySelectorAll('.leaflet-layer-med').forEach(el => el.style.display = (layer === 'all' || layer === 'med') ? 'block' : 'none');
                document.querySelectorAll('.leaflet-layer-safe').forEach(el => el.style.display = (layer === 'all' || layer === 'safe') ? 'block' : 'none');
            } else {
                // Filter Fallback SVG layers
                const heatmapGroup = document.getElementById('heatmap-layer-group');
                if (heatmapGroup) {
                    if (layer === 'all') {
                        heatmapGroup.querySelectorAll('.heatmap-zone').forEach(z => z.style.display = 'block');
                    } else {
                        heatmapGroup.querySelectorAll('.heatmap-zone').forEach(z => {
                            if (z.getAttribute('data-layer') === layer) {
                                z.style.display = 'block';
                            } else {
                                z.style.display = 'none';
                            }
                        });
                    }
                }
            }

            renderMapMarkers();
        });
    });

    // Close HUD btn
    document.getElementById('hud-close-btn').addEventListener('click', closeMapHUD);

    // Map HUD Dispatch button
    document.getElementById('hud-btn-action').addEventListener('click', () => {
        const btn = document.getElementById('hud-btn-action');
        const targetTeam = btn.getAttribute('data-target-team');
        if (STATE.selectedBeacon && targetTeam) {
            dispatchTeam(targetTeam, STATE.selectedBeacon);
        }
    });

    // Map HUD manual mark resolved button
    document.getElementById('hud-btn-resolve').addEventListener('click', () => {
        if (STATE.selectedBeacon) {
            resolveBeaconDirectly(STATE.selectedBeacon.id);
        }
    });

    // Satellite Scan trigger
    document.getElementById('btn-parse-sat').addEventListener('click', triggerSatelliteParsing);

    // Mesh Broadcast trigger
    document.getElementById('btn-broadcast-mesh').addEventListener('click', triggerMeshBroadcast);

    // Deploy Team Sidebar buttons
    document.getElementById('btn-deploy-alpha').addEventListener('click', () => {
        triggerTeamSidebarDispatch('alpha');
    });
    document.getElementById('btn-deploy-beta').addEventListener('click', () => {
        triggerTeamSidebarDispatch('beta');
    });
    document.getElementById('btn-deploy-zulu').addEventListener('click', () => {
        triggerTeamSidebarDispatch('zulu');
    });

    // Manual Simulate SOS Button in Map Zoom utilities
    document.getElementById('map-btn-simulate-sos').addEventListener('click', () => {
        generateManualSOSAlert();
    });

    // Global Notification Close
    document.getElementById('notif-close-btn').addEventListener('click', () => {
        document.getElementById('global-notification').classList.add('hidden');
    });
}

// SATELLITE IMAGE PARSING SIMULATOR
let isSatelliteParsing = false;
function triggerSatelliteParsing() {
    if (isSatelliteParsing) return;
    
    isSatelliteParsing = true;
    synth.playClick();

    const btn = document.getElementById('btn-parse-sat');
    const container = document.getElementById('sat-progress-container');
    const fill = document.getElementById('sat-progress-fill');
    const percent = document.getElementById('sat-progress-percent');
    const status = document.getElementById('sat-progress-status');

    btn.disabled = true;
    btn.style.opacity = '0.5';
    container.classList.remove('hidden');
    
    let progress = 0;
    
    const sonarInterval = setInterval(() => {
        synth.playSonar();
    }, 450);

    const progressInterval = setInterval(() => {
        progress += Math.floor(Math.random() * 8) + 4;
        if (progress >= 100) {
            progress = 100;
            clearInterval(progressInterval);
            clearInterval(sonarInterval);
            
            setTimeout(() => {
                isSatelliteParsing = false;
                btn.disabled = false;
                btn.style.opacity = '1';
                container.classList.add('hidden');
                
                synth.playResolve();

                appendParsedAnomalies();
                updateMetrics();
                
            }, 600);
        }
        
        fill.style.width = `${progress}%`;
        percent.textContent = `${progress}%`;
        
        if (progress < 30) status.textContent = "ESTABLISHING SATCOM ORBITAL DOWNLINK...";
        else if (progress < 60) status.textContent = "PARSING SAR ORBITAL BACKSCATTER MATRIX...";
        else if (progress < 90) status.textContent = "RUNNING COMPUTER VISION DEBRIS CORRELATION...";
        else status.textContent = "COMPILING VECTOR ANOMALIES...";

    }, 120);
}

function appendParsedAnomalies() {
    const list = document.getElementById('anomalies-list-container');
    
    const items = [
        { grid: 'E2', desc: 'Water Flow Blockage Detected', critical: false },
        { grid: 'C2', desc: 'Gas Containment Anomaly', critical: true },
        { grid: 'A3', desc: 'Collapsed Power Line Obstacle', critical: false }
    ];

    items.forEach(item => {
        STATE.detectedAnomalies.unshift(item);
    });

    if (STATE.detectedAnomalies.length > 5) {
        STATE.detectedAnomalies = STATE.detectedAnomalies.slice(0, 5);
    }

    renderAnomalyList();
    showGlobalNotification("📡 SAR DATA PARSED", "Three orbital obstacles mapped. Connected node telemetry updated.", false);
    DB.save();
}

// MESH NETWORK BROADCAST SIMULATOR
let isMeshBroadcasting = false;
function triggerMeshBroadcast() {
    if (isMeshBroadcasting) return;

    const input = document.getElementById('mesh-alert-text');
    const msg = input.value.trim();
    if (!msg) return;

    isMeshBroadcasting = true;
    synth.playClick();

    const hud = document.getElementById('mesh-countdown-hud');
    const clock = document.getElementById('mesh-countdown-clock');
    const bar = document.getElementById('mesh-countdown-bar');
    
    hud.classList.remove('hidden');

    let timeRemaining = 5.00;
    
    const broadcastInterval = setInterval(() => {
        timeRemaining -= 0.08;
        if (timeRemaining <= 0) {
            timeRemaining = 0;
            clearInterval(broadcastInterval);
            
            setTimeout(() => {
                hud.classList.add('hidden');
                isMeshBroadcasting = false;
                synth.playSuccess();
                showGlobalNotification("📶 MESH BROADCAST COMPLETED", "Alert packet transmitted to all off-grid local nodes successfully.", false);
            }, 300);
        }
        
        clock.textContent = `${timeRemaining.toFixed(2)}s`;
        const percentage = (timeRemaining / 5.00) * 100;
        bar.style.width = `${percentage}%`;
        
        if (Math.floor(timeRemaining * 10) % 10 === 0) {
            synth.playSonar();
        }

    }, 80);
}

// TACTICAL RESCUE DISPATCH ENGINE (Leaflet + SVG Path interpolations)
function dispatchTeam(teamId, beacon) {
    const team = STATE.teams[teamId];
    if (!team || team.status !== 'IDLE') return;

    team.status = "TRANSIT";
    team.assignedGrid = beacon.grid;
    team.assignedBeaconId = beacon.id;
    
    beacon.teamAssigned = teamId;

    synth.playClick();
    updateMetrics();
    renderSOSLog();
    renderMapMarkers();
    updateTeamSidebarUI(teamId);
    
    // Choose start coords and end coords depending on map engine type
    const startPos = isLeafletActive ? team.coords.latLng : { x: team.coords.x, y: team.coords.y };
    const endPos = isLeafletActive ? beacon.coords.latLng : { x: beacon.coords.x, y: beacon.coords.y };

    animateTeamNode(teamId, endPos, () => {
        // Team Arrived
        team.status = "ON-SITE";
        updateTeamSidebarUI(teamId);
        updateMetrics();
        
        if (STATE.selectedBeacon && STATE.selectedBeacon.id === beacon.id) {
            openMapHUD(beacon);
        }

        // Processing resolution takes 4.5 seconds on-site
        setTimeout(() => {
            resolveBeaconDirectly(beacon.id);
            
            team.status = "RETURNING";
            updateTeamSidebarUI(teamId);
            updateMetrics();
            
            const returnBasePos = isLeafletActive ? CONFIG.SAFE_ZONE_COORDS.latLng : { x: CONFIG.SAFE_ZONE_COORDS.x, y: CONFIG.SAFE_ZONE_COORDS.y };

            animateTeamNode(teamId, returnBasePos, () => {
                // Returned home
                team.status = "IDLE";
                team.assignedGrid = "NONE";
                team.assignedBeaconId = null;
                updateTeamSidebarUI(teamId);
                updateMetrics();
                
                showGlobalNotification("🛡️ RESCUE SYSTEM SECURE", `${team.name} has returned to Sector C4 Base and is ready for deploy.`, false);
            });

        }, 4500);
    });

    closeMapHUD();
}

function triggerTeamSidebarDispatch(teamId) {
    const team = STATE.teams[teamId];
    if (team.status !== 'IDLE') return;

    let targetBeacon = null;
    
    if (teamId === 'alpha') {
        targetBeacon = STATE.sosAlerts.find(a => !a.resolved && !a.teamAssigned && a.hazard.includes('Flood'));
    } else if (teamId === 'beta') {
        targetBeacon = STATE.sosAlerts.find(a => !a.resolved && !a.teamAssigned && a.hazard.includes('Debris'));
    } else if (teamId === 'zulu') {
        targetBeacon = STATE.sosAlerts.find(a => !a.resolved && !a.teamAssigned && a.hazard.includes('Gas'));
    }

    if (!targetBeacon) {
        targetBeacon = STATE.sosAlerts.find(a => !a.resolved && !a.teamAssigned);
    }

    if (targetBeacon) {
        dispatchTeam(teamId, targetBeacon);
    } else {
        synth.playWarning();
        showGlobalNotification("⚠️ DISPATCH FAILED", `No compatible unassigned emergency alerts found on grid for ${team.name}.`, true);
    }
}

function updateTeamSidebarUI(teamId) {
    const team = STATE.teams[teamId];
    const statusTag = document.getElementById(`team-${teamId}-status`);
    const gridLabel = document.getElementById(`team-${teamId}-grid`);
    const btn = document.getElementById(`btn-deploy-${teamId}`);

    statusTag.textContent = team.status;
    statusTag.className = `team-status-tag status-${team.status.toLowerCase().replace('-', '')}`;
    gridLabel.textContent = team.assignedGrid;

    if (team.status === 'IDLE') {
        btn.disabled = false;
        btn.textContent = `Deploy Unit ${teamId.charAt(0).toUpperCase() + teamId.slice(1)}`;
        btn.style.opacity = "1";
    } else {
        btn.disabled = true;
        btn.textContent = "IN TRANSIT";
        btn.style.opacity = "0.5";
    }
}

// ROUTING MOVEMENT ANIMATIONS (Supports Leaflet LatLng & SVG X/Y interpolations)
function animateTeamNode(teamId, targetCoords, onComplete) {
    const totalSteps = 60; // 1.5 seconds transit
    let step = 0;

    const team = STATE.teams[teamId];

    if (isLeafletActive && lMap) {
        // --- LEAFLET GEO-ANIMATION ---
        const startLat = team.coords.latLng[0];
        const startLng = team.coords.latLng[1];
        const endLat = targetCoords[0];
        const endLng = targetCoords[1];

        const leafMarker = leafletTeams[teamId];
        if (!leafMarker) return;

        const moveInterval = setInterval(() => {
            step++;
            const pct = step / totalSteps;

            const currLat = startLat + (endLat - startLat) * pct;
            const currLng = startLng + (endLng - startLng) * pct;

            team.coords.latLng = [currLat, currLng];
            leafMarker.setLatLng([currLat, currLng]);

            if (step >= totalSteps) {
                clearInterval(moveInterval);
                team.coords.latLng = [endLat, endLng];
                leafMarker.setLatLng([endLat, endLng]);
                if (onComplete) onComplete();
            }
        }, 25);

    } else {
        // --- SVG VECTOR ANIMATION ---
        const node = document.getElementById(`map-team-node-${teamId}`);
        if (!node) return;

        const startX = team.coords.x;
        const startY = team.coords.y;
        const endX = targetCoords.x;
        const endY = targetCoords.y;

        const moveInterval = setInterval(() => {
            step++;
            const pct = step / totalSteps;
            
            const currentX = startX + (endX - startX) * pct;
            const currentY = startY + (endY - startY) * pct;
            
            team.coords.x = currentX;
            team.coords.y = currentY;

            node.setAttribute('transform', `translate(${currentX}, ${currentY})`);

            if (pct < 0.95) {
                const dx = endX - startX;
                const dy = endY - startY;
                const angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
                const innerPoly = node.querySelector('.team-node-inner');
                if (innerPoly) {
                    innerPoly.setAttribute('transform', `rotate(${angle})`);
                }
            }

            if (step >= totalSteps) {
                clearInterval(moveInterval);
                team.coords.x = endX;
                team.coords.y = endY;
                node.setAttribute('transform', `translate(${endX}, ${endY})`);
                const innerPoly = node.querySelector('.team-node-inner');
                if (innerPoly) innerPoly.setAttribute('transform', 'rotate(0)');

                if (onComplete) onComplete();
            }
        }, 25);
    }
}

// RADAR SWEEP ANIMATION LOOP (FOR SVG FALLBACK MAP ONLY)
function initRadarAnimationLoop() {
    const teamContainer = document.getElementById('map-teams-container');
    if (!teamContainer) return;
    teamContainer.innerHTML = '';

    Object.keys(STATE.teams).forEach(teamId => {
        const team = STATE.teams[teamId];
        
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.setAttribute('id', `map-team-node-${teamId}`);
        g.setAttribute('class', 'team-node');
        g.setAttribute('transform', `translate(${team.coords.x}, ${team.coords.y})`);

        const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        poly.setAttribute('points', '-6,5 0,-7 6,5');
        poly.setAttribute('fill', team.color);
        poly.setAttribute('class', 'team-node-inner');
        
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('y', '-10');
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('font-family', 'Share Tech Mono');
        text.setAttribute('font-size', '8');
        text.setAttribute('fill', '#fff');
        text.textContent = teamId.toUpperCase();

        g.appendChild(poly);
        g.appendChild(text);
        teamContainer.appendChild(g);
    });
}

// SPOND SIMULATED BEACON AT SPECIFIC CLICKED LAT/LNG
function generateSOSAlertAtCoordinates(lat, lng, gridKey) {
    const randomHazard = CONFIG.HAZARDS[Math.floor(Math.random() * CONFIG.HAZARDS.length)];
    const severity = Math.random() > 0.4 ? 'Critical' : 'Moderate';
    const victims = Math.floor(Math.random() * 8) + 1;
    const newId = STATE.sosAlerts.length > 0 ? Math.max(...STATE.sosAlerts.map(a => a.id)) + 1 : 201;
    
    const now = new Date();
    const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);

    const newAlert = {
        id: newId,
        timestamp: timestamp,
        grid: gridKey,
        hazard: randomHazard,
        severity: severity,
        victims: victims,
        resolved: false,
        coords: {
            latLng: [lat, lng],
            x: 400, // Fallback SVG values
            y: 250
        },
        teamAssigned: null
    };

    STATE.sosAlerts.push(newAlert);

    synth.playWarning();
    renderSOSLog();
    renderMapMarkers();
    updateMetrics();

    const areaName = CONFIG.GRID_COORDS[gridKey] ? CONFIG.GRID_COORDS[gridKey].name : gridKey;
    showGlobalNotification(
        "⚠️ EMERGENCY MARKER CREATED", 
        `Incident Beacon #${newId} placed in ${areaName} (Grid ${gridKey}) - ${randomHazard}.`, 
        true
    );

    // Open HUD automatically for clicked element
    setTimeout(() => {
        openMapHUD(newAlert);
    }, 150);

    DB.save();
}

// AUTOMATED EMERGENCY SOS GENERATION
function simulatePeriodicSOS() {
    const activeCount = STATE.sosAlerts.filter(a => !a.resolved).length;
    if (activeCount >= 5) return;

    generateManualSOSAlert();
}

function generateManualSOSAlert() {
    const randomGrid = CONFIG.GRID_KEYS[Math.floor(Math.random() * CONFIG.GRID_KEYS.length)];
    const randomHazard = CONFIG.HAZARDS[Math.floor(Math.random() * CONFIG.HAZARDS.length)];
    const severity = Math.random() > 0.4 ? 'Critical' : 'Moderate';
    const victims = Math.floor(Math.random() * 8) + 1;
    const newId = STATE.sosAlerts.length > 0 ? Math.max(...STATE.sosAlerts.map(a => a.id)) + 1 : 201;
    
    const now = new Date();
    const timestamp = now.toISOString().replace('T', ' ').substring(0, 19);
    
    const coords = CONFIG.GRID_COORDS[randomGrid];
    
    const newAlert = {
        id: newId,
        timestamp: timestamp,
        grid: randomGrid,
        hazard: randomHazard,
        severity: severity,
        victims: victims,
        resolved: false,
        coords: coords,
        teamAssigned: null
    };

    STATE.sosAlerts.push(newAlert);

    synth.playWarning();
    renderSOSLog();
    renderMapMarkers();
    updateMetrics();

    const areaName = CONFIG.GRID_COORDS[randomGrid] ? CONFIG.GRID_COORDS[randomGrid].name : randomGrid;
    showGlobalNotification(
        "⚠️ CRITICAL EMERGENCY RECEIVED", 
        `Beacon #${newId} active in ${areaName} (Grid ${randomGrid}) - ${randomHazard}. ${victims} casualty threats flagged.`, 
        true
    );

    DB.save();
}

// GLOBAL NOTIFICATION UTILITY
let notificationTimer = null;
function showGlobalNotification(title, message, isWarning) {
    const notif = document.getElementById('global-notification');
    const titleEl = notif.querySelector('.notif-title');
    const bodyEl = notif.querySelector('.notif-body');
    const progressBar = document.getElementById('notif-progress-bar');

    titleEl.textContent = title;
    bodyEl.textContent = message;

    if (isWarning) {
        notif.classList.add('warning-notif');
        notif.querySelector('.notif-icon').textContent = '⚠️';
    } else {
        notif.classList.remove('warning-notif');
        notif.querySelector('.notif-icon').textContent = '📡';
    }

    notif.classList.remove('hidden');

    progressBar.style.transition = 'none';
    progressBar.style.width = '100%';
    
    if (notificationTimer) clearTimeout(notificationTimer);

    setTimeout(() => {
        progressBar.style.transition = 'width 5s linear';
        progressBar.style.width = '0%';
    }, 50);

    notificationTimer = setTimeout(() => {
        notif.classList.add('hidden');
    }, 5000);
}
