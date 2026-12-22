
"use strict";

/* ==========================================
   GEOMITY V1.1 — A HORROR SHAPE
   CROW DEVELOPERS
   WINDOWS + ANDROID
========================================== */

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const overlay = document.getElementById("overlay");
const startButton = document.getElementById("start-button");
const exitLevelButton = document.getElementById("exit-level-button");
const resultTitle = document.getElementById("result-title");
const resultText = document.getElementById("result-text");

const fragmentDisplay = document.getElementById("fragments");
const messageDisplay = document.getElementById("message");
const mapNameDisplay = document.getElementById("map-name");

const mapScreen = document.getElementById("map-screen");
const hud = document.getElementById("hud");

const deviceScreen = document.getElementById("device-screen");
const orientationScreen = document.getElementById("orientation-screen");

const androidButton = document.getElementById("android-button");
const windowsButton = document.getElementById("windows-button");

const touchControls = document.getElementById("touch-controls");
const touchCollect = document.getElementById("touch-collect");
const touchExit = document.getElementById("touch-exit");
const touchFlashlight = document.getElementById("touch-flashlight");
const touchPause = document.getElementById("touch-pause");

const jumpscareOverlay = document.getElementById("jumpscare-overlay");

const FOV = Math.PI / 3;
const MAX_DISTANCE = 14;
const SAVE_KEY = "geomity_unlocked_map";
const SETTINGS_KEY = "geomity_settings_v1";

let lookSensitivity = 1;

try {
    const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    const sensitivity = Number(settings?.sensitivity);

    if (Number.isFinite(sensitivity)) {
        lookSensitivity = Math.min(1.5, Math.max(0.5, sensitivity / 100));
    }
} catch (error) {
    console.warn("Sensitivity settings unavailable:", error);
}

const PLAYER_START = { x: 1.5, y: 1.5, angle: 0 };

/* ==========================================
   MAPS
========================================== */

const MAPS = [
    {
        id: 1, name: "THE FORGOTTEN MAZE", difficulty: "EASY",
        fragments: 3, monsterSpeed: 0.65, playerSpeed: 2.2,
        darkness: 0.94, lightRadius: 0.55,
        maze: [
            "111111111111", "100000000001", "101110110101",
            "100010000001", "110010111101", "100000100001",
            "101110101101", "100000000001", "111111111111"
        ]
    },
    {
        id: 2, name: "THE SILENT ROOMS", difficulty: "MEDIUM",
        fragments: 4, monsterSpeed: 0.85, playerSpeed: 2.2,
        darkness: 0.96, lightRadius: 0.48,
        maze: [
            "111111111111", "100000000001", "101010101101",
            "100000000001", "101101011101", "100000000001",
            "101011010101", "100000000001", "111111111111"
        ]
    },
    {
        id: 3, name: "THE HOLLOW DEPTHS", difficulty: "HARD",
        fragments: 5, monsterSpeed: 1.05, playerSpeed: 2.15,
        darkness: 0.975, lightRadius: 0.40,
        maze: [
            "111111111111", "100000000001", "111010111101",
            "100000000001", "101110110101", "100000000001",
            "101011011101", "100000000001", "111111111111"
        ]
    },
    {
        id: 4, name: "THE DARKEST HOUR", difficulty: "EXTREME",
        fragments: 6, monsterSpeed: 1.25, playerSpeed: 2.1,
        darkness: 0.985, lightRadius: 0.32,
        maze: [
            "111111111111", "100000000001", "101110101101",
            "100000000001", "111011101101", "100000000001",
            "101101011101", "100000000001", "111111111111"
        ]
    },
    {
        id: 5, name: "THE IMPOSSIBLE", difficulty: "IMPOSSIBLE",
        fragments: 7, monsterSpeed: 1.45, playerSpeed: 2.0,
        darkness: 0.995, lightRadius: 0.25,
        maze: [
            "111111111111", "100000000001", "101011101101",
            "100000000001", "110110111101", "100000000001",
            "101101011101", "100000000001", "111111111111"
        ]
    }
];

function createExpandedMaze(seed, width = 21, height = 15) {
    const grid = Array.from({ length: height }, () => Array(width).fill("1"));
    let randomState = seed >>> 0;

    const random = () => {
        randomState = (randomState * 1664525 + 1013904223) >>> 0;
        return randomState / 4294967296;
    };

    const stack = [[1, 1]];
    grid[1][1] = "0";

    const directions = [[2, 0], [-2, 0], [0, 2], [0, -2]];

    while (stack.length) {
        const [x, y] = stack[stack.length - 1];

        const choices = directions
            .map(([dx, dy]) => [x + dx, y + dy, dx, dy])
            .filter(([nx, ny]) =>
                nx > 0 && ny > 0 &&
                nx < width - 1 && ny < height - 1 &&
                grid[ny][nx] === "1"
            );

        if (!choices.length) {
            stack.pop();
            continue;
        }

        const [nx, ny, dx, dy] = choices[Math.floor(random() * choices.length)];

        grid[y + dy / 2][x + dx / 2] = "0";
        grid[ny][nx] = "0";
        stack.push([nx, ny]);
    }

    const loopCount = 10 + Math.floor(random() * 8);

    for (let i = 0; i < loopCount; i++) {
        const x = 1 + Math.floor(random() * (width - 2));
        const y = 1 + Math.floor(random() * (height - 2));

        if (
            grid[y][x] === "1" &&
            (
                (grid[y][x - 1] === "0" && grid[y][x + 1] === "0") ||
                (grid[y - 1][x] === "0" && grid[y + 1][x] === "0")
            )
        ) {
            grid[y][x] = "0";
        }
    }

    return grid.map(row => row.join(""));
}

