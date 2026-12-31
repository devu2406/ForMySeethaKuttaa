
// ==========================================
// BACKGROUND MUSIC
// ==========================================

const music = document.querySelector("#music");
const sound = document.querySelector("#sound");

let pin = "";
let current = "welcome";

let manuallyPaused = false;
let musicStarted = false;
let playPending = false;

music.volume = 0.7;
music.loop = true;


// Play background music

async function play() {

    if (manuallyPaused || playPending) return;

    if (!music.paused) {
        sound.textContent = "♫ Music ON";
        return;
    }

    playPending = true;

    try {

        await music.play();

        musicStarted = true;

        sound.textContent = "♫ Music ON";

    } catch (error) {

        if (error.name === "NotAllowedError") {

            sound.textContent = "♫ Music ready";

        } else {

            sound.textContent = "♫ Music unavailable";

            console.error("Music error:", error);

        }

    } finally {

        playPending = false;

    }

}


// Automatically attempt playback on page load

window.addEventListener("load", () => {

    play();

});


// Automatically start music on first interaction

function unlockMusic(event) {

    if (sound.contains(event.target)) return;

    if (!musicStarted && !manuallyPaused) {

        play();

    }

}

document.addEventListener("click", unlockMusic);

document.addEventListener("touchend", unlockMusic);

document.addEventListener("keydown", unlockMusic);


// Music status updates

music.addEventListener("playing", () => {

    musicStarted = true;

    sound.textContent = "♫ Music ON";

});

music.addEventListener("error", () => {

    sound.textContent = "♫ Music unavailable";

    console.error("Audio file could not be loaded.");

});


// Optional manual music control

sound.onclick = () => {

    if (music.paused) {

        manuallyPaused = false;

        play();

    } else {

        manuallyPaused = true;

        music.pause();

        sound.textContent = "♫ Music OFF";

    }

};


// ==========================================
// PAGE NAVIGATION
// ==========================================

function show(id) {

    document.querySelectorAll(".page").forEach(page => {

        page.classList.toggle(
            "active",
            page.id === id
        );

    });

    current = id;

    window.scrollTo(0, 0);

    if (id === "welcome") {

        pin = "";

        update();

        document.querySelector("#env")
            .classList.remove("open");

        document.querySelector("#hint")
            .textContent =
            "Hint: A special day in March ♡";

    }

}


// Open surprise and start music automatically

function start() {

    if (!manuallyPaused) {

        play();

    }

    show("lock");

}


// ==========================================
// SECRET PASSCODE
// ==========================================

function update() {

    document.querySelector("#dots").textContent =
        Array.from(
            { length: 4 },
            (_, i) => i < pin.length ? "♥" : "○"
        ).join(" ");

}


function key(k) {

    if (current !== "lock") return;

    if (k === "⌫") {

        pin = pin.slice(0, -1);

    } else if (k === "♡") {

        check();

        return;

    } else if (pin.length < 4) {

        pin += k;

    }

    update();

    if (pin.length === 4) {

        check();

    }

}


function check() {

    if (pin === "1103") {

        document.querySelector("#hint").textContent =
            "Correct, Kuttaa! ♡";

        setTimeout(() => {

            if (current === "lock") {

                show("envelope");

            }

        }, 450);

    } else {

        document.querySelector("#hint").textContent =
            "Ayyoo Kuttaa, try again 😭";

        pin = "";

        update();

    }

}


// Create passcode buttons

const keypad = [
    "1", "2", "3",
    "4", "5", "6",
    "7", "8", "9",
    "⌫", "0", "♡"
];

for (const k of keypad) {

    const button = document.createElement("button");

    button.textContent = k;

    button.onclick = () => key(k);

    document.querySelector("#keys").append(button);

}


// Keyboard support

document.addEventListener("keydown", event => {

    if (
        current === "lock" &&
        /^[0-9]$/.test(event.key)
    ) {

        key(event.key);

    }

    if (event.key === "Backspace") {

        key("⌫");

    }

    if (
        event.key === "Enter" &&
        current === "lock" &&
        pin.length === 4
    ) {

        check();

    }

});


// ==========================================
// ENVELOPE OPENING
// ==========================================

document.querySelector("#env").onclick = function () {

    if (this.classList.contains("open")) return;

    this.classList.add("open");

    setTimeout(() => {

        show("letter");

    }, 1900);

};


// ==========================================
// FIREWORKS AND SPARKLES
// ==========================================

