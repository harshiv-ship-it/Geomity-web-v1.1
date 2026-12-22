"use strict";

/* ==========================================
   GEOMITY v1.1 — MAIN MENU
   CROW DEVELOPERS
========================================== */

const GEOMITY_VERSION = "1.1";
const SETTINGS_KEY = "geomity_settings_v1";
const screens = document.querySelectorAll(".screen");

/* ==========================================
   SETTINGS STORAGE
========================================== */

const brightness = document.getElementById("brightness");
const sensitivity = document.getElementById("sensitivity");
const sensitivityValue = document.getElementById("sensitivity-value");
const effects = document.getElementById("effects");
const gameContainer = document.getElementById("game-container");

const defaultSettings = {
    brightness: 100,
    sensitivity: 100,
    effects: true
};

let settings = { ...defaultSettings };

function loadSettings() {
    try {
        const saved = localStorage.getItem(SETTINGS_KEY);
        if (!saved) return;

        const parsed = JSON.parse(saved);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return;

        const savedBrightness = Number(parsed.brightness);
        const savedSensitivity = Number(parsed.sensitivity);

        if (Number.isFinite(savedBrightness)) {
            settings.brightness = Math.min(120, Math.max(50, savedBrightness));
        }
        if (Number.isFinite(savedSensitivity)) {
            settings.sensitivity = Math.min(150, Math.max(50, savedSensitivity));
        }
        if (typeof parsed.effects === "boolean") {
            settings.effects = parsed.effects;
        }
    } catch (error) {
        console.warn("GEOMITY settings could not be loaded:", error);
    }
}

function saveSettings() {
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
        console.warn("GEOMITY settings could not be saved:", error);
    }
}

function applyBrightness() {
    if (gameContainer) {
        gameContainer.style.filter = `brightness(${settings.brightness / 100})`;
    }
}

function applyAtmosphericEffects() {
    document.querySelectorAll(".fog").forEach(fog => {
        fog.style.display = settings.effects ? "" : "none";
    });
    if (particles) {
        particles.style.display = settings.effects ? "" : "none";
    }
}

function applySettings() {
    if (brightness) brightness.value = String(settings.brightness);
    if (sensitivity) sensitivity.value = String(settings.sensitivity);
    if (sensitivityValue) sensitivityValue.value = `${settings.sensitivity}%`;
    if (effects) effects.checked = settings.effects;
    applyBrightness();
    applyAtmosphericEffects();
}

loadSettings();

/* ==========================================
   MENU MUSIC
========================================== */

const menuMusic = new Audio("../assets/sounds/The_Shape_Is_Watching.mp3");
menuMusic.loop = true;
menuMusic.volume = 0.45;
let menuMusicStarted = false;

function startMenuMusic() {
    if (menuMusicStarted) return;
    menuMusicStarted = true;
    menuMusic.play().catch(error => {
        console.warn("GEOMITY menu music:", error);
        menuMusicStarted = false;
    });
}

document.addEventListener("pointerdown", startMenuMusic);
document.addEventListener("keydown", startMenuMusic);

/* ==========================================
   SCREEN NAVIGATION
========================================== */

function showScreen(screenId) {
    screens.forEach(screen => screen.classList.remove("active"));
    const target = document.getElementById(screenId);
    if (target) {
        target.classList.add("active");
    } else {
        console.warn(`GEOMITY: Screen "${screenId}" was not found.`);
    }
}

document.getElementById("play-button")?.addEventListener("click", () => {
    window.location.href = "game/game.html";
});

document.getElementById("credits-button")?.addEventListener("click", () => {
    showScreen("credits-screen");
});

document.getElementById("settings-button")?.addEventListener("click", () => {
    showScreen("settings-screen");
});

document.querySelectorAll(".back-button").forEach(button => {
    button.addEventListener("click", () => {
        showScreen(button.dataset.screen || "main-menu");
    });
});

/* ==========================================
   ATMOSPHERIC PARTICLES
========================================== */

const particles = document.getElementById("particles");

function createEmbers() {
    if (!particles) return;
    particles.replaceChildren();
    for (let i = 0; i < 25; i++) {
        const ember = document.createElement("div");
        ember.className = "ember";
        ember.style.left = `${Math.random() * 100}%`;
        ember.style.top = `${Math.random() * 100 + 100}%`;
        ember.style.animationDuration = `${12 + Math.random() * 20}s`;
        ember.style.animationDelay = `${-Math.random() * 25}s`;
        particles.appendChild(ember);
    }
}

createEmbers();
applySettings();

/* ==========================================
   SETTING INPUTS
========================================== */

brightness?.addEventListener("input", () => {
    const value = Number(brightness.value);
    if (!Number.isFinite(value)) return;
    settings.brightness = Math.min(120, Math.max(50, value));
    applyBrightness();
    saveSettings();
});

sensitivity?.addEventListener("input", () => {
    const value = Number(sensitivity.value);
    if (!Number.isFinite(value)) return;
    settings.sensitivity = Math.min(150, Math.max(50, value));
    if (sensitivityValue) sensitivityValue.value = `${settings.sensitivity}%`;
    saveSettings();
});

effects?.addEventListener("change", () => {
    settings.effects = effects.checked;
    applyAtmosphericEffects();
    saveSettings();
});

/* ==========================================
   EXIT
========================================== */

document.getElementById("exit-button")?.addEventListener("click", async () => {
    if (window.pywebview?.api?.exit_app) {
        try {
            await window.pywebview.api.exit_app();
        } catch (error) {
            console.error("GEOMITY exit error:", error);
        }
    } else {
        alert("To exit GEOMITY, close this window.");
    }
});

console.log(`GEOMITY v${GEOMITY_VERSION} initialized.`);
console.log("GEOMITY settings system initialized.");
