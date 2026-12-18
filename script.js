document.addEventListener('DOMContentLoaded', function () {

    /* ================= INTERACTIVE PARTICLE CONSTELLATION & CLICK ATTRACTORS ================= */
    initParticleField();

    /* ================= LIGHT / DARK THEME TOGGLE ================= */
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('portfolio-theme');

    function applyTheme(theme) {
        const isLight = theme === 'light';
        document.body.classList.toggle('light-theme', isLight);

        if (themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.className = isLight ? 'fas fa-moon' : 'fas fa-sun';
            }
            themeToggle.setAttribute(
                'aria-label',
                isLight ? 'Switch to dark theme' : 'Switch to light theme'
            );
            themeToggle.setAttribute(
                'title',
                isLight ? 'Switch to dark theme' : 'Switch to light theme'
            );
        }
    }

    if (savedTheme === 'light') {
        applyTheme('light');
    } else {
        applyTheme('dark');
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const nextTheme = document.body.classList.contains('light-theme') ? 'dark' : 'light';
            applyTheme(nextTheme);
            localStorage.setItem('portfolio-theme', nextTheme);
        });
    }

    /* ================= SECTION ANIMATION ================= */
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in-up');
                sectionObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.section').forEach(section => {
        sectionObserver.observe(section);
    });

    /* ================= SKILL CARDS 3D TILT & MOUSE / TOUCH SPOTLIGHT ================= */
    const skillCards = document.querySelectorAll('.skill-card');
    const touchCards = document.querySelectorAll('.skill-card, .achievement-card, .project-card, .education, .contact-item');

    function clearTouchedCards(exceptCard = null) {
        touchCards.forEach(c => {
            if (c !== exceptCard) {
                c.classList.remove('is-touched');
                if (c.classList.contains('skill-card')) {
                    c.style.transform = '';
                }
            }
        });
    }

    skillCards.forEach(card => {
        card.addEventListener('pointermove', e => {
            if (e.pointerType !== 'mouse') return;

            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            // Spotlight coordinates
            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);

            // 3D Tilt
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -12;
            const rotateY = ((x - centerX) / centerX) * 12;

            card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-8px)`;
        });

        card.addEventListener('pointerleave', e => {
            if (e.pointerType !== 'mouse') return;

            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
            card.style.setProperty('--mouse-x', '-500px');
            card.style.setProperty('--mouse-y', '-500px');
        });
    });

    /* ================= TOUCH / TAP HIGHLIGHT FOR ALL CARDS (ANDROID & MOBILE) ================= */
    let lastPointerType = 'mouse';
    document.addEventListener('pointerdown', e => {
        lastPointerType = e.pointerType || 'touch';
    });

    touchCards.forEach(card => {
        card.addEventListener('click', e => {
            if (isDesktop() && lastPointerType === 'mouse') return;

            const isAlreadyTouched = card.classList.contains('is-touched');
            clearTouchedCards(card);

            if (isAlreadyTouched && !e.target.closest('a')) {
                card.classList.remove('is-touched');
                if (card.classList.contains('skill-card')) {
                    card.style.transform = '';
                }
                return;
            }

            if (card.classList.contains('skill-card')) {
                const rect = card.getBoundingClientRect();
                const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
                const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
                card.style.setProperty('--mouse-x', `${x}px`);
                card.style.setProperty('--mouse-y', `${y}px`);
                const rotateX = (((y - rect.height / 2) / (rect.height / 2)) * -8).toFixed(2);
                const rotateY = (((x - rect.width / 2) / (rect.width / 2)) * 8).toFixed(2);
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
            }

            card.classList.add('is-touched');
        });
    });

    document.addEventListener('click', e => {
        if (!e.target.closest('.skill-card, .achievement-card, .project-card, .education, .contact-item')) {
            clearTouchedCards();
        }
    });


    // Optional: Paste a free Web3Forms key from https://web3forms.com/ to also enable instant sending from Live Server (localhost/127.0.0.1)
    const WEB3FORMS_ACCESS_KEY = '';

    const contactForm = document.getElementById('contact-form');
    const contactSubmit = document.getElementById('contact-submit');
    const formStatus = document.getElementById('form-status');

    function setFormStatus(type, htmlMessage) {
        if (!formStatus) return;
        formStatus.className = `form-status is-visible ${type === 'success' ? 'is-success' : 'is-error'}`;
        formStatus.innerHTML = htmlMessage;
    }

    if (contactForm) {
        contactForm.addEventListener('submit', async e => {
            e.preventDefault();

            const honey = document.getElementById('contact-honey');
            if (honey && honey.value.trim() !== '') return;

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const message = document.getElementById('message').value.trim();

            if (!name || !email || !message) {
                setFormStatus('error', 'Please fill in your name, email, and message.');
                return;
            }

            const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
            const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
            const mailtoUrl = `mailto:imsnehakumari2005@gmail.com?subject=${subject}&body=${body}`;

            // Direct AJAX endpoint requires http/https origin (e.g. GitHub Pages or Live Server)
            if (window.location.protocol === 'file:') {
                setFormStatus(
                    'error',
                    `Local file preview cannot send directly. Open via Live Server / GitHub Pages, or <a href="${mailtoUrl}">click here to send via email</a>.`
                );
                return;
            }

            if (contactSubmit) {
                contactSubmit.disabled = true;
                contactSubmit.textContent = 'Sending...';
            }
            if (formStatus) {
                formStatus.className = 'form-status';
                formStatus.textContent = '';
            }

            try {
                if (WEB3FORMS_ACCESS_KEY) {
                    const response = await fetch('https://api.web3forms.com/submit', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            Accept: 'application/json'
                        },
                        body: JSON.stringify({
                            access_key: WEB3FORMS_ACCESS_KEY,
                            name,
                            email,
                            message,
                            subject: `Portfolio Inquiry from ${name}`
                        })
                    });
                    const result = await response.json().catch(() => ({}));
                    if (response.ok && result.success) {
                        setFormStatus('success', 'Thank you! Your message has been sent directly to Sneha.');
                        contactForm.reset();
                        return;
                    }
                    throw new Error(result.message || 'Submission failed');
                }

                const response = await fetch('https://formsubmit.co/ajax/imsnehakumari2005@gmail.com', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json'
                    },
                    body: JSON.stringify({
                        name,
                        email,
                        message,
                        _replyto: email,
                        _subject: `Portfolio Inquiry from ${name}`,
                        _template: 'table'
                    })
                });

                const result = await response.json().catch(() => ({}));
                if (response.ok && result.success !== 'false' && result.success !== false) {
                    setFormStatus('success', 'Thank you! Your message has been sent directly to Sneha.');
                    contactForm.reset();
                } else {
                    throw new Error(result.message || 'Submission failed');
                }
            } catch (err) {
                const isLocalHost =
                    window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
                const detail = isLocalHost
                    ? 'FormSubmit blocks localhost/127.0.0.1 before live activation — publish to GitHub Pages (or add a free Web3Forms key to test locally).'
                    : (err && err.message ? err.message : 'Network error.');
                setFormStatus(
                    'error',
                    `${detail} You can also <a href="${mailtoUrl}">click here to send via email</a>.`
                );
            } finally {
                if (contactSubmit) {
                    contactSubmit.disabled = false;
                    contactSubmit.textContent = 'Send Message';
                }
            }
        });
    }
});
// Open Resume with visible folder animation
const RESUME_URL = 'https://docs.google.com/document/d/1yMQKSk45YNzZ8hWdpgQnJ5C6XvHnaGT_/edit?usp=sharing';
let resumeOpening = false;

function openResume() {
    if (resumeOpening) return;
    resumeOpening = true;

    const resumeBtn = document.querySelector('.Documents-btn');
    if (resumeBtn) {
        resumeBtn.classList.add('is-active');
    }

    setTimeout(() => {
        const win = window.open(RESUME_URL, '_blank');
        if (!win) {
            window.location.href = RESUME_URL;
        }
        if (resumeBtn) {
            setTimeout(() => resumeBtn.classList.remove('is-active'), 350);
        }
        resumeOpening = false;
    }, 280);
}

/* ================= PAGE SWITCH SYSTEM (DESKTOP & MOBILE) ================= */

const loader = document.getElementById("page-loader");
const navLinks = document.querySelectorAll(".nav-link");
const mobileLinks = document.querySelectorAll(".mobile-link");
const pages = document.querySelectorAll(".page");

function isDesktop() {
    return window.innerWidth >= 1024;
}

function switchPage(targetId) {
    const targetPage = document.getElementById(targetId);
    if (!targetPage) return;

    document.querySelectorAll('.is-touched').forEach(el => {
        el.classList.remove('is-touched');
        if (el.classList.contains('skill-card')) {
            el.style.transform = '';
        }
    });

    pages.forEach(p => p.classList.remove("active"));
    targetPage.classList.add("active");

    if (targetPage.classList.contains("section")) {
        targetPage.classList.add("animate-fade-in-up");
    }

    navLinks.forEach(l => {
        l.classList.toggle("active", l.getAttribute("href") === `#${targetId}`);
    });
    mobileLinks.forEach(l => {
        l.classList.toggle("active", l.getAttribute("href") === `#${targetId}`);
    });

    window.scrollTo(0, 0);
}

