
const sections = [...document.querySelectorAll(".page")];
const dots = [...document.querySelectorAll(".dot")];
const progress = document.getElementById("progress");
const glassBreak = document.getElementById("glassBreak");

let currentSection = 0;
let autoScrollTimer;
let isTransitioning = false;

const AUTO_SCROLL_TIME = 5000;

// GLASS BREAK EFFECT

function createGlassBreak() {
    glassBreak.innerHTML = "";
    glassBreak.classList.add("active");

    const rows = 4;
    const columns = 5;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < columns; c++) {

            const shard = document.createElement("div");
            shard.className = "shard";

            const x1 = (c / columns) * 100;
            const y1 = (r / rows) * 100;

            const x2 = ((c + 1) / columns) * 100;
            const y2 = ((r + 1) / rows) * 100;

            shard.style.setProperty("--x1", `${x1}%`);
            shard.style.setProperty("--y1", `${y1}%`);
            shard.style.setProperty("--x2", `${x2}%`);
            shard.style.setProperty("--y2", `${y2}%`);

            shard.style.setProperty(
                "--tx",
                `${(Math.random() - 0.5) * 250}px`
            );

            shard.style.setProperty(
                "--ty",
                `${(Math.random() - 0.5) * 250}px`
            );

            shard.style.setProperty(
                "--rotation",
                `${(Math.random() - 0.5) * 90}deg`
            );

            shard.style.animationDelay =
                `${Math.random() * 0.15}s`;

            glassBreak.appendChild(shard);
        }
    }

    setTimeout(() => {
        glassBreak.classList.remove("active");
        glassBreak.innerHTML = "";
    }, 1000);
}

// UPDATE ACTIVE SECTION

function updateSection(index) {
    currentSection = index;

    dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === index);
    });

    sections.forEach((section, i) => {
        section.classList.toggle("visible", i === index);
    });

    progress.style.width =
        `${((index + 1) / sections.length) * 100}%`;
}

// NAVIGATE TO SECTION

function goToSection(index, useEffect = true) {
    if (index < 0 || index >= sections.length) return;
    if (isTransitioning) return;

    isTransitioning = true;

    if (useEffect) {
        createGlassBreak();
    }

    sections[index].scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    updateSection(index);

    setTimeout(() => {
        isTransitioning = false;
    }, 1100);
}

// AUTO SCROLL

function startAutoScroll() {
    clearInterval(autoScrollTimer);

    autoScrollTimer = setInterval(() => {

        if (document.hidden) return;

        const nextSection =
            (currentSection + 1) % sections.length;

        goToSection(nextSection);

    }, AUTO_SCROLL_TIME);
}

// MANUAL NAVIGATION

dots.forEach((dot, index) => {
    dot.addEventListener("click", (event) => {
        event.preventDefault();
        goToSection(index);
        startAutoScroll();
    });
});

document.querySelectorAll("nav a, .logo, .hero-buttons a").forEach(link => {
    link.addEventListener("click", (event) => {
        const target = document.querySelector(
            link.getAttribute("href")
        );

        if (!target) return;

        event.preventDefault();

        const index = sections.indexOf(target);

        if (index !== -1) {
            goToSection(index);
            startAutoScroll();
        }
    });
});

// DETECT MANUAL SCROLL

let scrollTimeout;

window.addEventListener("scroll", () => {

    clearTimeout(scrollTimeout);

    scrollTimeout = setTimeout(() => {

        let closestIndex = 0;
        let smallestDistance = Infinity;

        sections.forEach((section, index) => {

            const distance = Math.abs(
                section.getBoundingClientRect().top
            );

            if (distance < smallestDistance) {
                smallestDistance = distance;
                closestIndex = index;
            }
        });

        if (closestIndex !== currentSection) {
            updateSection(closestIndex);
            startAutoScroll();
        }

    }, 100);

}, { passive: true });

// INITIALIZE

window.addEventListener("load", () => {

    const initialIndex = sections.findIndex(section =>
        section.getBoundingClientRect().top >= -5
    );

    updateSection(initialIndex >= 0 ? initialIndex : 0);

    startAutoScroll();
});

// PAUSE WHILE TAB IS HIDDEN

document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
        startAutoScroll();
    }
});