const c = document.querySelector("#sky");
const ctx = c.getContext("2d");

let w;
let h;

let particles = [];
let rockets = [];
let frame = 0;

const reduced = matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;


// Resize canvas

function resize() {

    w = c.width = innerWidth;

    h = c.height = innerHeight;

}

resize();

window.addEventListener("resize", resize);


// Firework colours

const colors = [

    "#ffd277",
    "#ff83b9",
    "#fff5cf",
    "#d9a2ff",
    "#ff927d",
    "#ffffff",
    "#ffcf40"

];


// Create firework explosion

function burst(x, y) {

    const col =
        colors[Math.floor(Math.random() * colors.length)];

    for (let i = 0; i < 85; i++) {

        const angle = Math.random() * Math.PI * 2;

        const speed = 1 + Math.random() * 5;

        particles.push({

            x: x,

            y: y,

            vx: Math.cos(angle) * speed,

            vy: Math.sin(angle) * speed,

            life: 1,

            col: col

        });

    }

}


// ==========================================
// GRAND NEW YEAR CELEBRATION
// ==========================================

function celebrate() {

    show("final");

    if (!reduced) {

        burst(w * 0.2, h * 0.3);

        burst(w * 0.8, h * 0.25);

        setTimeout(() => {

            if (current === "final") {

                burst(w * 0.5, h * 0.2);

            }

        }, 400);

        setTimeout(() => {

            if (current === "final") {

                burst(w * 0.3, h * 0.5);

                burst(w * 0.7, h * 0.4);

            }

        }, 800);

    }

}


// Tap anywhere for extra fireworks

document.querySelector("#final")
    .addEventListener("click", event => {

        if (
            !event.target.closest("button") &&
            !reduced
        ) {

            burst(event.clientX, event.clientY);

        }

    });


// ==========================================
// ANIMATION LOOP
// ==========================================

function draw() {

    ctx.clearRect(0, 0, w, h);

    frame++;


    // Falling rose petals and golden glitter

    for (let i = 0; i < 55; i++) {

        const x = (
            i * 97.31 +
            Math.sin(frame * 0.012 + i) * 28
        ) % w;

        const y = (
            i * 73.8 +
            frame * (current === "final" ? 0.7 : 0.35)
        ) % h;

        ctx.globalAlpha =
            0.25 +
            0.3 * (1 + Math.sin(frame * 0.04 + i)) / 2;

        ctx.fillStyle =
            current === "final"
                ? "#ffe0a0"
                : "#ff85b3";

        if (current === "final") {

            ctx.fillRect(x, y, 2, 3);

        } else {

            ctx.beginPath();

            ctx.ellipse(
                x,
                y,
                3,
                6,
                frame * 0.01 + i,
                0,
                Math.PI * 2
            );

            ctx.fill();

        }

    }

    ctx.globalAlpha = 1;


    // Launch moving crackers

    if (
        current === "final" &&
        frame % 32 === 0
    ) {

        rockets.push({

            x: Math.random() * w,

            y: h,

            target: 40 + Math.random() * h * 0.55

        });

    }


    // Rocket movement

    for (let i = rockets.length - 1; i >= 0; i--) {

        const rocket = rockets[i];

        rocket.y -= 7;

        ctx.strokeStyle = "#ffdca2";

        ctx.beginPath();

        ctx.moveTo(rocket.x, rocket.y);

        ctx.lineTo(rocket.x, rocket.y + 25);

        ctx.stroke();

        if (rocket.y < rocket.target) {

            burst(rocket.x, rocket.y);

            rockets.splice(i, 1);

        }

    }


    // Sparkling firework particles

    for (let i = particles.length - 1; i >= 0; i--) {

        const p = particles[i];

        p.x += p.vx;

        p.y += p.vy;

        p.vy += 0.045;

        p.vx *= 0.985;

        p.life -= 0.012;

        ctx.globalAlpha = Math.max(0, p.life);

        ctx.fillStyle = p.col;

        ctx.shadowColor = p.col;

        ctx.shadowBlur = 7;

        ctx.fillRect(p.x, p.y, 2.5, 2.5);

        if (p.life <= 0) {

            particles.splice(i, 1);

        }

    }

    ctx.globalAlpha = 1;

    ctx.shadowBlur = 0;

    if (!reduced) {

        requestAnimationFrame(draw);

    }

}


// Start animations

if (!reduced) {

    draw();

}