MAPS.push(
    {
        id: 6, name: "THE SUNKEN ARCHIVE", difficulty: "NIGHTMARE",
        fragments: 8, monsterSpeed: 1.52, playerSpeed: 2.0,
        darkness: 0.992, lightRadius: 0.29,
        maze: createExpandedMaze(606)
    },
    {
        id: 7, name: "THE CRIMSON PASSAGE", difficulty: "NIGHTMARE+",
        fragments: 9, monsterSpeed: 1.62, playerSpeed: 1.95,
        darkness: 0.994, lightRadius: 0.27,
        maze: createExpandedMaze(707)
    },
    {
        id: 8, name: "THE SHAPE'S DOMAIN", difficulty: "FINAL CHALLENGE",
        fragments: 10, monsterSpeed: 1.72, playerSpeed: 1.9,
        darkness: 0.996, lightRadius: 0.25,
        maze: createExpandedMaze(808)
    }
);

/* ==========================================
   GAME STATE
========================================== */

let selectedMap = 1;
let currentMap = MAPS[0];
let maze = currentMap.maze;
let selectedDevice = null;

let player = null;
let monster = null;
let exitPosition = null;
let fragments = [];

let fragmentCount = 0;
let requiredFragments = 3;

let currentMonsterSpeed = 0.65;
let currentPlayerSpeed = 2.2;
let currentDarkness = 0.94;
let currentLightRadius = 0.55;

let flashlight = true;
let state = "device-selection";
let keys = {};

let lastTime = 0;
let depthBuffer = [];
let rayCount = 0;

let pathTimer = 0;
let monsterTarget = null;
let audioContext = null;
let scareCooldown = 0;

let touchLookPointer = null;
let lastTouchLookX = 0;

let exitOpening = false;
let exitOpenStarted = 0;
let exitOpenProgress = 0;
const EXIT_OPEN_DURATION = 1000;

let scareTimer = null;
let scareCooldownTimer = 0;

/* ==========================================
   PROGRESS
========================================== */

let unlockedMap = 1;

try {
    const saved = Number(localStorage.getItem(SAVE_KEY));

    if (Number.isFinite(saved) && saved >= 1) {
        unlockedMap = Math.min(8, Math.floor(saved));
    }
} catch (error) {
    console.warn("Progress storage unavailable:", error);
}

function saveProgress() {
    try {
        localStorage.setItem(SAVE_KEY, String(unlockedMap));
    } catch (error) {
        console.warn("Could not save progress:", error);
    }
}

/* ==========================================
   AUDIO
========================================== */

function playTone(frequency = 440, duration = 0.12, type = "sine", volume = 0.07) {
    try {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }

        if (audioContext.state === "suspended") {
            audioContext.resume();
        }

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();

        oscillator.type = type;
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(volume, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioContext.currentTime + duration
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start();
        oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
        console.warn("Audio unavailable:", error);
    }
}

function playInteractionSound() {
    playTone(720, 0.12, "triangle", 0.06);
    setTimeout(() => playTone(980, 0.15, "sine", 0.045), 70);
}

/* ==========================================
   DEVICE SELECTION
========================================== */

function setTouchControlsVisible(visible) {
    if (!touchControls) return;

    touchControls.classList.toggle("hidden", !visible);
    touchControls.style.display = visible ? "block" : "none";
}

function showDeviceSelection() {
    state = "device-selection";
    selectedDevice = null;
    keys = {};

    setTouchControlsVisible(false);

    deviceScreen.classList.remove("hidden");
    deviceScreen.style.display = "flex";

    orientationScreen.classList.add("hidden");
    orientationScreen.style.display = "none";

    mapScreen.classList.add("hidden");
    mapScreen.style.display = "none";

    overlay.classList.add("hidden");
    overlay.style.display = "none";

    hud.style.display = "none";

    if (document.pointerLockElement) {
        document.exitPointerLock();
    }
}

function isLandscape() {
    return window.innerWidth > window.innerHeight;
}

function chooseDevice(device) {
    if (device !== "android" && device !== "windows") return;

    selectedDevice = device;

    deviceScreen.classList.add("hidden");
    deviceScreen.style.display = "none";

    const hint = document.getElementById("hint");

    if (device === "android") {
        setTouchControlsVisible(false);

        if (hint) {
            hint.textContent =
                "JOYSTICK: MOVE | DRAG RIGHT SIDE: LOOK | COLLECT: FRAGMENT | EXIT: OPEN";
        }

        if (isLandscape()) {
            showMapSelection();
        } else {
            checkAndroidOrientation();
        }
    } else {
        setTouchControlsVisible(false);

        if (hint) {
            hint.textContent =
                "WASD: MOVE | MOUSE: LOOK | F: FLASHLIGHT | E: COLLECT | Q: OPEN EXIT | ESC: PAUSE";
        }

        orientationScreen.classList.add("hidden");
        orientationScreen.style.display = "none";

        showMapSelection();
    }
}

function checkAndroidOrientation() {
    if (selectedDevice !== "android") return;

    if (!isLandscape()) {
        if (state === "playing") pauseGame();

        orientationScreen.classList.remove("hidden");
        orientationScreen.style.display = "flex";
    } else {
        orientationScreen.classList.add("hidden");
        orientationScreen.style.display = "none";

        if (state === "device-selection") {
            showMapSelection();
        }
    }
}

androidButton.addEventListener("click", () => chooseDevice("android"));
windowsButton.addEventListener("click", () => chooseDevice("windows"));

window.addEventListener("resize", checkAndroidOrientation);
window.addEventListener("orientationchange", checkAndroidOrientation);

/* ==========================================
   CANVAS
========================================== */

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resize);
resize();

/* ==========================================
   MAP SELECTION
========================================== */

function showMapSelection() {
    if (!selectedDevice) return;

    state = "menu";
    keys = {};

    setTouchControlsVisible(false);

    if (window.GeomityMusic) window.GeomityMusic.play("menu");

    if (document.pointerLockElement) document.exitPointerLock();

    deviceScreen.classList.add("hidden");
    orientationScreen.classList.add("hidden");

    mapScreen.classList.remove("hidden");
    mapScreen.style.display = "flex";

    overlay.classList.add("hidden");
    overlay.style.display = "none";

    hud.style.display = "none";

    startButton.classList.remove("hidden");
    startButton.style.display = "block";

    exitLevelButton.classList.add("hidden");
    exitLevelButton.style.display = "none";

    updateMapSelection();
}

