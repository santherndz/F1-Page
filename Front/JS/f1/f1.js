/* ===========================
F1 LEGENDS — f1.js
   =========================== */
 
 
// ─── DATOS DE PILOTOS (carrusel) ───────────────────────────────────────────
 
const drivers = [
    {
        name: "Max Verstappen",
        wins: 71,
        championships: 4,
        description: "Four-time world champion known for his aggressive and precise driving style. The youngest race winner in F1 history.",
        img: "../img/f1/max.png"
    },
    {
        name: "Ayrton Senna",
        wins: 41,
        championships: 3,
        description: "Widely regarded as one of the greatest drivers ever. His mastery in the rain and raw qualifying pace remain legendary.",
        img: "../img/f1/senna.jpg"
    },
    {
        name: "Lewis Hamilton",
        wins: 103,
        championships: 7,
        description: "The most decorated driver in F1 history. Record holder for wins, pole positions and podium finishes.",
        img: "../img/f1/hamilton.jpg"
    }
];
 
 
// ─── DATOS CARD FLIP ───────────────────────────────────────────────────────
 
const cardData = {
    // DRIVERS
    senna: {
        bio: "Ayrton Senna da Silva was a Brazilian racing driver who competed in Formula One from 1984 to 1994. Three-time world champion, he is widely regarded as one of the greatest drivers in history. He died during the 1994 San Marino Grand Prix.",
        video: "../img/f1/videos/senna vid.mp4"
    },
    schumacher: {
        bio: "Michael Schumacher is a German former racing driver who competed in Formula One from 1991 to 2012. Seven-time world champion, he dominated F1 in the early 2000s with Ferrari and revolutionized physical preparation in motorsport.",
        video: "../img/f1/videos/michael vid.mp4"
    },
    hamilton: {
        bio: "Sir Lewis Hamilton is a British racing driver who holds the record for most World Championship titles (7), most wins (103), most pole positions and most podium finishes in Formula One history. He has been a dominant force in modern F1.",
        video: "../img/f1/videos/hamilton vid.mp4"
    },
    // CARS
    mp44: {
        bio: "The McLaren MP4/4 is widely considered the greatest Formula 1 car ever built. Designed by Gordon Murray and Steve Nichols for the 1988 season, it was powered by a Honda turbocharged engine and won 15 of 16 races that year.",
        video: "../img/f1/videos/mp4 vid.mp4"
    },
    f2004: {
        bio: "The Ferrari F2004 was one of the most dominant cars in F1 history. Driven by Michael Schumacher, it won 15 of 18 races in the 2004 season. Its combination of aerodynamics and V10 engine reliability made it nearly unbeatable.",
        video: "../img/f1/videos/f2004 vid.mp4"
    },
    w11: {
        bio: "The Mercedes-AMG F1 W11 EQ Performance was the most technically advanced car of its era. Introduced with the controversial Dual-Axis Steering (DAS) system in 2020, it set multiple lap records and secured both championship titles.",
        video: "../img/f1/videos/w11 vid.mp4"
    }
};
 
 
// ─── CARD FLIP ─────────────────────────────────────────────────────────────
 
// Función asíncrona que carga el contenido del reverso antes de voltear
const flipCard = async (cardElement, key) => {
    const back = cardElement.querySelector(".card-back");
 
    // Si ya está volteada la regresamos
    if (cardElement.classList.contains("flipped")) {
        cardElement.classList.remove("flipped");
        await new Promise(resolve => setTimeout(resolve, 600));
        back.innerHTML = "";
        return;
    }
 
    // Cargamos datos asincrónicamente antes de mostrar el reverso
    const data = await new Promise(resolve => {
        setTimeout(() => resolve(cardData[key]), 100);
    });
 
    // Construimos el reverso con video local
    back.innerHTML = `
        <div class="card-back-video">
            <video autoplay muted loop playsinline>
                <source src="${data.video}" type="video/mp4">
            </video>
        </div>
        <div class="card-back-info">
            <p>${data.bio}</p>
            <button class="btn-flip-back">← Back</button>
        </div>
    `;
 
    // Botón Back — event listener directo al elemento recién creado
    back.querySelector(".btn-flip-back").addEventListener("click", (e) => {
        e.preventDefault();
        flipCard(cardElement, key);
    });
 
    cardElement.classList.add("flipped");
};
 
 
// ─── FUNCIÓN ASÍNCRONA CARRUSEL ────────────────────────────────────────────
 
