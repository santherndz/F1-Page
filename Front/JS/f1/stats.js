/* ===========================
   F1 LEGENDS — stats.js
   =========================== */
 
const API = "https://api.openf1.org/v1";
 
// ─── FUNCIÓN GENÉRICA PARA FETCH ───────────────────────────────────────────
// Función asíncrona reutilizable para cualquier endpoint de la API
const fetchF1Data = async (endpoint) => {
    const response = await fetch(`${API}/${endpoint}`);
    if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
    return response.json();
};
 
// ─── MOSTRAR ERROR ──────────────────────────────────────────────────────────
const showError = (containerId, message) => {
    document.getElementById(containerId).innerHTML = `
        <div class="error-msg">
            <p>⚠ ${message}</p>
            <p style="font-size:11px; margin-top:8px; color: var(--gray)">Check your connection or try again later.</p>
        </div>
    `;
};
 
// ─── ÚLTIMA SESIÓN ──────────────────────────────────────────────────────────
const loadSession = async () => {
    try {
        // Traemos la sesión más reciente
        const sessions = await fetchF1Data("sessions?session_key=latest");
        const session  = sessions[0];
 
        if (!session) throw new Error("No session data found");
 
        const date = new Date(session.date_start).toLocaleDateString("en-GB", {
            day: "numeric", month: "long", year: "numeric"
        });
 
        document.getElementById("session-info").innerHTML = `
            <h3>${session.meeting_name || "Unknown Meeting"}</h3>
            <div class="session-meta">
                <div class="session-meta-item">
                    <span class="meta-label">Session</span>
                    <span class="meta-value">${session.session_name || "—"}</span>
                </div>
                <div class="session-meta-item">
                    <span class="meta-label">Circuit</span>
                    <span class="meta-value">${session.circuit_short_name || "—"}</span>
                </div>
                <div class="session-meta-item">
                    <span class="meta-label">Country</span>
                    <span class="meta-value">${session.country_name || "—"}</span>
                </div>
                <div class="session-meta-item">
                    <span class="meta-label">Date</span>
                    <span class="meta-value">${date}</span>
                </div>
                <div class="session-meta-item">
                    <span class="meta-label">Type</span>
                    <span class="meta-value">${session.session_type || "—"}</span>
                </div>
            </div>
        `;
    } catch (error) {
        showError("session-info", "Could not load session data.");
        console.error("Session error:", error);
    }
};
 
// ─── CLASIFICACIÓN DE PILOTOS ───────────────────────────────────────────────
const loadDriverStandings = async () => {
    try {
        const standings = await fetchF1Data("championship_drivers?session_key=latest");
 
        if (!standings || standings.length === 0) throw new Error("No standings data");
 
        // Ordenamos por puntos de mayor a menor
        const sorted = standings.sort((a, b) => b.points - a.points);
 
        // Función anónima que devuelve la clase de color según posición
        const getPosClass = (pos) => {
            if (pos === 1) return "gold";
            if (pos === 2) return "silver";
            if (pos === 3) return "bronze";
            return "";
        };
 
        const rowsHTML = sorted.map((driver, index) => {
            const pos = index + 1;
            return `
                <div class="standings-row">
                    <span class="standing-pos ${getPosClass(pos)}">${pos}</span>
                    <span class="standing-name">${driver.full_name || driver.broadcast_name || "—"}</span>
                    <span class="standing-team">${driver.team_name || "—"}</span>
                    <span class="standing-points">${driver.points} pts</span>
                </div>
            `;
        }).join("");
 
        document.getElementById("driver-standings").innerHTML = `
            <div class="standings-row header">
                <span>Pos</span>
                <span>Driver</span>
                <span>Team</span>
                <span style="text-align:right">Points</span>
            </div>
            ${rowsHTML}
        `;
    } catch (error) {
        showError("driver-standings", "Could not load driver standings.");
        console.error("Standings error:", error);
    }
};
 
// ─── PILOTOS EN PISTA ───────────────────────────────────────────────────────
const loadDriversGrid = async () => {
    try {
        const drivers = await fetchF1Data("drivers?session_key=latest");
 
        if (!drivers || drivers.length === 0) throw new Error("No drivers data");
 
        // Ordenamos por número de piloto
        const sorted = drivers.sort((a, b) => a.driver_number - b.driver_number);
 
        const cardsHTML = sorted.map(driver => `
            <div class="col-12 col-sm-6 col-lg-4">
                <div class="driver-mini-card">
                    <div class="driver-number">${driver.driver_number}</div>
                    <div class="driver-mini-info">
                        <div class="driver-mini-name">${driver.full_name || driver.broadcast_name || "—"}</div>
                        <div class="driver-mini-team">${driver.team_name || "—"}</div>
                        <div class="driver-mini-country">${driver.country_code || "—"}</div>
                    </div>
                </div>
            </div>
        `).join("");
 
        document.getElementById("drivers-grid").innerHTML = cardsHTML;
 
    } catch (error) {
        showError("drivers-grid", "Could not load drivers grid.");
        console.error("Drivers error:", error);
    }
};
 
// ─── INICIALIZAR TODO AL CARGAR EL DOM ─────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
    loadSession();
    loadDriverStandings();
    loadDriversGrid();
});