const mapPrevButton = document.getElementById("map-prev-button");
const mapNextButton = document.getElementById("map-next-button");
const mapPlayButton = document.getElementById("map-play-button");

const mapPreviewNumber = document.getElementById("map-preview-number");
const mapPreviewSymbol = document.getElementById("map-preview-symbol");
const mapPreviewTitle = document.getElementById("map-preview-title");
const mapPreviewDifficulty = document.getElementById("map-preview-difficulty");
const mapPreviewStatus = document.getElementById("map-preview-status");

function updateMapSelection() {
    const map = MAPS[selectedMap - 1];
    if (!map) return;

    const unlocked = map.id <= unlockedMap;

    mapPreviewNumber.textContent = `MAP ${map.id} OF ${MAPS.length}`;
    mapPreviewSymbol.textContent = String(map.id).padStart(2, "0");
    mapPreviewTitle.textContent = map.name;
    mapPreviewDifficulty.textContent = map.difficulty;
    mapPreviewStatus.textContent = unlocked ? "UNLOCKED" : "LOCKED";

    mapPreviewStatus.classList.toggle("unlocked", unlocked);
    mapPreviewStatus.classList.toggle("locked", !unlocked);

    mapPlayButton.disabled = !unlocked;
    mapPlayButton.textContent = unlocked ? "PLAY MAP" : "MAP LOCKED";

    mapPrevButton.disabled = selectedMap === 1;
    mapNextButton.disabled = selectedMap === MAPS.length;
}

function changeSelectedMap(direction) {
    const next = selectedMap + direction;

    if (next < 1 || next > MAPS.length) return;

    selectedMap = next;
    updateMapSelection();
}

mapPrevButton.addEventListener("click", () => changeSelectedMap(-1));
mapNextButton.addEventListener("click", () => changeSelectedMap(1));

mapPlayButton.addEventListener("click", () => {
    const map = MAPS[selectedMap - 1];

    if (!map || map.id > unlockedMap) return;

    currentMap = map;
    maze = map.maze;
    startNewGame();
});

const mapExitButton = document.getElementById("map-exit-button");

if (mapExitButton) {
    mapExitButton.addEventListener("click", () => {
        window.location.href = "../index.html";
    });
}

/* ==========================================
   MAZE COLLISION AND POSITIONING
========================================== */

function wallAt(x, y) {
    const mx = Math.floor(x);
    const my = Math.floor(y);

    return !maze[my] || maze[my][mx] !== "0";
}

function canOccupy(x, y, radius = 0.19) {
    return (
        !wallAt(x - radius, y - radius) &&
        !wallAt(x + radius, y - radius) &&
        !wallAt(x - radius, y + radius) &&
        !wallAt(x + radius, y + radius)
    );
}

function getReachableCells() {
    const start = {
        x: Math.floor(PLAYER_START.x),
        y: Math.floor(PLAYER_START.y)
    };

    if (wallAt(start.x + 0.5, start.y + 0.5)) {
        throw new Error("Player starting position is inside a wall.");
    }

    const queue = [start];
    const visited = new Set([`${start.x},${start.y}`]);
    const cells = [];
    const directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];

    let index = 0;

    while (index < queue.length) {
        const cell = queue[index++];

        cells.push({
            x: cell.x + 0.5,
            y: cell.y + 0.5,
            distance:
                Math.abs(cell.x - start.x) +
                Math.abs(cell.y - start.y)
        });

        for (const [dx, dy] of directions) {
            const nx = cell.x + dx;
            const ny = cell.y + dy;
            const key = `${nx},${ny}`;

            if (visited.has(key)) continue;
            if (wallAt(nx + 0.5, ny + 0.5)) continue;

            visited.add(key);
            queue.push({ x: nx, y: ny });
        }
    }

    return cells;
}

function chooseMapPositions(map) {
    const cells = getReachableCells();

    if (cells.length < map.fragments + 4) {
        throw new Error(`Map ${map.id} does not have enough reachable spaces.`);
    }

    const available = cells.filter(cell =>
        Math.hypot(cell.x - PLAYER_START.x, cell.y - PLAYER_START.y) > 1.5
    );

    available.sort((a, b) => b.distance - a.distance);

    exitPosition = { x: available[0].x, y: available[0].y };

    const monsterCell = available.find(cell =>
        Math.hypot(cell.x - exitPosition.x, cell.y - exitPosition.y) > 2
    ) || available[1];

    monster = { x: monsterCell.x, y: monsterCell.y };

    const candidates = available.filter(cell =>
        Math.hypot(cell.x - exitPosition.x, cell.y - exitPosition.y) > 1.2 &&
        Math.hypot(cell.x - monster.x, cell.y - monster.y) > 1.2
    );

    candidates.sort((a, b) => a.distance - b.distance);

    fragments = [];
    const used = [];

    for (const candidate of candidates) {
        if (fragments.length >= map.fragments) break;

        const spaced = used.every(position =>
            Math.hypot(candidate.x - position.x, candidate.y - position.y) >= 2
        );

        if (spaced || candidates.length - used.length <= map.fragments - fragments.length) {
            fragments.push({ x: candidate.x, y: candidate.y, found: false });
            used.push(candidate);
        }
    }

    for (const candidate of candidates) {
        if (fragments.length >= map.fragments) break;

        const exists = fragments.some(fragment =>
            fragment.x === candidate.x && fragment.y === candidate.y
        );

        if (!exists) {
            fragments.push({ x: candidate.x, y: candidate.y, found: false });
        }
    }

    if (fragments.length !== map.fragments) {
        throw new Error(`Could not place all fragments in map ${map.id}.`);
    }
}

/* ==========================================
   RAYCASTING
========================================== */