const logoHome = document.getElementById("logoHome");
if (logoHome) {
    logoHome.addEventListener("click", e => {
        e.preventDefault();
        if (!isDesktop()) {
            switchPage("home");
            closeMobileMenu();
            return;
        }
        loader.classList.add("active");
        setTimeout(() => {
            switchPage("home");
            loader.classList.remove("active");
        }, 300);
    });
}

// Initial state: show Home
switchPage("home");

navLinks.forEach(link => {
    link.addEventListener("click", e => {
        const targetId = link.getAttribute("href").replace("#", "");
        const targetPage = document.getElementById(targetId);
        if (!targetPage) return;

        e.preventDefault();

        if (!isDesktop()) {
            if (link.classList.contains("hero-cta-btn")) {
                link.classList.add("is-active");
                setTimeout(() => {
                    switchPage(targetId);
                    link.classList.remove("is-active");
                }, 260);
            } else {
                switchPage(targetId);
            }
            return;
        }

        /* ================= DESKTOP ================= */
        loader.classList.add("active");

        setTimeout(() => {
            switchPage(targetId);
            loader.classList.remove("active");
        }, 400);
    });
});


/* ================= TYPEWRITER ================= */
const roles = [
    "B.Tech CSE",
    "Web Developer",
    "Problem Solver"
];

