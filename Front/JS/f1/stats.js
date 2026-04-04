/* ===========================
F1 LEGENDS — stats.js
APIs: f1api.dev + OpenF1
=========================== */

const F1API  = "https://f1api.dev/api";
const OPENF1 = "https://api.openf1.org/v1";

// ─── FUNCIÓN GENÉRICA FETCH ─────────────────────────────────────────────────
// Función asíncrona reutilizable para cualquier endpoint
const fetchData = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Error ${response.status}: ${response.statusText}`);
    return response.json();
};

// ─── MOSTRAR ERROR ──────────────────────────────────────────────────────────
const showError = (containerId, message) => {
    document.getElementById(containerId).innerHTML = `
        <div class="error-msg">
            <p>⚠ ${message}</p>
            <p style="font-size:11px; margin-top:8px; color:var(--gray)">
                Check your connection or try again later.
            </p>
        </div>
    `;
};

// ─── ÚLTIMA SESIÓN (OpenF1) ─────────────────────────────────────────────────
const loadSession = async () => {
    try {
        const sessions = await fetchData(`${OPENF1}/sessions?session_key=latest`);
        const session  = sessions[0];
        if (!session) throw new Error("No session data");

        const date = new Date(session.date_start).toLocaleDateString("en-GB", {
            day: "numeric", month: "long", year: "numeric"
        });

        document.getElementById("session-info").innerHTML = `
            <h3>${session.meeting_name || session.country_name + " Grand Prix" || "Latest Session"}</h3>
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
 
// ─── CLASIFICACIÓN DE PILOTOS (f1api.dev) ──────────────────────────────────
const loadDriverStandings = async () => {
    try {
        const data = await fetchData(`${F1API}/current/drivers-championship?limit=25`);
        const standings = data.drivers_championship;
 
        if (!standings || standings.length === 0) throw new Error("No standings data");
 
        // Función anónima — color por posición
        const getPosClass = (pos) => {
            if (pos === 1) return "gold";
            if (pos === 2) return "silver";
            if (pos === 3) return "bronze";
            return "";
        };
 
        const rowsHTML = standings.map(entry => {
            const pos  = entry.position;
            const name = `${entry.driver.name} ${entry.driver.surname}`;
            const team = entry.team?.teamName || "—";
 
            return `
                <div class="standings-row">
                    <span class="standing-pos ${getPosClass(pos)}">${pos}</span>
                    <span class="standing-name">${name}</span>
                    <span class="standing-team">${team}</span>
                    <span class="standing-points">${entry.points} pts</span>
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
 
// ─── CLASIFICACIÓN DE CONSTRUCTORES (f1api.dev) ─────────────────────────────
const loadConstructorStandings = async () => {
    try {
        const data = await fetchData(`${F1API}/current/constructors-championship?limit=15`);
        const standings = data.constructors_championship;
 
        if (!standings || standings.length === 0) throw new Error("No constructors data");
 
        const getPosClass = (pos) => {
            if (pos === 1) return "gold";
            if (pos === 2) return "silver";
            if (pos === 3) return "bronze";
            return "";
        };
 
        const rowsHTML = standings.map(entry => {
            const pos = entry.position;
            return `
                <div class="standings-row">
                    <span class="standing-pos ${getPosClass(pos)}">${pos}</span>
                    <span class="standing-name">${entry.team.teamName}</span>
                    <span class="standing-team">${entry.team.country || "—"}</span>
                    <span class="standing-points">${entry.points} pts</span>
                </div>
            `;
        }).join("");
 
        document.getElementById("constructor-standings").innerHTML = `
            <div class="standings-row header">
                <span>Pos</span>
                <span>Team</span>
                <span>Country</span>
                <span style="text-align:right">Points</span>
            </div>
            ${rowsHTML}
        `;
    } catch (error) {
        showError("constructor-standings", "Could not load constructor standings.");
        console.error("Constructors error:", error);
    }
};
 
// ─── ÚLTIMAS CARRERAS (f1api.dev) ───────────────────────────────────────────
// Usamos current/last para la última carrera y buscamos resultados por año/ronda
const loadRecentRaces = async () => {
    try {
        // Traemos la última carrera directamente
        const lastData = await fetchData(`${F1API}/current/last`);
        const lastRace = lastData.race?.[0];
        if (!lastRace) throw new Error("No race data");
 
        const season     = lastData.season;
        const lastRound  = lastData.round;
 
        // Calculamos las últimas 5 rondas disponibles
        const rounds = [];
        for (let r = lastRound; r > Math.max(0, lastRound - 5); r--) {
            rounds.push(r);
        }
 
        // Función anónima que construye la card de cada carrera
        const buildCard = (race, round) => {
            const date = race.schedule?.race?.date
                ? new Date(race.schedule.race.date).toLocaleDateString("en-GB", {
                    day: "numeric", month: "short", year: "numeric"
                })
                : "—";
            const name   = race.raceName || `${race.circuit?.country || ""} Grand Prix`;
            const winner = race.winner
                ? `${race.winner.name} ${race.winner.surname}`
                : "TBD";
            const team   = race.teamWinner?.teamName || "—";
 
            return `
                <div class="col-12 col-md-6 col-lg-4">
                    <div class="race-card">
                        <div class="race-round">Round ${round}</div>
                        <div class="race-name">${name}</div>
                        <div class="race-circuit">${race.circuit?.circuitName || "—"}</div>
                        <div class="race-date">${date}</div>
                        <div class="race-winner">🏆 ${winner}</div>
                        <div class="race-country">${team}</div>
                    </div>
                </div>
            `;
        };
 
        // Traemos todas las rondas en paralelo
        const raceRequests = rounds.map(r => fetchData(`${F1API}/${season}/${r}`));
        const results      = await Promise.allSettled(raceRequests);
 
        const cardsHTML = results
            .map((result, i) => {
                if (result.status === "fulfilled") {
                    const race = result.value.race?.[0];
                    if (race) return buildCard(race, rounds[i]);
                }
                return "";
            })
            .filter(Boolean)
            .join("");
 
        document.getElementById("recent-races").innerHTML = cardsHTML || `
            <div class="error-msg"><p>No completed races available.</p></div>
        `;
 
    } catch (error) {
        showError("recent-races", "Could not load recent races.");
        console.error("Races error:", error);
    }
};
 
// ─── INICIALIZAR TODO ───────────────────────────────────────────────────────
// Usamos Promise.all para lanzar todas las llamadas en paralelo
// así la página no espera una por una sino que cargan al mismo tiempo
document.addEventListener("DOMContentLoaded", () => {
    Promise.all([
        loadSession(),
        loadDriverStandings(),
        loadConstructorStandings(),
        loadRecentRaces()
    ]);
});