function castRay(angle) {
    const step = 0.025;

    for (let distance = 0; distance < MAX_DISTANCE; distance += step) {
        const x = player.x + Math.cos(angle) * distance;
        const y = player.y + Math.sin(angle) * distance;

        if (wallAt(x, y)) return { distance, x, y };
    }

    return { distance: MAX_DISTANCE, x: 0, y: 0 };
}

function drawWorld() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    const palettes = [
        ["#09080c", "#171015", 150, 28, 38],
        ["#080b12", "#121b25", 105, 35, 52],
        ["#0d0713", "#1b1025", 125, 24, 58],
        ["#100609", "#241015", 145, 18, 28],
        ["#080407", "#190b12", 118, 12, 30],
        ["#061011", "#102124", 70, 55, 58],
        ["#10070c", "#251019", 155, 24, 48],
        ["#09050d", "#1d1028", 125, 20, 68]
    ];

    const atmosphere = palettes[(currentMap?.id || 1) - 1] || palettes[0];

    const sky = ctx.createLinearGradient(0, 0, 0, height / 2);
    sky.addColorStop(0, atmosphere[0]);
    sky.addColorStop(1, atmosphere[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height / 2);

    const floor = ctx.createLinearGradient(0, height / 2, 0, height);
    floor.addColorStop(0, atmosphere[1]);
    floor.addColorStop(1, "#020203");
    ctx.fillStyle = floor;
    ctx.fillRect(0, height / 2, width, height / 2);

    rayCount = Math.ceil(width / 2);
    depthBuffer = new Array(rayCount);

    const columnWidth = width / rayCount;

    for (let i = 0; i < rayCount; i++) {
        const angle = player.angle - FOV / 2 + (i / rayCount) * FOV;
        const ray = castRay(angle);

        const corrected = Math.max(0.1, ray.distance * Math.cos(angle - player.angle));
        depthBuffer[i] = corrected;

        const wallHeight = Math.min(height * 2, height / corrected);
        const shade = Math.max(7, Math.floor(atmosphere[2] - corrected * 9));

        ctx.fillStyle = `rgb(${shade}, ${Math.floor(shade * atmosphere[3] / 100)}, ${Math.floor(shade * atmosphere[4] / 100)})`;

        ctx.fillRect(
            i * columnWidth,
            (height - wallHeight) / 2,
            columnWidth + 1,
            wallHeight
        );
    }

    drawObjects();
    drawLighting();
}

/* ==========================================
   OBJECT PROJECTION
========================================== */

function projectObject(x, y, drawFunction, size = 1) {
    const dx = x - player.x;
    const dy = y - player.y;
    const distance = Math.hypot(dx, dy);

    if (distance < 0.08) return;

    const angle = Math.atan2(dy, dx);

    const relative = Math.atan2(
        Math.sin(angle - player.angle),
        Math.cos(angle - player.angle)
    );

    if (Math.abs(relative) > FOV / 2 + 0.15) return;

    const depth = distance * Math.cos(relative);
    if (depth <= 0) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    const screenX =
        width / 2 +
        Math.tan(relative) * width / (2 * Math.tan(FOV / 2));

    const column = Math.max(
        0,
        Math.min(rayCount - 1, Math.floor(screenX / width * rayCount))
    );

    if (depthBuffer[column] < depth - 0.15) return;

    drawFunction(screenX, height / 2, height / depth * size, depth);
}

/* ==========================================
   OBJECT GRAPHICS
========================================== */

function drawFragment(x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);

    ctx.shadowBlur = 25;
    ctx.shadowColor = "#ff1e48";

    const s = Math.max(5, size * 0.45);

    ctx.fillStyle = "#ff294e";
    ctx.fillRect(-s / 2, -s / 2, s, s);

    ctx.fillStyle = "#ffd1d9";
    ctx.fillRect(-s / 6, -s / 6, s / 3, s / 3);

    ctx.restore();
}

function drawExit(x, y, size) {
    ctx.save();

    const unlocked = fragmentCount >= requiredFragments;
    const w = Math.max(8, size * 0.45);
    const h = Math.max(12, size * 0.9);

    const progress = exitOpening ? exitOpenProgress : 0;
    const slide = progress * w;

    ctx.shadowBlur = 25;
    ctx.shadowColor = unlocked ? "#27e8a0" : "#a51b30";

    ctx.fillStyle = unlocked ? "#12694e" : "#35101b";

    // Door panel slides sideways as Q opens it.
    ctx.fillRect(x - w / 2 + slide, y - h / 2, w, h);

    ctx.strokeStyle = unlocked ? "#63ffd0" : "#d34b63";
    ctx.lineWidth = Math.max(1, size * 0.035);
    ctx.strokeRect(x - w / 2 + slide, y - h / 2, w, h);

    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(
        x + w * 0.28 + slide,
        y,
        Math.max(1, size * 0.025),
        0,
        Math.PI * 2
    );
    ctx.fill();

    ctx.restore();
}