let roleIndex = 0;
let charIndex = 0;
let deleting = false;
const typingEl = document.getElementById("typing-text");

function typeEffect() {
    const role = roles[roleIndex];

    typingEl.textContent = deleting
        ? role.slice(0, --charIndex)
        : role.slice(0, ++charIndex);

    if (!deleting && charIndex === role.length) {
        setTimeout(() => deleting = true, 1200);
    }

    if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
    }

    setTimeout(typeEffect, deleting ? 60 : 120);
}
typeEffect();

/* ================= MOBILE MENU ================= */

const hamburger = document.getElementById("hamburger");
const mobileMenu = document.getElementById("mobileMenu");
const closeMenu = document.getElementById("closeMenu");

function closeMobileMenu() {
    mobileMenu.classList.remove("active");
    document.body.classList.remove("menu-open");
}

hamburger.addEventListener("click", () => {
    mobileMenu.classList.add("active");
    document.body.classList.add("menu-open");
});

closeMenu.addEventListener("click", closeMobileMenu);

mobileLinks.forEach(link => {
    link.addEventListener("click", e => {
        e.preventDefault();
        const targetId = link.getAttribute("href").replace("#", "");
        switchPage(targetId);
        closeMobileMenu();
    });
});

document.addEventListener("keydown", e => {
    if (e.key === "Escape" && mobileMenu.classList.contains("active")) {
        closeMobileMenu();
    }
});

document.addEventListener("click", e => {
    if (
        mobileMenu.classList.contains("active") &&
        !mobileMenu.contains(e.target) &&
        !hamburger.contains(e.target)
    ) {
        closeMobileMenu();
    }
});

window.addEventListener("resize", () => {
    if (isDesktop() && mobileMenu.classList.contains("active")) {
        closeMobileMenu();
    }
});