// Función asíncrona que carga el nuevo piloto con una pequeña transición de fade
const loadDriver = async (index) => {
    const img        = document.querySelector(".content-drivers img");
    const infoDriver = document.querySelector(".info-driver");
 
    if (!img || !infoDriver) return;
 
    img.style.opacity        = "0";
    infoDriver.style.opacity = "0";
 
    await new Promise(resolve => setTimeout(resolve, 400));
 
    const driver = drivers[index];
    img.src             = driver.img;
    img.alt             = driver.name;
    infoDriver.innerHTML = `
        <p><strong>Name:</strong> ${driver.name}</p>
        <p><strong>Championships:</strong> ${driver.championships}</p>
        <p><strong>Wins:</strong> ${driver.wins}</p>
        <p><strong>Description:</strong> ${driver.description}</p>
        <a href="drivers.html" class="btn" target="_self">Learn More</a>
    `;
 
    img.style.opacity        = "1";
    infoDriver.style.opacity = "1";
};
 
 
// ─── TODO LO QUE NECESITA EL DOM — UN SOLO DOMContentLoaded ───────────────
 
document.addEventListener("DOMContentLoaded", () => {
 
    // ── Carrusel ────────────────────────────────────────────────────────────
    let currentDriver = 0;
 
    const updateDots = (index) => {
        document.querySelectorAll(".carousel-dot").forEach((dot, i) => {
            dot.classList.toggle("active", i === index);
        });
    };
 
    const next = () => {
        currentDriver = (currentDriver + 1) % drivers.length;
        loadDriver(currentDriver);
        updateDots(currentDriver);
    };
 
    const prev = () => {
        currentDriver = (currentDriver - 1 + drivers.length) % drivers.length;
        loadDriver(currentDriver);
        updateDots(currentDriver);
    };
 
    const btnNext = document.getElementById("carousel-next");
    const btnPrev = document.getElementById("carousel-prev");
    if (btnNext) btnNext.addEventListener("click", () => { next(); resetTimer(); });
    if (btnPrev) btnPrev.addEventListener("click", () => { prev(); resetTimer(); });
 
    document.querySelectorAll(".carousel-dot").forEach((dot, i) => {
        dot.addEventListener("click", () => {
            currentDriver = i;
            loadDriver(currentDriver);
            updateDots(currentDriver);
            resetTimer();
        });
    });
 
    let timer = setInterval(() => next(), 5000);
 
    const resetTimer = () => {
        clearInterval(timer);
        timer = setInterval(() => next(), 5000);
    };
 
    // ── Card flip ───────────────────────────────────────────────────────────
    document.querySelectorAll(".learn-more-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            const card = btn.closest(".f1-card");
            const key  = card.dataset.key;
            flipCard(card, key);
        });
    });
 
    // ── Did you know — timer + pausa hover ──────────────────────────────────
    const didYouKnowFacts = [
        "A Formula 1 steering wheel is incredibly complex — it can have 20 or more buttons, switches, and rotary dials, allowing the driver to control things like brake balance, engine modes, fuel usage, and even communication with the team, all while racing at over 300 km/h.",
        "F1 tires can reach temperatures of over 120°C during a race. At that temperature they become sticky, which is exactly what gives them maximum grip on the asphalt.",
        "A Formula 1 car generates so much downforce that at high speeds it could theoretically drive upside down on a tunnel ceiling.",
        "An F1 driver can lose up to 3 kg of body weight in sweat during a single race, with cockpit temperatures often exceeding 50°C.",
        "The gearbox of an F1 car can complete a gear change in just 50 milliseconds — about 5 times faster than the blink of a human eye.",
        "F1 cars have no traction control since 2008. Every bit of grip management is handled purely by the driver's right foot.",
        "A pit stop crew of around 20 mechanics can change all four tires in under 2 seconds — the world record is 1.82 seconds."
    ];
 
    let lastFactIndex = 0;
 
    const didYouKnowText = document.getElementById("did-you-know-text");
 
    if (didYouKnowText) {
 
        // Función anónima — elige un fact diferente al actual
        const getNextFact = () => {
            let next = Math.floor(Math.random() * didYouKnowFacts.length);
            if (next === lastFactIndex) {
                next = (next + 1) % didYouKnowFacts.length;
            }
            lastFactIndex = next;
            return didYouKnowFacts[next];
        };
 
        // Función asíncrona para el fade entre textos
        const changeFact = async () => {
            didYouKnowText.style.opacity = "0";
            await new Promise(resolve => setTimeout(resolve, 800));
            didYouKnowText.textContent = getNextFact();
            didYouKnowText.style.opacity = "1";
        };
 
        // Timer automático cada 6 segundos
        let factTimer = setInterval(() => changeFact(), 6000);
 
        // Al pasar el mouse — pausa el timer para que el usuario pueda leer
        didYouKnowText.addEventListener("mouseover", () => {
            clearInterval(factTimer);
        });
 
        // Al sacar el mouse — reanuda el timer
        didYouKnowText.addEventListener("mouseout", () => {
            factTimer = setInterval(() => changeFact(), 6000);
        });
    }

}); // fin DOMContentLoaded