function drawShadow(x, y, size) {
    ctx.save();

    const pulse = 1 + Math.sin(performance.now() * 0.004) * 0.055;
    const width = Math.max(10, size * 0.43) * pulse;
    const height = Math.max(18, size * 0.92) * pulse;
    const sway = Math.sin(performance.now() * 0.0025) * width * 0.045;

    ctx.translate(x + sway, y);
    ctx.shadowBlur = Math.max(12, size * 0.18);
    ctx.shadowColor = "#d10d38";

    const body = ctx.createLinearGradient(0, -height * 0.55, 0, height * 0.55);
    body.addColorStop(0, "#2b0715");
    body.addColorStop(0.55, "#09030a");
    body.addColorStop(1, "#310817");

    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(-width * 0.28, -height * 0.32);
    ctx.quadraticCurveTo(-width * 0.48, -height * 0.62, 0, -height * 0.58);
    ctx.quadraticCurveTo(width * 0.48, -height * 0.62, width * 0.28, -height * 0.32);
    ctx.lineTo(width * 0.42, height * 0.24);
    ctx.quadraticCurveTo(width * 0.2, height * 0.13, width * 0.13, height * 0.5);
    ctx.lineTo(0, height * 0.34);
    ctx.lineTo(-width * 0.15, height * 0.53);
    ctx.quadraticCurveTo(-width * 0.2, height * 0.12, -width * 0.42, height * 0.25);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(230,25,65,.55)";
    ctx.lineWidth = Math.max(1, size * 0.012);
    ctx.stroke();

    ctx.fillStyle = "#050207";
    ctx.beginPath();
    ctx.ellipse(0, -height * 0.28, width * 0.24, height * 0.19, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = "#ff244d";
    ctx.shadowBlur = Math.max(8, size * 0.12);
    ctx.fillStyle = "#ff3158";

    for (const eyeX of [-width * 0.105, width * 0.105]) {
        ctx.beginPath();
        ctx.ellipse(
            eyeX, -height * 0.29,
            Math.max(1.5, width * 0.035),
            Math.max(2, height * 0.045),
            0, 0, Math.PI * 2
        );
        ctx.fill();
    }

    ctx.restore();
}

function drawObjects() {
    const objects = [];

    for (const fragment of fragments) {
        if (fragment.found) continue;

        objects.push({
            x: fragment.x,
            y: fragment.y,
            distance: Math.hypot(fragment.x - player.x, fragment.y - player.y),
            draw: (sx, sy, size) => drawFragment(sx, sy, size),
            size: 0.12
        });
    }

    objects.push({
        x: exitPosition.x,
        y: exitPosition.y,
        distance: Math.hypot(exitPosition.x - player.x, exitPosition.y - player.y),
        draw: (sx, sy, size) => drawExit(sx, sy, size),
        size: 0.8
    });

    objects.push({
        x: monster.x,
        y: monster.y,
        distance: Math.hypot(monster.x - player.x, monster.y - player.y),
        draw: (sx, sy, size) => drawShadow(sx, sy, size),
        size: 0.8
    });

    objects.sort((a, b) => b.distance - a.distance);

    for (const object of objects) {
        projectObject(object.x, object.y, object.draw, object.size);
    }
}

/* ==========================================
   LIGHTING
========================================== */

function drawLighting() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    const radius = width * (
        flashlight ? currentLightRadius : currentLightRadius * 0.45
    );

    const darkness = ctx.createRadialGradient(
        width / 2, height / 2, 15,
        width / 2, height / 2, radius
    );

    darkness.addColorStop(
        0,
        flashlight ? "rgba(0,0,0,0.04)" : `rgba(0,0,0,${currentDarkness})`
    );

    darkness.addColorStop(0.5, `rgba(0,0,0,${currentDarkness * 0.45})`);
    darkness.addColorStop(1, `rgba(0,0,0,${currentDarkness})`);

    ctx.fillStyle = darkness;
    ctx.fillRect(0, 0, width, height);

    const vignette = ctx.createRadialGradient(
        width / 2, height / 2, height * 0.15,
        width / 2, height / 2, width * 0.7
    );

    vignette.addColorStop(0, "transparent");
    vignette.addColorStop(1, "rgba(0,0,0,0.35)");

    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
}

/* ==========================================
   PLAYER MOVEMENT
========================================== */

function movePlayer(dt) {
    if (keys.arrowleft) player.angle -= 1.8 * dt;
    if (keys.arrowright) player.angle += 1.8 * dt;

    let forward = 0;
    let sideways = 0;

    if (keys.w || keys.arrowup) forward++;
    if (keys.s || keys.arrowdown) forward--;
    if (keys.a) sideways--;
    if (keys.d) sideways++;

    if (!forward && !sideways) return;

    const dx =
        Math.cos(player.angle) * forward +
        Math.cos(player.angle + Math.PI / 2) * sideways;

    const dy =
        Math.sin(player.angle) * forward +
        Math.sin(player.angle + Math.PI / 2) * sideways;

    const length = Math.hypot(dx, dy);
    const speed = currentPlayerSpeed * dt;

    const nx = player.x + dx / length * speed;
    const ny = player.y + dy / length * speed;

    if (canOccupy(nx, player.y)) player.x = nx;
    if (canOccupy(player.x, ny)) player.y = ny;
}

/* ==========================================
   E — COLLECT FRAGMENT
========================================== */

function collectNearbyFragment() {
    if (state !== "playing" || exitOpening) return;

    let nearest = null;
    let nearestDistance = Infinity;

    for (const fragment of fragments) {
        if (fragment.found) continue;

        const distance = Math.hypot(
            player.x - fragment.x,
            player.y - fragment.y
        );

        if (distance < nearestDistance) {
            nearest = fragment;
            nearestDistance = distance;
        }
    }

    if (!nearest || nearestDistance > 0.85) {
        messageDisplay.textContent = "NO FRAGMENT IN RANGE";
        playTone(180, 0.08, "sine", 0.035);
        return;
    }

    nearest.found = true;
    fragmentCount++;

    fragmentDisplay.textContent =
        `FRAGMENTS: ${fragmentCount} / ${requiredFragments}`;

    if (fragmentCount >= requiredFragments) {
        messageDisplay.textContent = "ALL FRAGMENTS FOUND — FIND THE EXIT";
        playTone(880, 0.22, "triangle");
    } else {
        messageDisplay.textContent =
            `FRAGMENT COLLECTED — ${requiredFragments - fragmentCount} REMAIN`;
        playTone(660, 0.14, "triangle");
    }

    playInteractionSound();
}

/* ==========================================
   Q — OPEN EXIT
========================================== */