/* ================= LIVE K-MEANS CLUSTERING CONSTELLATION (HOME RIGHT ZONE) ================= */
function initParticleField() {
    const canvas = document.getElementById("particle-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const darkPalette = [
        { dot: "rgba(147, 168, 255, 0.72)", halo: "rgba(147, 168, 255, 0.11)", line: "rgba(147, 168, 255, 0.18)" },
        { dot: "rgba(94, 234, 212, 0.72)", halo: "rgba(94, 234, 212, 0.11)", line: "rgba(94, 234, 212, 0.18)" },
        { dot: "rgba(253, 186, 116, 0.72)", halo: "rgba(253, 186, 116, 0.11)", line: "rgba(253, 186, 116, 0.18)" },
        { dot: "rgba(147, 197, 253, 0.72)", halo: "rgba(147, 197, 253, 0.11)", line: "rgba(147, 197, 253, 0.18)" }
    ];

    const lightPalette = [
        { dot: "rgba(96, 145, 250, 0.72)", halo: "rgba(96, 145, 250, 0.09)", line: "rgba(96, 145, 250, 0.16)" },
        { dot: "rgba(45, 190, 175, 0.72)", halo: "rgba(45, 190, 175, 0.09)", line: "rgba(45, 190, 175, 0.16)" },
        { dot: "rgba(245, 145, 92, 0.72)", halo: "rgba(245, 145, 92, 0.09)", line: "rgba(245, 145, 92, 0.16)" },
        { dot: "rgba(129, 140, 248, 0.72)", halo: "rgba(129, 140, 248, 0.09)", line: "rgba(129, 140, 248, 0.16)" }
    ];

    const points = [];
    const centroids = [];
    const K = 4;
    let lastCentroidShift = 0;
    let shiftIndex = 0;

    const pointer = {
        x: -9999,
        y: -9999,
        vx: 0,
        vy: 0,
        active: false,
        lastMove: 0
    };

    function getFieldBounds() {
        return {
            minX: 24,
            maxX: width - 20,
            minY: 88,
            maxY: height - 24,
            focusX: width < 1024 ? width * 0.5 : width * 0.36
        };
    }

    function getLeftAttenuation(x, y, bounds) {
        if (width < 1024) {
            return y > height * 0.55 ? 0.38 : 0.95;
        }
        if (x >= bounds.focusX) return 1;
        const t = Math.max(0, Math.min(1, (x - bounds.minX) / Math.max(1, bounds.focusX - bounds.minX)));
        return 0.22 + 0.78 * (t * t);
    }

    function createDataPoint(px, py, bounds, blobX, blobY, blobSpread) {
        let x = px;
        let y = py;

        if (x === undefined || y === undefined) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Math.pow(Math.random(), 0.7) * blobSpread;
            x = Math.min(bounds.maxX, Math.max(bounds.minX, blobX + Math.cos(angle) * dist));
            y = Math.min(bounds.maxY, Math.max(bounds.minY, blobY + Math.sin(angle) * dist));
        }

        return {
            x,
            y,
            homeX: x,
            homeY: y,
            circleAngle: Math.random() * Math.PI * 2,
            circleDist: 14 + Math.pow(Math.random(), 0.78) * 76,
            vx: 0,
            vy: 0,
            r: 0.85 + Math.random() * 1.25,
            cluster: 0
        };
    }

    function initKMeans() {
        const bounds = getFieldBounds();
        points.length = 0;
        centroids.length = 0;

        // Compact, dense multi-layered clouds across the right side (+ soft ones near name/left)
        const blobs = width < 1024
            ? [
                { x: width * 0.24, y: height * 0.24, s: 32, n: 14 },
                { x: width * 0.46, y: height * 0.22, s: 36, n: 18 },
                { x: width * 0.76, y: height * 0.22, s: 40, n: 22 },
                { x: width * 0.84, y: height * 0.38, s: 38, n: 20 },
                { x: width * 0.28, y: height * 0.52, s: 32, n: 14 },
                { x: width * 0.70, y: height * 0.52, s: 40, n: 22 }
            ]
            : [
                { x: width * 0.30, y: height * 0.40, s: 30, n: 12 },
                { x: width * 0.46, y: height * 0.26, s: 42, n: 22 },
                { x: width * 0.56, y: height * 0.22, s: 46, n: 24 },
                { x: width * 0.70, y: height * 0.24, s: 48, n: 26 },
                { x: width * 0.86, y: height * 0.24, s: 48, n: 26 },
                { x: width * 0.48, y: height * 0.50, s: 42, n: 20 },
                { x: width * 0.62, y: height * 0.48, s: 46, n: 22 },
                { x: width * 0.85, y: height * 0.48, s: 48, n: 24 },
                { x: width * 0.50, y: height * 0.74, s: 44, n: 22 },
                { x: width * 0.64, y: height * 0.78, s: 46, n: 24 },
                { x: width * 0.78, y: height * 0.76, s: 48, n: 24 },
                { x: width * 0.88, y: height * 0.74, s: 46, n: 22 }
            ];

        for (let b = 0; b < blobs.length; b++) {
            const blob = blobs[b];
            for (let i = 0; i < blob.n; i++) {
                points.push(createDataPoint(undefined, undefined, bounds, blob.x, blob.y, blob.s));
            }
        }

        // Subtle mid-field points so clusters stay rich without stretching across the whole screen
        const extraPoints = width < 1024 ? 12 : 28;
        for (let i = 0; i < extraPoints; i++) {
            const px = (width < 1024 ? width * 0.2 : width * 0.42) + Math.random() * (width * (width < 1024 ? 0.68 : 0.48));
            const py = bounds.minY + 25 + Math.random() * Math.max(80, bounds.maxY - bounds.minY - 50);
            points.push(createDataPoint(px, py, bounds, px, py, 16));
        }

        const seeds = width < 1024
            ? [
                { x: width * 0.34, y: height * 0.24 },
                { x: width * 0.78, y: height * 0.26 },
                { x: width * 0.32, y: height * 0.54 },
                { x: width * 0.72, y: height * 0.54 }
            ]
            : [
                { x: width * 0.46, y: height * 0.36 },
                { x: width * 0.64, y: height * 0.26 },
                { x: width * 0.84, y: height * 0.40 },
                { x: width * 0.74, y: height * 0.78 }
            ];

        for (let c = 0; c < K; c++) {
            centroids.push({
                x: seeds[c].x,
                y: seeds[c].y,
                targetX: seeds[c].x,
                targetY: seeds[c].y,
                colorIndex: c,
                count: 0
            });
        }
    }

    const skillsNodes = [];

    function initSkillsConstellation() {
        skillsNodes.length = 0;
        const clusterCount = width < 768 ? 5 : 9;
        const perCluster = width < 768 ? 5 : 6;

        // Grouped mini-clusters so clear triangle / mesh clusters appear across the Skills background
        for (let c = 0; c < clusterCount; c++) {
            const cx = 50 + Math.random() * Math.max(80, width - 100);
            const cy = 95 + Math.random() * Math.max(120, height - 130);
            for (let j = 0; j < perCluster; j++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = 0.12 + Math.random() * 0.22;
                const offsetA = Math.random() * Math.PI * 2;
                const offsetD = 18 + Math.random() * 85;
                skillsNodes.push({
                    x: Math.min(width - 15, Math.max(15, cx + Math.cos(offsetA) * offsetD)),
                    y: Math.min(height - 20, Math.max(85, cy + Math.sin(offsetA) * offsetD)),
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    baseVx: Math.cos(angle) * speed,
                    baseVy: Math.sin(angle) * speed,
                    r: 1.2 + Math.random() * 1.4,
                    colorIndex: (c + j) % 2
                });
            }
        }

        // Additional drifting nodes bridging between clusters
        const extra = width < 768 ? 14 : 26;
        for (let i = 0; i < extra; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.14 + Math.random() * 0.24;
            skillsNodes.push({
                x: Math.random() * width,
                y: 80 + Math.random() * Math.max(120, height - 100),
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                baseVx: Math.cos(angle) * speed,
                baseVy: Math.sin(angle) * speed,
                r: 1.1 + Math.random() * 1.3,
                colorIndex: i % 2
            });
        }
    }

    function resizeCanvas() {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        initKMeans();
        initSkillsConstellation();
    }

    function isHomeActive() {
        const homeEl = document.getElementById("home");
        return Boolean(homeEl && homeEl.classList.contains("active"));
    }

    function isSkillsActive() {
        const skillsEl = document.getElementById("skills");
        return Boolean(skillsEl && skillsEl.classList.contains("active"));
    }

    const customCursor = document.getElementById("custom-cursor");

    window.addEventListener("pointermove", e => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        if (pointer.active) {
            pointer.vx = Math.max(-12, Math.min(12, e.clientX - pointer.x));
            pointer.vy = Math.max(-12, Math.min(12, e.clientY - pointer.y));
        }
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
        pointer.lastMove = performance.now();

        if (customCursor) {
            customCursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
            customCursor.classList.add("is-visible");
        }
    });

    document.addEventListener("mouseleave", () => {
        pointer.active = false;
        pointer.vx = 0;
        pointer.vy = 0;
        if (customCursor) {
            customCursor.classList.remove("is-visible");
        }
    });

    // Click anywhere on Home background to add a static cluster burst of points
    document.addEventListener("click", e => {
        if (!isHomeActive()) return;
        if (
            e.target.closest(
                "a, button, input, textarea, label, .navbar, .mobile-menu, .social-sidebar, .skill-card, .project-card, .achievement-card, .education, .contact-item"
            )
        ) {
            return;
        }

        const bounds = getFieldBounds();
        const maxPoints = width < 768 ? 175 : 390;
        const addCount = 20;

        for (let i = 0; i < addCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spread = 8 + Math.random() * 38;
            const px = Math.min(bounds.maxX, Math.max(bounds.minX, e.clientX + Math.cos(angle) * spread));
            const py = Math.min(bounds.maxY, Math.max(bounds.minY, e.clientY + Math.sin(angle) * spread));
            if (points.length >= maxPoints) {
                points.shift();
            }
            points.push(createDataPoint(px, py, bounds, e.clientX, e.clientY, 38));
        }

        // Gently shift nearest centroid slightly to absorb & stretch toward the new mini-cloud
        let nearestIdx = 0;
        let nearestDist = Infinity;
        for (let c = 0; c < K; c++) {
            const d = Math.hypot(e.clientX - centroids[c].x, e.clientY - centroids[c].y);
            if (d < nearestDist) {
                nearestDist = d;
                nearestIdx = c;
            }
        }
        const cent = centroids[nearestIdx];
        if (cent) {
            cent.targetX = (cent.x + e.clientX) * 0.5;
            cent.targetY = (cent.y + e.clientY) * 0.5;
        }
    });

    function shiftOneCentroid(bounds) {
        const c = centroids[shiftIndex % K];
        shiftIndex++;
        if (!c) return;

        // Relocate centroid across the right side (or occasional subtle left bridge) so K-Means forms new bundled wings
        const useRight = width < 1024 || Math.random() < 0.85;
        const minX = useRight ? bounds.focusX + 20 : bounds.minX + 55;
        const maxX = bounds.maxX - 45;
        c.targetX = minX + Math.random() * Math.max(40, maxX - minX);
        c.targetY = bounds.minY + 45 + Math.random() * Math.max(60, bounds.maxY - bounds.minY - 90);
    }

    function updateAndAssignKMeans(bounds, now) {
        if (now - pointer.lastMove > 70) {
            pointer.vx *= 0.84;
            pointer.vy *= 0.84;
        }

        if (!prefersReducedMotion && now - lastCentroidShift > 3200) {
            shiftOneCentroid(bounds);
            lastCentroidShift = now;
        }

        // Periodically let one centroid form a full 360-degree circular starburst (like reference photo)
        const cyclePos = (now % 6500) / 6500;
        const activeCircleIdx = Math.floor(now / 6500) % K;
        const circleStrength =
            prefersReducedMotion || cyclePos < 0.25 || cyclePos > 0.80
                ? 0
                : Math.sin(((cyclePos - 0.25) / 0.55) * Math.PI);

        const sumX = new Array(K).fill(0);
        const sumY = new Array(K).fill(0);
        const counts = new Array(K).fill(0);

        for (let i = 0; i < points.length; i++) {
            const p = points[i];
            const myCent = centroids[p.cluster] || centroids[0];

            // Blend between mini-cloud resting spot and 360-degree starburst circle around its centroid
            let anchorX = p.homeX;
            let anchorY = p.homeY;
            if (p.cluster === activeCircleIdx && circleStrength > 0.01 && myCent) {
                const cx = Math.min(bounds.maxX, Math.max(bounds.minX, myCent.x + Math.cos(p.circleAngle) * p.circleDist));
                const cy = Math.min(bounds.maxY, Math.max(bounds.minY, myCent.y + Math.sin(p.circleAngle) * p.circleDist));
                anchorX = p.homeX * (1 - circleStrength) + cx * circleStrength;
                anchorY = p.homeY * (1 - circleStrength) + cy * circleStrength;
            }

            // Move smoothly according to cursor direction + gentle parting
            if (!prefersReducedMotion && pointer.active) {
                const dx = p.x - pointer.x;
                const dy = p.y - pointer.y;
                const dist = Math.hypot(dx, dy);
                const repelRadius = 125;
                if (dist < repelRadius && dist > 0.5) {
                    const falloff = 1 - dist / repelRadius;
                    const push = falloff * 0.34;
                    p.vx += pointer.vx * falloff * 0.08 + (dx / dist) * push;
                    p.vy += pointer.vy * falloff * 0.08 + (dy / dist) * push;
                }
            }

            if (!prefersReducedMotion) {
                p.vx += (anchorX - p.x) * 0.038;
                p.vy += (anchorY - p.y) * 0.038;
                p.vx *= 0.83;
                p.vy *= 0.83;
                p.x += p.vx;
                p.y += p.vy;
            }

            // Assign point to nearest centroid (real K-Means Voronoi assignment)
            let bestIdx = 0;
            let bestDistSq = Infinity;
            for (let c = 0; c < K; c++) {
                const dx = p.x - centroids[c].x;
                const dy = p.y - centroids[c].y;
                const dSq = dx * dx + dy * dy;
                if (dSq < bestDistSq) {
                    bestDistSq = dSq;
                    bestIdx = c;
                }
            }
            p.cluster = bestIdx;
            sumX[bestIdx] += p.x;
            sumY[bestIdx] += p.y;
            counts[bestIdx]++;
        }

        // Smoothly glide centroids toward target/mean + follow cursor gently if cursor is right over them
        for (let c = 0; c < K; c++) {
            centroids[c].count = counts[c];
            if (!prefersReducedMotion) {
                if (pointer.active) {
                    const cd = Math.hypot(centroids[c].x - pointer.x, centroids[c].y - pointer.y);
                    if (cd < 160) {
                        const cf = 1 - cd / 160;
                        centroids[c].x += pointer.vx * cf * 0.06;
                        centroids[c].y += pointer.vy * cf * 0.06;
                    }
                }
                const meanX = counts[c] > 0 ? sumX[c] / counts[c] : centroids[c].targetX;
                const meanY = counts[c] > 0 ? sumY[c] / counts[c] : centroids[c].targetY;
                const goalX = c === activeCircleIdx && circleStrength > 0.2 ? meanX : centroids[c].targetX * 0.45 + meanX * 0.55;
                const goalY = c === activeCircleIdx && circleStrength > 0.2 ? meanY : centroids[c].targetY * 0.45 + meanY * 0.55;
                centroids[c].x += (goalX - centroids[c].x) * 0.032;
                centroids[c].y += (goalY - centroids[c].y) * 0.032;
            }
        }
    }

    function drawCrosshair(cx, cy, c, alpha) {
        ctx.save();
        ctx.globalAlpha = alpha;

        ctx.beginPath();
        ctx.arc(cx, cy, 19, 0, Math.PI * 2);
        ctx.fillStyle = c.halo;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
        ctx.strokeStyle = c.dot;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx - 14, cy);
        ctx.lineTo(cx - 3.5, cy);
        ctx.moveTo(cx + 3.5, cy);
        ctx.lineTo(cx + 14, cy);
        ctx.moveTo(cx, cy - 14);
        ctx.lineTo(cx, cy - 3.5);
        ctx.moveTo(cx, cy + 3.5);
        ctx.lineTo(cx, cy + 14);
        ctx.strokeStyle = c.dot;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        ctx.restore();
    }

    function drawSkillsConstellation(palette) {
        const maxLinkDist = width < 768 ? 130 : 175;

        for (let i = 0; i < skillsNodes.length; i++) {
            const n = skillsNodes[i];

            if (!prefersReducedMotion) {
                if (pointer.active) {
                    const dx = n.x - pointer.x;
                    const dy = n.y - pointer.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < 130 && dist > 0.5) {
                        const falloff = 1 - dist / 130;
                        n.vx += pointer.vx * falloff * 0.04 + (dx / dist) * falloff * 0.16;
                        n.vy += pointer.vy * falloff * 0.04 + (dy / dist) * falloff * 0.16;
                    }
                }

                n.vx += (n.baseVx - n.vx) * 0.025;
                n.vy += (n.baseVy - n.vy) * 0.025;
                n.x += n.vx;
                n.y += n.vy;

                if (n.x < 10) { n.x = 10; n.vx = Math.abs(n.vx); n.baseVx = Math.abs(n.baseVx); }
                if (n.x > width - 10) { n.x = width - 10; n.vx = -Math.abs(n.vx); n.baseVx = -Math.abs(n.baseVx); }
                if (n.y < 80) { n.y = 80; n.vy = Math.abs(n.vy); n.baseVy = Math.abs(n.baseVy); }
                if (n.y > height - 15) { n.y = height - 15; n.vy = -Math.abs(n.vy); n.baseVy = -Math.abs(n.baseVy); }
            }
        }

        // Delicate triangle / mesh constellation links between nearby nodes
        for (let i = 0; i < skillsNodes.length; i++) {
            const n1 = skillsNodes[i];
            const c1 = palette[n1.colorIndex];

            for (let j = i + 1; j < skillsNodes.length; j++) {
                const n2 = skillsNodes[j];
                const dx = n1.x - n2.x;
                if (dx > maxLinkDist || dx < -maxLinkDist) continue;
                const dy = n1.y - n2.y;
                if (dy > maxLinkDist || dy < -maxLinkDist) continue;

                const dist = Math.hypot(dx, dy);
                if (dist < maxLinkDist) {
                    ctx.save();
                    ctx.globalAlpha = (1 - dist / maxLinkDist) * 0.72;
                    ctx.beginPath();
                    ctx.moveTo(n1.x, n1.y);
                    ctx.lineTo(n2.x, n2.y);
                    ctx.strokeStyle = c1.line;
                    ctx.lineWidth = 0.75;
                    ctx.stroke();
                    ctx.restore();
                }
            }

            // Connect gently to cursor when hovering near dots
            if (pointer.active) {
                const pd = Math.hypot(n1.x - pointer.x, n1.y - pointer.y);
                if (pd < 135) {
                    ctx.save();
                    ctx.globalAlpha = (1 - pd / 135) * 0.65;
                    ctx.beginPath();
                    ctx.moveTo(n1.x, n1.y);
                    ctx.lineTo(pointer.x, pointer.y);
                    ctx.strokeStyle = c1.line;
                    ctx.lineWidth = 0.7;
                    ctx.stroke();
                    ctx.restore();
                }
            }
        }

        // Draw crisp constellation dot vertices
        for (let i = 0; i < skillsNodes.length; i++) {
            const n = skillsNodes[i];
            const c = palette[n.colorIndex];
            ctx.save();
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
            ctx.fillStyle = c.dot;
            ctx.fill();
            ctx.restore();
        }
    }

    function animate(now) {
        ctx.clearRect(0, 0, width, height);

        const isLight = document.body.classList.contains("light-theme");
        const palette = isLight ? lightPalette : darkPalette;

        if (isSkillsActive()) {
            drawSkillsConstellation(palette);
            requestAnimationFrame(animate);
            return;
        }

        if (!isHomeActive()) {
            requestAnimationFrame(animate);
            return;
        }

        const bounds = getFieldBounds();

        updateAndAssignKMeans(bounds, now);

        // Draw delicate connecting lines from each point to its assigned centroid
        for (let i = 0; i < points.length; i++) {
            const p = points[i];
            const cent = centroids[p.cluster];
            const c = palette[cent.colorIndex];
            const atten = getLeftAttenuation(p.x, p.y, bounds);

            ctx.save();
            ctx.globalAlpha = atten * 0.85;
            ctx.beginPath();
            ctx.moveTo(cent.x, cent.y);
            ctx.lineTo(p.x, p.y);
            ctx.strokeStyle = c.line;
            ctx.lineWidth = atten < 0.7 ? 0.45 : 0.65;
            ctx.stroke();
            ctx.restore();
        }

        // Draw fine small data points
        for (let i = 0; i < points.length; i++) {
            const p = points[i];
            const c = palette[centroids[p.cluster].colorIndex];
            const atten = getLeftAttenuation(p.x, p.y, bounds);
            const sizeScale = atten < 0.7 ? 0.62 : 1;

            ctx.save();
            ctx.globalAlpha = atten;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * sizeScale, 0, Math.PI * 2);
            ctx.fillStyle = c.dot;
            ctx.fill();
            ctx.restore();
        }

        // Draw K-Means crosshair centroids
        for (let cIdx = 0; cIdx < K; cIdx++) {
            const cent = centroids[cIdx];
            const centAlpha = getLeftAttenuation(cent.x, cent.y, bounds);
            drawCrosshair(cent.x, cent.y, palette[cent.colorIndex], Math.max(0.22, centAlpha * 0.85));
        }

        requestAnimationFrame(animate);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    requestAnimationFrame(animate);
}