function openExit() {
    if (state !== "playing" || exitOpening) return;

    const distance = Math.hypot(
        player.x - exitPosition.x,
        player.y - exitPosition.y
    );

    if (distance > 1.15) {
        messageDisplay.textContent = "MOVE CLOSER TO THE EXIT";
        playTone(180, 0.08, "sine", 0.035);
        return;
    }

    if (fragmentCount < requiredFragments) {
        messageDisplay.textContent =
            `EXIT LOCKED — ${requiredFragments - fragmentCount} FRAGMENTS REMAIN`;
        playTone(160, 0.12, "sawtooth", 0.035);
        return;
    }

    exitOpening = true;
    exitOpenStarted = performance.now();
    exitOpenProgress = 0;

    messageDisplay.textContent = "EXIT OPENING...";
    playTone(110, 0.65, "sawtooth", 0.055);
}

function updateExitAnimation() {
    if (!exitOpening) return;

    exitOpenProgress = Math.min(
        1,
        (performance.now() - exitOpenStarted) / EXIT_OPEN_DURATION
    );

    if (exitOpenProgress >= 1) {
        exitOpening = false;
        exitOpenProgress = 1;
        endGame(true);
    }
}

function updateInteractionHints() {
    if (state !== "playing" || !player) return;

    if (exitOpening) return;

    const nearbyFragment = fragments.some(fragment =>
        !fragment.found &&
        Math.hypot(player.x - fragment.x, player.y - fragment.y) <= 0.85
    );

    const exitDistance = Math.hypot(
        player.x - exitPosition.x,
        player.y - exitPosition.y
    );

    if (nearbyFragment) {
        messageDisplay.textContent =
            selectedDevice === "android"
                ? "TAP COLLECT TO TAKE THE FRAGMENT"
                : "PRESS E TO COLLECT FRAGMENT";
        return;
    }

    if (exitDistance <= 1.15) {
        messageDisplay.textContent =
            fragmentCount >= requiredFragments
                ? (selectedDevice === "android"
                    ? "TAP EXIT TO OPEN THE DOOR"
                    : "PRESS Q TO OPEN THE EXIT")
                : `EXIT LOCKED — ${requiredFragments - fragmentCount} FRAGMENTS REMAIN`;
        return;
    }

    if (fragmentCount >= requiredFragments) {
        messageDisplay.textContent = "ALL FRAGMENTS FOUND — FIND THE EXIT";
    }
}

/* ==========================================
   MONSTER PATHFINDING
========================================== */

function findMonsterTarget() {
    const start = { x: Math.floor(monster.x), y: Math.floor(monster.y) };
    const goal = { x: Math.floor(player.x), y: Math.floor(player.y) };

    const startKey = `${start.x},${start.y}`;
    const goalKey = `${goal.x},${goal.y}`;

    if (startKey === goalKey) return null;

    const queue = [start];
    let queueIndex = 0;

    const parents = new Map();
    parents.set(startKey, null);

    const directions = [
        { x: 1, y: 0 },
        { x: -1, y: 0 },
        { x: 0, y: 1 },
        { x: 0, y: -1 }
    ];

    let found = false;

    while (queueIndex < queue.length) {
        const current = queue[queueIndex++];
        const currentKey = `${current.x},${current.y}`;

        if (currentKey === goalKey) {
            found = true;
            break;
        }

        for (const direction of directions) {
            const next = {
                x: current.x + direction.x,
                y: current.y + direction.y
            };

            const nextKey = `${next.x},${next.y}`;

            if (parents.has(nextKey)) continue;
            if (wallAt(next.x + 0.5, next.y + 0.5)) continue;

            parents.set(nextKey, current);
            queue.push(next);
        }
    }

    if (!found) return null;

    let current = goal;

    while (true) {
        const parent = parents.get(`${current.x},${current.y}`);

        if (!parent) return null;

        if (parent.x === start.x && parent.y === start.y) {
            return { x: current.x + 0.5, y: current.y + 0.5 };
        }

        current = parent;
    }
}

/* ==========================================
   UPGRADED JUMPSCARE
========================================== */

function triggerProximityScare() {
    if (!jumpscareOverlay || state !== "playing") return;

    jumpscareOverlay.classList.remove("scare-active");
    void jumpscareOverlay.offsetWidth;
    jumpscareOverlay.classList.add("scare-active");

    playTone(55, 0.55, "sawtooth", 0.09);
    setTimeout(() => playTone(95, 0.35, "square", 0.055), 100);

    if (scareTimer) clearTimeout(scareTimer);

    scareTimer = setTimeout(() => {
        jumpscareOverlay.classList.remove("scare-active");
    }, 1100);
}

/* ==========================================
   MONSTER MOVEMENT
========================================== */

function moveMonster(dt) {
    pathTimer -= dt;

    if (pathTimer <= 0 || !monsterTarget) {
        monsterTarget = findMonsterTarget();
        pathTimer = 0.35;
    }

    if (monsterTarget) {
        const dx = monsterTarget.x - monster.x;
        const dy = monsterTarget.y - monster.y;
        const distance = Math.hypot(dx, dy);

        if (distance > 0.04) {
            const movement = Math.min(currentMonsterSpeed * dt, distance);

            const nx = monster.x + dx / distance * movement;
            const ny = monster.y + dy / distance * movement;

            if (canOccupy(nx, monster.y, 0.12)) monster.x = nx;
            if (canOccupy(monster.x, ny, 0.12)) monster.y = ny;
        } else {
            monsterTarget = null;
        }
    }

    const distanceToPlayer = Math.hypot(
        player.x - monster.x,
        player.y - monster.y
    );

    scareCooldown = Math.max(0, scareCooldown - dt);

    if (distanceToPlayer < 3.2 && scareCooldown <= 0) {
        triggerProximityScare();
        scareCooldown = 9;
    }

    if (distanceToPlayer < 0.55) {
        endGame(false);
    }
}

/* ==========================================
   START / RESUME / PAUSE
========================================== */

function startNewGame() {
    if (selectedDevice === "android" && !isLandscape()) {
        checkAndroidOrientation();
        return;
    }

    currentMap = MAPS[selectedMap - 1];
    maze = currentMap.maze;

    requiredFragments = currentMap.fragments;
    currentMonsterSpeed = currentMap.monsterSpeed;
    currentPlayerSpeed = currentMap.playerSpeed;
    currentDarkness = currentMap.darkness;
    currentLightRadius = currentMap.lightRadius;

    try {
        chooseMapPositions(currentMap);
    } catch (error) {
        console.error("Map setup failed:", error);

        resultTitle.textContent = "MAP ERROR";
        resultText.textContent = error.message;

        overlay.classList.remove("hidden");
        overlay.style.display = "flex";
        return;
    }

    player = {
        x: PLAYER_START.x,
        y: PLAYER_START.y,
        angle: PLAYER_START.angle
    };

    fragmentCount = 0;
    flashlight = true;

    monsterTarget = null;
    pathTimer = 0;
    scareCooldown = 3;

    exitOpening = false;
    exitOpenProgress = 0;
    exitOpenStarted = 0;

    keys = {};

    fragmentDisplay.textContent = `FRAGMENTS: 0 / ${requiredFragments}`;
    messageDisplay.textContent = `FIND ${requiredFragments} ENERGY FRAGMENTS`;

    mapNameDisplay.textContent = `MAP ${selectedMap}: ${currentMap.name}`;

    state = "playing";

    overlay.classList.add("hidden");
    overlay.style.display = "none";

    mapScreen.style.display = "none";
    hud.style.display = "block";

    setTouchControlsVisible(selectedDevice === "android");

    startButton.classList.remove("hidden");
    startButton.style.display = "block";

    exitLevelButton.classList.add("hidden");
    exitLevelButton.style.display = "none";

    const mapMusic = {
        1: "normal",
        2: "nearby",
        3: "approaching",
        4: "away",
        5: "victory",
        6: "approaching",
        7: "nearby",
        8: "victory"
    };

    if (window.GeomityMusic) {
        window.GeomityMusic.play(mapMusic[selectedMap]);
    }

    playTone(440, 0.15);

    if (selectedDevice === "windows") {
        canvas.requestPointerLock?.();
    }
}

function resumeGame() {
    if (state !== "paused") return;

    if (selectedDevice === "android" && !isLandscape()) {
        checkAndroidOrientation();
        return;
    }

    state = "playing";

    if (window.GeomityMusic) window.GeomityMusic.resume();

    overlay.classList.add("hidden");
    overlay.style.display = "none";

    setTouchControlsVisible(selectedDevice === "android");

    if (selectedDevice === "windows") {
        canvas.requestPointerLock?.();
    }
}

function pauseGame() {
    if (state !== "playing") return;

    state = "paused";
    keys = {};

    setTouchControlsVisible(false);

    if (window.GeomityMusic) window.GeomityMusic.pause();

    resultTitle.textContent = "PAUSED";
    resultText.textContent = "THE MAZE IS WAITING FOR YOU.";

    startButton.textContent = "RESUME";
    startButton.classList.remove("hidden");
    startButton.style.display = "block";

    exitLevelButton.classList.remove("hidden");
    exitLevelButton.style.display = "block";

    overlay.classList.remove("hidden");
    overlay.style.display = "flex";

    if (document.pointerLockElement) {
        document.exitPointerLock();
    }
}

function exitCurrentLevel() {
    keys = {};
    monsterTarget = null;

    setTouchControlsVisible(false);

    if (window.GeomityMusic) window.GeomityMusic.play("menu");

    if (document.pointerLockElement) document.exitPointerLock();

    showMapSelection();
}

/* ==========================================
   MAP COMPLETION
========================================== */

function endGame(won) {
    if (state !== "playing") return;

    state = won ? "won" : "lost";
    keys = {};

    setTouchControlsVisible(false);

    if (won) {
        playTone(660, 0.25, "triangle");

        setTimeout(() => playTone(880, 0.35, "triangle"), 220);

        if (selectedMap === unlockedMap && unlockedMap < MAPS.length) {
            unlockedMap++;
            saveProgress();
        }

        resultTitle.textContent = "MAP COMPLETED";
        resultText.textContent = selectedMap === MAPS.length
            ? "YOU HAVE FACED THE SHAPE AND CONQUERED ITS DOMAIN."
            : "THE NEXT MAP HAS BEEN UNLOCKED.";
    } else {
        playTone(110, 0.5, "sawtooth");

        resultTitle.textContent = "CAUGHT";
        resultText.textContent =
            "THE SHADOW REACHED YOU. RETURN TO MAP SELECTION.";
    }

    startButton.textContent = "RETURN TO MAPS";
    startButton.classList.remove("hidden");
    startButton.style.display = "block";

    exitLevelButton.classList.add("hidden");
    exitLevelButton.style.display = "none";

    overlay.classList.remove("hidden");
    overlay.style.display = "flex";

    if (document.pointerLockElement) document.exitPointerLock();
}

/* ==========================================
   BUTTON EVENTS
========================================== */

startButton.addEventListener("click", () => {
    if (state === "paused") {
        resumeGame();
    } else if (state === "menu") {
        startNewGame();
    } else if (state === "won" || state === "lost") {
        showMapSelection();
    }
});

exitLevelButton.addEventListener("click", exitCurrentLevel);

/* ==========================================
   KEYBOARD CONTROLS
========================================== */

document.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if ([
        "w", "a", "s", "d",
        "arrowup", "arrowdown",
        "arrowleft", "arrowright",
        " "
    ].includes(key)) {
        event.preventDefault();
    }

    if (key === "escape" && state === "playing") {
        event.preventDefault();
        pauseGame();
        return;
    }

    if (state !== "playing") return;

    if (key === "f" && !event.repeat) {
        flashlight = !flashlight;
        playTone(flashlight ? 600 : 300, 0.1);
        return;
    }

    if (key === "e" && !event.repeat) {
        event.preventDefault();
        collectNearbyFragment();
        return;
    }

    if (key === "q" && !event.repeat) {
        event.preventDefault();
        openExit();
        return;
    }

    keys[key] = true;
});

document.addEventListener("keyup", event => {
    keys[event.key.toLowerCase()] = false;
});

window.addEventListener("blur", () => {
    keys = {};

    if (state === "playing" && selectedDevice === "windows") {
        pauseGame();
    }
});

/* ==========================================
   WINDOWS MOUSE LOOK
========================================== */

document.addEventListener("mousemove", event => {
    if (
        selectedDevice === "windows" &&
        state === "playing" &&
        document.pointerLockElement === canvas
    ) {
        player.angle += event.movementX * 0.0025 * lookSensitivity;
    }
});

document.addEventListener("pointerlockchange", () => {
    if (selectedDevice !== "windows") return;

    if (
        state === "playing" &&
        document.pointerLockElement !== canvas
    ) {
        pauseGame();
    }
});

canvas.addEventListener("click", () => {
    if (
        selectedDevice === "windows" &&
        state === "playing" &&
        document.pointerLockElement !== canvas
    ) {
        canvas.requestPointerLock?.();
    }
});

/* ==========================================
   ANDROID JOYSTICK
========================================== */

const joystickZone = document.getElementById("joystick-zone");
const joystickKnob = document.getElementById("joystick-knob");

let joystickPointer = null;
let joystickVector = { x: 0, y: 0 };

function resetJoystick() {
    joystickPointer = null;
    joystickVector = { x: 0, y: 0 };

    keys.w = false;
    keys.a = false;
    keys.s = false;
    keys.d = false;

    if (joystickKnob) {
        joystickKnob.style.transform = "translate(-50%, -50%)";
    }
}

if (joystickZone && joystickKnob) {
    const updateJoystick = event => {
        const rect = joystickZone.getBoundingClientRect();

        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        let dx = event.clientX - cx;
        let dy = event.clientY - cy;

        const max = rect.width * 0.34;
        const length = Math.hypot(dx, dy);

        if (length > max) {
            dx = dx / length * max;
            dy = dy / length * max;
        }

        joystickVector = { x: dx / max, y: dy / max };

        keys.w = joystickVector.y < -0.18;
        keys.s = joystickVector.y > 0.18;
        keys.a = joystickVector.x < -0.18;
        keys.d = joystickVector.x > 0.18;

        joystickKnob.style.transform =
            `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    };

    joystickZone.addEventListener("pointerdown", event => {
        if (selectedDevice !== "android" || state !== "playing") return;

        event.preventDefault();
        joystickPointer = event.pointerId;
        joystickZone.setPointerCapture?.(event.pointerId);
        updateJoystick(event);
    });

    joystickZone.addEventListener("pointermove", event => {
        if (event.pointerId !== joystickPointer) return;

        event.preventDefault();
        updateJoystick(event);
    });

    ["pointerup", "pointercancel", "lostpointercapture"].forEach(type => {
        joystickZone.addEventListener(type, resetJoystick);
    });
}

/* ==========================================
   ANDROID ACTION BUTTONS
========================================== */

function useTouchAction(action) {
    if (selectedDevice !== "android" || state !== "playing") return;

    if (action === "collect") collectNearbyFragment();
    if (action === "exit") openExit();
}

if (touchCollect) {
    touchCollect.addEventListener("click", () => useTouchAction("collect"));
}

if (touchExit) {
    touchExit.addEventListener("click", () => useTouchAction("exit"));
}

if (touchFlashlight) {
    touchFlashlight.addEventListener("click", () => {
        if (selectedDevice !== "android" || state !== "playing") return;

        flashlight = !flashlight;

        playTone(flashlight ? 600 : 300, 0.1);
        touchFlashlight.classList.toggle("active", flashlight);
    });
}

if (touchPause) {
    touchPause.addEventListener("click", () => {
        if (selectedDevice === "android" && state === "playing") {
            pauseGame();
        }
    });
}

/* ==========================================
   ANDROID DRAG-TO-LOOK
========================================== */

canvas.addEventListener("pointerdown", event => {
    if (
        selectedDevice !== "android" ||
        state !== "playing" ||
        event.pointerType !== "touch"
    ) return;

    touchLookPointer = event.pointerId;
    lastTouchLookX = event.clientX;

    try {
        canvas.setPointerCapture(event.pointerId);
    } catch (error) {
        // Continue without pointer capture.
    }
});

canvas.addEventListener("pointermove", event => {
    if (
        selectedDevice !== "android" ||
        state !== "playing" ||
        touchLookPointer !== event.pointerId
    ) return;

    const movementX = event.clientX - lastTouchLookX;

    player.angle += movementX * 0.006 * lookSensitivity;
    lastTouchLookX = event.clientX;
});

function stopTouchLook(event) {
    if (touchLookPointer !== event.pointerId) return;

    touchLookPointer = null;

    try {
        if (canvas.hasPointerCapture(event.pointerId)) {
            canvas.releasePointerCapture(event.pointerId);
        }
    } catch (error) {
        // Ignore unsupported pointer capture.
    }
}

canvas.addEventListener("pointerup", stopTouchLook);
canvas.addEventListener("pointercancel", stopTouchLook);

/* ==========================================
   DRAW AND MAIN LOOP
========================================== */

function draw() {
    if (!player || !monster || !exitPosition) {
        ctx.fillStyle = "#030305";
        ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
        return;
    }

    drawWorld();
}

function loop(timestamp) {
    const dt = Math.min((timestamp - lastTime) / 1000 || 0, 0.05);
    lastTime = timestamp;

    if (state === "playing") {
        movePlayer(dt);
        updateInteractionHints();
        updateExitAnimation();

        if (state === "playing") {
            moveMonster(dt);
        }
    }

    draw();
    requestAnimationFrame(loop);
}

/* ==========================================
   INITIALIZE
========================================== */

showDeviceSelection();

console.log("GEOMITY v1.1 initialized.");
console.log(`${MAPS.length} maps loaded.`);
console.log("E: Collect fragments.");
console.log("Q: Open exit.");
console.log("Exit animation: 1 second.");
console.log("Windows and Android controls enabled.");
console.log("Unlocked map:", unlockedMap);

requestAnimationFrame(loop);
