// Global Snackbar Utility with Undo Feature and Safe Message Sanitation
window.showSnackbar = function (message, undoCallback = null) {
    if (!message) return;

    // Sanitize message: handle Event objects, Error instances, and object payloads cleanly
    if (typeof message === 'object') {
        if (message && typeof message.message === 'string' && message.message.trim()) {
            message = message.message;
        } else if (message instanceof Event || (message && (message.target || message.type || message.preventDefault))) {
            if (message.detail && typeof message.detail === 'string' && message.detail.trim()) {
                message = message.detail;
            } else {
                return; // Suppress raw DOM Event objects passed to snackbar
            }
        } else {
            try {
                message = JSON.stringify(message);
            } catch (e) {
                message = String(message);
            }
        }
    } else {
        message = String(message);
    }

    if (!message || message.includes('[object ') || message === 'undefined' || message === 'null') {
        return; // Filter out [object Event], [object Object], null, undefined
    }

    let snackbar = document.getElementById('custom-snackbar');
    if (!snackbar) {
        snackbar = document.createElement('div');
        snackbar.id = 'custom-snackbar';
        snackbar.className = 'd-flex align-items-center text-white shadow-lg';
        snackbar.style.cssText = 'position: fixed; bottom: 24px; right: 24px; z-index: 10050; min-width: 320px; max-width: min(440px, calc(100vw - 32px)); padding: 13px 18px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.14); border-left: 4px solid #0078d4; background: rgba(30, 30, 30, 0.94); backdrop-filter: blur(20px) saturate(180%); -webkit-backdrop-filter: blur(20px) saturate(180%); box-shadow: 0 10px 32px rgba(0, 0, 0, 0.45), 0 2px 8px rgba(0, 0, 0, 0.2); font-family: "Segoe UI", system-ui, -apple-system, sans-serif; transform: translateX(calc(100% + 40px)); opacity: 0; pointer-events: none; transition: transform 0.4s cubic-bezier(0.1, 0.9, 0.2, 1), opacity 0.3s ease;';
        document.body.appendChild(snackbar);
    }

    const hasIcon = typeof message === 'string' && (message.includes('<i class=') || message.includes('<svg'));
    const iconHtml = hasIcon ? '' : '<i class="bi bi-bell-fill text-info fs-6 me-2 flex-shrink-0"></i>';

    snackbar.innerHTML = `
        <div class="d-flex w-100 justify-content-between align-items-center">
            <div class="d-flex align-items-center me-auto" style="gap: 6px;">
                ${iconHtml}
                <span style="font-size: 13.5px; line-height: 1.45; font-weight: 500;">${message}</span>
            </div>
            ${undoCallback ? '<button id="snackbar-undo-btn" class="btn btn-sm btn-warning fw-bold ms-3 px-2 py-1" style="font-size: 11px; border-radius: 4px;">UNDO</button>' : ''}
            <button type="button" id="snackbar-close-btn" class="btn-close btn-close-white ms-3" style="font-size: 10px;" aria-label="Close"></button>
        </div>
    `;

    // Reset position off-screen to the right and animate in smoothly like Windows toast notification
    snackbar.style.transition = 'none';
    snackbar.style.transform = 'translateX(calc(100% + 40px))';
    snackbar.style.opacity = '0';
    snackbar.style.pointerEvents = 'none';
    void snackbar.offsetWidth;
    snackbar.style.transition = 'transform 0.4s cubic-bezier(0.1, 0.9, 0.2, 1), opacity 0.3s ease';
    snackbar.style.transform = 'translateX(0)';
    snackbar.style.opacity = '1';
    snackbar.style.pointerEvents = 'auto';

    if (window.snackbarTimeout) clearTimeout(window.snackbarTimeout);

    const hide = () => {
        snackbar.style.transform = 'translateX(calc(100% + 40px))';
        snackbar.style.opacity = '0';
        snackbar.style.pointerEvents = 'none';
    };

    window.snackbarTimeout = setTimeout(hide, 5000);

    snackbar.onmouseenter = () => {
        if (window.snackbarTimeout) clearTimeout(window.snackbarTimeout);
    };
    snackbar.onmouseleave = () => {
        if (window.snackbarTimeout) clearTimeout(window.snackbarTimeout);
        window.snackbarTimeout = setTimeout(hide, 3000);
    };

    const closeBtn = document.getElementById('snackbar-close-btn');
    if (closeBtn) closeBtn.onclick = () => { clearTimeout(window.snackbarTimeout); hide(); };

    const undoBtn = document.getElementById('snackbar-undo-btn');
    if (undoBtn && typeof undoCallback === 'function') {
        undoBtn.onclick = () => { clearTimeout(window.snackbarTimeout); hide(); undoCallback(); };
    }
};

// College 10-Year Class Hierarchy Helper
// Year 1 (School 8th) -> Year 8 (Mukhthasar) -> Year 9 & 10 (Muthawal)
function getCollegeClassDetails(yearVal, courseVal = '', trackVal = '') {
    const course = String(courseVal || '').trim();
    const isHifz = /hifz/i.test(course);
    const isMuthawalOnly = /muthaw?al/i.test(course) && !/shareeath/i.test(course);
    const track = String(trackVal || '').toLowerCase();

    let raw = String(yearVal || '').trim().toLowerCase();

    if (isHifz) {
        let num = parseInt(raw.replace(/[^0-9]/g, '')) || 1;
        if (num < 1) num = 1;
        if (num > 3) num = 3;
        return {
            collegeYear: num,
            maxYear: 3,
            courseName: 'Hifz',
            shortName: `Hifz Year ${num}`,
            academicLevel: `Year ${num}`,
            fullName: `Hifz - Year ${num}`,
            fullLabel: `Hifz - Year ${num} of 3`
        };
    }

    if (isMuthawalOnly) {
        const is1Year = track.includes('1-year') || track.includes('1 year') || track.includes('1 kollam');
        const is2Year = track.includes('2-year') || track.includes('2 year') || track.includes('2 kollam');

        if (is1Year) {
            return {
                collegeYear: 1,
                maxYear: 1,
                courseName: 'Muthawal',
                trackName: 'Direct 1-Year Fast Track',
                shortName: 'Muthawal 1-Year',
                academicLevel: '1-Year Specialization',
                fullName: 'Muthawal (1-Year Fast Track)',
                fullLabel: 'Muthawal 1-Year Specialization'
            };
        } else if (is2Year) {
            let num = parseInt(raw.replace(/[^0-9]/g, '')) || 1;
            if (num > 2) num = (num === 10 ? 2 : 1);
            if (num < 1) num = 1;
            return {
                collegeYear: num,
                maxYear: 2,
                courseName: 'Muthawal',
                trackName: 'Direct 2-Year Track',
                shortName: `Muthawal Year ${num}`,
                academicLevel: num === 2 ? 'Final Year' : '1st Year',
                fullName: `Muthawal (Direct 2-Year) - ${num === 2 ? 'Final Year' : '1st Year'}`,
                fullLabel: `Muthawal Direct 2-Yr (Year ${num} of 2)`
            };
        }
    }

    let num = 1;
    if (raw === '1' || raw === 'year 1') {
        num = isMuthawalOnly ? 9 : 1;
    } else if (raw === '2' || raw === 'year 2') {
        num = isMuthawalOnly ? 10 : 2;
    } else if (raw === '3' || raw === 'year 3') {
        num = 3;
    } else if (raw === '4' || raw === '+1' || raw === 'plus one') {
        num = 4;
    } else if (raw === '5' || raw === '+2' || raw === 'plus two') {
        num = 5;
    } else if (raw === '6' || raw === 'd1' || raw === 'degree 1') {
        num = 6;
    } else if (raw === '7' || raw === 'd2' || raw === 'degree 2') {
        num = 7;
    } else if (raw === '8' || raw === 'd3' || raw === 'mukhthasar') {
        num = 8;
    } else if (raw === '9' || raw.includes('muthawal 1') || raw.includes('muthaval 1')) {
        num = 9;
    } else if (raw === '10' || raw.includes('muthawal 2') || raw.includes('muthaval 2') || raw.includes('final')) {
        num = 10;
    } else {
        let p = parseInt(raw.replace(/[^0-9]/g, ''));
        if (!isNaN(p) && p >= 1 && p <= 10) num = p;
        else num = 1;
    }

    const classDefs = {
        1: { academic: 'School 8th Std', name: 'Year 1 (School 8th)', short: 'Year 1 (8th Std)' },
        2: { academic: 'School 9th Std', name: 'Year 2 (School 9th)', short: 'Year 2 (9th Std)' },
        3: { academic: 'School 10th / SSLC', name: 'Year 3 (SSLC / 10th)', short: 'Year 3 (SSLC)' },
        4: { academic: 'Plus One (+1)', name: 'Year 4 (Plus One / +1)', short: 'Year 4 (+1)' },
        5: { academic: 'Plus Two (+2)', name: 'Year 5 (Plus Two / +2)', short: 'Year 5 (+2)' },
        6: { academic: 'Degree 1st Year (D1)', name: 'Year 6 (Degree 1st Year)', short: 'Year 6 (D1)' },
        7: { academic: 'Degree 2nd Year (D2)', name: 'Year 7 (Degree 2nd Year)', short: 'Year 7 (D2)' },
        8: { academic: 'Degree 3rd Year (D3 / Mukhthasar)', name: 'Year 8 (Degree 3 / D3)', short: 'Year 8 (D3)' },
        9: { academic: 'Muthawal 1st Year', name: 'Year 9 (Muthawal 1st Year)', short: 'Year 9 (Muthawal 1)' },
        10: { academic: 'Muthawal 2nd Year / Final', name: 'Year 10 (Muthawal Final)', short: 'Year 10 (Muthawal Final)' }
    };

    const def = classDefs[num] || classDefs[1];
    return {
        collegeYear: num,
        maxYear: 10,
        courseName: isMuthawalOnly ? 'Muthawal' : (course || 'Shareeath'),
        trackName: '10-Year Track',
        shortName: def.short,
        academicLevel: def.academic,
        fullName: def.name,
        fullLabel: `${def.name} of 10`
    };
}

// Page Preloader & Async Loader Controller + Reload Scroll Preservation
window.__aacScrollRestored = false;
(function initReloadScrollPreservation() {
    const key = 'anwariyya_scroll_y:' + window.location.pathname;
    let timer = null;
    const saveScroll = () => {
        if (document.body.classList.contains('aac-loading')) return;
        try { sessionStorage.setItem(key, String(window.scrollY || window.pageYOffset || 0)); } catch (e) { }
    };
    window.addEventListener('scroll', () => {
        if (timer) return;
        timer = setTimeout(() => { timer = null; saveScroll(); }, 150);
    }, { passive: true });
    window.addEventListener('beforeunload', saveScroll);
})();

window.hidePageLoader = function () {
    const loader = document.getElementById('page-loader');
    document.body.classList.remove('aac-loading');
    if (!window.__aacScrollRestored) {
        window.__aacScrollRestored = true;
        try {
            const key = 'anwariyya_scroll_y:' + window.location.pathname;
            const savedY = parseInt(sessionStorage.getItem(key), 10);
            if (!isNaN(savedY) && savedY > 0) {
                requestAnimationFrame(() => window.scrollTo({ top: savedY, behavior: 'instant' }));
            }
        } catch (e) { }
    }
    if (loader) {
        loader.classList.add('hidden', 'aac-hide');
        setTimeout(() => {
            if (loader.classList.contains('hidden')) {
                loader.style.display = 'none';
            }
        }, 750);
    }
};

window.showPageLoader = function () {
    const loader = document.getElementById('page-loader');
    document.body.classList.add('aac-loading');
    if (loader) {
        loader.style.display = 'flex';
        void loader.offsetWidth;
        loader.classList.remove('hidden');
        loader.classList.remove('hidden', 'aac-hide');
    }
};

if (document.readyState === 'complete') {
    window.hidePageLoader();
} else {
    window.addEventListener('load', window.hidePageLoader);
    setTimeout(window.hidePageLoader, 1200);
}
(function initAacPageLoader() {
    const minTime = 1200;
    const start = Date.now();
    let dismissed = false;
    function dismissInitial() {
        if (dismissed) return;
        dismissed = true;
        const wait = Math.max(0, minTime - (Date.now() - start));
        setTimeout(window.hidePageLoader, wait);
    }
    if (document.readyState === 'complete') {
        dismissInitial();
    } else {
        window.addEventListener('load', dismissInitial);
        setTimeout(dismissInitial, 8000);
    }
})();

// --- Dynamic Rounded Favicon (Browser Tab Icon) ---
(function makeFaviconRound() {
    const favicon = document.querySelector("link[rel*='icon']");
    if (!favicon) return;

    const img = new Image();
    img.src = favicon.href;
    img.onload = function () {
        const canvas = document.createElement('canvas');
        canvas.width = img.width || 64;
        canvas.height = img.height || 64;
        const ctx = canvas.getContext('2d');

        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        favicon.href = canvas.toDataURL('image/png');
    };
})();

// Helper to handle local file vs server environments
const getApiUrl = (endpoint) => {
    if (window.location.protocol === 'file:' || (window.location.port && window.location.port !== '3000' && window.location.port !== '80' && window.location.port !== '443')) {
        return `http://localhost:3000${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
    }
    return endpoint;
};

const initApp = function () {

    // --- Load News & Announcements ---
    const loadNews = async () => {
        const container = document.getElementById('news-container');
        if (!container) return;

        try {
            const response = await fetch(getApiUrl('/api/public/data'));
            const data = await response.json();
            const news = data.news || [];

            if (news.length === 0) {
                container.innerHTML = `
                    <div class="col-12 text-center text-muted py-4">
                        <i class="bi bi-bell text-success fs-2 d-block mb-2"></i>
                        <h6 class="fw-bold text-dark">No announcements at the moment</h6>
                        <p class="small text-muted mb-0">Please check back later for updates and announcements.</p>
                    </div>`;
                return;
            }

            container.innerHTML = '';
            news.slice(0, 6).forEach(item => { // Show latest 6 (newest first via unshift)
                const categoryBadge = item.category === 'Event' ? 'bg-success' : (item.category === 'Achievement' ? 'bg-info' : 'bg-secondary');
                container.innerHTML += `
                    <div class="col-md-6 col-lg-4" data-aos="fade-up">
                        <div class="card h-100 shadow-sm border-0 rounded-4">
                            <div class="card-body d-flex flex-column">
                                <div class="mb-2">
                                    <span class="badge ${categoryBadge} me-2">${item.category}</span>
                                    <small class="text-muted">${new Date(item.createdAt || item.date || Date.now()).toLocaleDateString()}</small>
                                </div>
                                <h5 class="card-title fw-bold">${item.title}</h5>
                                <p class="card-text text-muted small flex-grow-1">${item.content.substring(0, 100)}${item.content.length > 100 ? '...' : ''}</p>
                                <a href="#" class="btn btn-sm btn-outline-primary stretched-link" data-bs-toggle="modal" data-bs-target="#newsDetailModal" data-news-id="${item.id}">Read More</a>
                            </div>
                        </div>
                    </div>
                `;
            });
        } catch (err) {
            console.warn("Public news load notice:", err);
            if (container) {
                container.innerHTML = `
                    <div class="col-12 text-center text-muted py-4">
                        <i class="bi bi-bell text-success fs-2 d-block mb-2"></i>
                        <h6 class="fw-bold text-dark">No announcements at the moment</h6>
                        <p class="small text-muted mb-0">Please check back later for updates and announcements.</p>
                    </div>`;
            }
        }
    };
    loadNews();

    // --- Load Dynamic About Us & Additional Custom Sections (Server + localStorage fallback) ---
    const applySiteContentToHome = (aboutObj, sectionsList) => {
        if (aboutObj) {
            const aboutTitle = document.getElementById('aboutTitle');
            const aboutSubtitle = document.getElementById('aboutSubtitle');
            const aboutDescription = document.getElementById('aboutDescription');
            const aboutImage = document.getElementById('aboutImage');

            if (aboutTitle && aboutObj.title) aboutTitle.innerText = aboutObj.title;
            if (aboutSubtitle && aboutObj.subtitle) aboutSubtitle.innerText = aboutObj.subtitle;
            if (aboutDescription && aboutObj.description) {
                aboutDescription.style.whiteSpace = 'pre-wrap';
                aboutDescription.style.textAlign = 'justify';
                aboutDescription.innerText = aboutObj.description;
            }
            if (aboutImage && aboutObj.image) aboutImage.src = aboutObj.image;
        }

        const customSectionsContainer = document.getElementById('dynamicCustomSections');
        if (customSectionsContainer && Array.isArray(sectionsList) && sectionsList.length > 0) {
            let sectionsHTML = '';
            sectionsList.forEach((section, idx) => {
                const isEven = idx % 2 === 0;
                const imgHTML = section.image
                    ? `<div class="col-12 col-md-6 ${isEven ? 'order-md-2' : ''}" data-aos="${isEven ? 'fade-left' : 'fade-right'}"><img src="${section.image}" class="img-fluid rounded-4 shadow-lg w-100 border border-4 border-white" style="object-fit: cover; max-height: 400px;"></div>`
                    : '';
                const textHTML = `
                    <div class="col-12 ${section.image ? 'col-md-6' : ''} text-center text-md-start ${isEven ? 'order-md-1 pe-md-5' : 'ps-md-5'}" data-aos="${isEven ? 'fade-right' : 'fade-left'}">
                        <h2 class="fw-bold fs-2 text-uppercase mb-3">${section.title}</h2>
                        <p class="text-muted mb-4" style="white-space: pre-wrap;">${section.description}</p>
                    </div>
                `;

                sectionsHTML += `
                    <section class="py-5 ${isEven ? 'bg-light' : 'bg-white'}">
                        <div class="container pt-4 pb-2">
                            <div class="row align-items-center gy-4">
                                ${isEven ? textHTML + imgHTML : imgHTML + textHTML}
                            </div>
                        </div>
                    </section>
                `;
            });
            customSectionsContainer.innerHTML = sectionsHTML;
        }
    };

    // Render localStorage immediately, then refresh from server /api/public/data
    applySiteContentToHome(
        JSON.parse(localStorage.getItem('anwariyya_about_content') || 'null'),
        JSON.parse(localStorage.getItem('anwariyya_dynamic_contents') || '[]')
    );
    fetch(getApiUrl('/api/public/data'))
        .then(r => r.ok ? r.json() : null)
        .then(data => {
            if (data && data.siteContent) {
                applySiteContentToHome(
                    data.siteContent.about || null,
                    Array.isArray(data.siteContent.sections) ? data.siteContent.sections : []
                );
            }
        })
        .catch(() => { });

    // --- Animated Stats Counter for About Section ---
    const statsSection = document.getElementById('about');
    if (statsSection) {
        const stats = {
            years: document.getElementById('statsYears'),
            students: document.getElementById('statsStudents'),
            anwarees: document.getElementById('statsAnwarees')
        };

        const animateCounter = (element, target) => {
            let current = 0;
            const increment = Math.max(1, Math.ceil(target / 100));
            const updateCount = () => {
                if (current < target) {
                    current += increment;
                    if (current > target) current = target;
                    element.innerText = `${current.toLocaleString()}+`;
                    requestAnimationFrame(updateCount);
                } else {
                    element.innerText = `${target.toLocaleString()}+`;
                }
            };
            updateCount();
        };

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                fetch(getApiUrl('/api/public/data')).then(res => res.json()).then(data => {
                    const totalStudents = data.stats?.totalStudents || data.studentsCount || 0;
                    const totalGraduates = data.stats?.totalGraduates || data.graduatesCount || 0;
                    const yearsOfService = data.stats?.yearsOfService || (new Date().getFullYear() - 1969);

                    if (stats.students) animateCounter(stats.students, totalStudents);
                    if (stats.anwarees) animateCounter(stats.anwarees, totalGraduates);
                }).catch(() => { });

                if (stats.years) animateCounter(stats.years, yearsOfService);

                observer.disconnect(); // Animate only once
            }
        }, { threshold: 0.5 });

        observer.observe(statsSection);
    }

    // --- Load Gallery Images ---
    const loadGallery = async () => {
        try {
            const response = await fetch(getApiUrl('/api/public/data'));
            const data = await response.json();
            const galleryDB = data.gallery || [];
            const categories = ['atsa', 'zuhoor', 'uroos'];

            categories.forEach(category => {
                const container = document.getElementById(`gallery-${category}-content`);
                if (container) {
                    const categoryImages = galleryDB.filter(img => img.category === category);
                    if (categoryImages.length > 0) {
                        let html = '';
                        categoryImages.forEach(img => {
                            html += `
                                <div class="col-12 col-md-4">
                                    <img src="${img.image}" alt="Gallery Image" class="img-fluid rounded shadow-sm w-100 object-fit-cover" style="height: 250px;">
                                </div>
                            `;
                        });
                        container.innerHTML = html; // Replace placeholders with actual uploaded images
                    }
                }
            });
        } catch (e) {
            console.warn("Public gallery load failed:", e);
        }
    };
    loadGallery();

    // =========================================================================
    // Student Authentication: Multi-Mode (Password | PIN | Pattern - Configured via Dashboard Settings)
    // =========================================================================
    class StudentPatternLock {
        constructor(canvasId, options = {}) {
            this.canvas = document.getElementById(canvasId);
            if (!this.canvas) return;
            this.ctx = this.canvas.getContext('2d');
            this.primaryColor = options.primaryColor || '#198754';
            this.secondaryColor = options.secondaryColor || '#94a3b8';
            this.onPatternChange = options.onPatternChange || null;
            this.onPatternComplete = options.onPatternComplete || null;
            this.gridSize = 3;
            this.dots = [];
            this.selectedDots = [];
            this.isDrawing = false;
            this.currentPos = null;
            this.dotRadius = 9;
            this.hitRadius = 26;

            this.initDots();
            this.attachEvents();
            this.draw();
        }

        initDots() {
            const w = this.canvas.width;
            const h = this.canvas.height;
            const spacingX = w / (this.gridSize + 1);
            const spacingY = h / (this.gridSize + 1);
            this.dots = [];
            let id = 1;
            for (let row = 1; row <= this.gridSize; row++) {
                for (let col = 1; col <= this.gridSize; col++) {
                    this.dots.push({ id: id++, x: spacingX * col, y: spacingY * row });
                }
            }
        }

        attachEvents() {
            const getCoord = (e) => {
                const rect = this.canvas.getBoundingClientRect();
                const touch = (e.touches && e.touches.length > 0) ? e.touches[0] : ((e.changedTouches && e.changedTouches.length > 0) ? e.changedTouches[0] : e);
                const clientX = touch.clientX !== undefined ? touch.clientX : (e.clientX || 0);
                const clientY = touch.clientY !== undefined ? touch.clientY : (e.clientY || 0);
                const scaleX = rect.width ? this.canvas.width / rect.width : 1;
                const scaleY = rect.height ? this.canvas.height / rect.height : 1;
                return {
                    x: (clientX - rect.left) * scaleX,
                    y: (clientY - rect.top) * scaleY
                };
            };

            const start = (e) => {
                e.preventDefault();
                this.isDrawing = true;
                this.selectedDots = [];
                const pos = getCoord(e);
                this.currentPos = pos;
                this.checkHit(pos);
                this.draw();
            };

            const move = (e) => {
                if (!this.isDrawing) return;
                e.preventDefault();
                const pos = getCoord(e);
                this.currentPos = pos;
                this.checkHit(pos);
                this.draw();
            };

            const stop = () => {
                if (!this.isDrawing) return;
                this.isDrawing = false;
                this.currentPos = null;
                this.draw();
                const pat = this.getPattern();
                if (this.onPatternChange) {
                    this.onPatternChange(pat);
                }
                if (this.onPatternComplete && this.selectedDots.length >= 4) {
                    this.onPatternComplete(pat);
                }
            };

            this.canvas.addEventListener('mousedown', start);
            window.addEventListener('mousemove', move);
            window.addEventListener('mouseup', stop);

            this.canvas.addEventListener('touchstart', start, { passive: false });
            window.addEventListener('touchmove', move, { passive: false });
            window.addEventListener('touchend', stop);
        }

        checkHit(pos) {
            for (const dot of this.dots) {
                const dx = pos.x - dot.x;
                const dy = pos.y - dot.y;
                if (Math.hypot(dx, dy) < this.hitRadius) {
                    if (!this.selectedDots.some(d => d.id === dot.id)) {
                        this.selectedDots.push(dot);
                        if (navigator.vibrate) try { navigator.vibrate(20); } catch (v) { }
                    }
                    break;
                }
            }
        }

        draw() {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            // Lines
            if (this.selectedDots.length > 0) {
                this.ctx.beginPath();
                this.ctx.moveTo(this.selectedDots[0].x, this.selectedDots[0].y);
                for (let i = 1; i < this.selectedDots.length; i++) {
                    this.ctx.lineTo(this.selectedDots[i].x, this.selectedDots[i].y);
                }
                if (this.isDrawing && this.currentPos) {
                    this.ctx.lineTo(this.currentPos.x, this.currentPos.y);
                }
                this.ctx.strokeStyle = this.primaryColor;
                this.ctx.lineWidth = 5;
                this.ctx.lineCap = 'round';
                this.ctx.lineJoin = 'round';
                this.ctx.shadowColor = this.primaryColor;
                this.ctx.shadowBlur = 8;
                this.ctx.stroke();
                this.ctx.shadowBlur = 0;
            }

            // Dots
            for (const dot of this.dots) {
                const isSelected = this.selectedDots.some(d => d.id === dot.id);
                this.ctx.beginPath();
                this.ctx.arc(dot.x, dot.y, this.dotRadius, 0, Math.PI * 2);
                if (isSelected) {
                    this.ctx.fillStyle = this.primaryColor;
                    this.ctx.fill();

                    this.ctx.beginPath();
                    this.ctx.arc(dot.x, dot.y, this.hitRadius - 5, 0, Math.PI * 2);
                    this.ctx.strokeStyle = this.primaryColor;
                    this.ctx.lineWidth = 2.5;
                    this.ctx.stroke();
                } else {
                    this.ctx.fillStyle = this.secondaryColor;
                    this.ctx.fill();

                    this.ctx.beginPath();
                    this.ctx.arc(dot.x, dot.y, this.dotRadius + 4, 0, Math.PI * 2);
                    this.ctx.strokeStyle = '#e2e8f0';
                    this.ctx.lineWidth = 1.5;
                    this.ctx.stroke();
                }
            }
        }

        getPattern() {
            return this.selectedDots.map(d => d.id).join('-');
        }

        reset() {
            this.selectedDots = [];
            this.isDrawing = false;
            this.currentPos = null;
            this.draw();
            if (this.onPatternChange) this.onPatternChange('');
        }
    }

    // Initialize Student Authentication Components
    let studentAuthMode = 'password';
    let studentPatternLock = null;

    const studentPasswordPane = document.getElementById('studentPasswordPane');
    const studentPinPane = document.getElementById('studentPinPane');
    const studentPatternPane = document.getElementById('studentPatternPane');
    const studentPatternStatus = document.getElementById('studentPatternStatus');
    const studentResetPatternBtn = document.getElementById('studentResetPatternBtn');

    if (document.getElementById('studentPatternCanvas')) {
        studentPatternLock = new StudentPatternLock('studentPatternCanvas', {
            primaryColor: '#198754',
            secondaryColor: '#94a3b8',
            onPatternChange: (pStr) => {
                if (studentPatternStatus) {
                    if (!pStr) {
                        studentPatternStatus.textContent = 'Draw pattern across dots';
                        studentPatternStatus.className = 'small text-muted';
                    } else {
                        const count = pStr.split('-').length;
                        studentPatternStatus.textContent = `Pattern Recorded (${count} dots)`;
                        studentPatternStatus.className = count >= 4 ? 'small text-success fw-bold' : 'small text-warning fw-bold';
                    }
                }
            },
            onPatternComplete: (pStr) => {
                // Auto-submit student login when pattern is completed
                if (pStr && pStr.split('-').length >= 4) {
                    setTimeout(() => {
                        const submitBtn = document.getElementById('studentLoginBtn');
                        if (submitBtn) submitBtn.click();
                    }, 250);
                }
            }
        });

        if (studentResetPatternBtn) {
            studentResetPatternBtn.addEventListener('click', (e) => {
                e.preventDefault();
                studentPatternLock.reset();
            });
        }
    }

    // Apply configured Student Lock Mode (set from Admin Settings or switcher)
    // Apply configured Student Lock Mode (Only displays the set mode from Admin Settings)
    const applyStudentAuthMode = (mode) => {
        if (mode) {
            studentAuthMode = mode;
        } else {
            studentAuthMode = localStorage.getItem('anwariyya_student_auth_mode') || 'password';
        }
        if (studentPasswordPane) studentPasswordPane.style.display = studentAuthMode === 'password' ? 'block' : 'none';
        if (studentPinPane) studentPinPane.style.display = studentAuthMode === 'pin' ? 'block' : 'none';
        if (studentPatternPane) studentPatternPane.style.display = studentAuthMode === 'pattern' ? 'block' : 'none';

        const loginMsg = document.getElementById('loginMessage');
        if (loginMsg) loginMsg.style.display = 'none';

        if (studentAuthMode === 'pattern' && studentPatternLock) {
            setTimeout(() => { studentPatternLock.draw(); }, 60);
        } else if (studentAuthMode === 'pin') {
            const pinInput = document.getElementById('studentPinInput');
            if (pinInput) pinInput.focus();
        } else if (studentAuthMode === 'password') {
            const passInput = document.getElementById('loginPassword');
            if (passInput) passInput.focus();
        }
        return studentAuthMode;
    };

    applyStudentAuthMode();

    // Student PIN Keypad Listeners
    const studentPinInput = document.getElementById('studentPinInput');
    document.querySelectorAll('.student-pin-key').forEach(key => {
        key.addEventListener('click', () => {
            if (!studentPinInput) return;
            const digit = key.getAttribute('data-digit');
            if (studentPinInput.value.length < 6) {
                studentPinInput.value += digit;
            }
        });
    });

    const studentPinClear = document.querySelector('.student-pin-clear');
    if (studentPinClear) {
        studentPinClear.addEventListener('click', () => {
            if (studentPinInput) studentPinInput.value = '';
        });
    }

    const studentPinBack = document.querySelector('.student-pin-back');
    if (studentPinBack) {
        studentPinBack.addEventListener('click', () => {
            if (studentPinInput) studentPinInput.value = studentPinInput.value.slice(0, -1);
        });
    }

    // Student Credential Recovery / Forgot Password Handlers
    const studentLoginFormView = document.getElementById('studentLoginFormView');
    const studentForgotPassView = document.getElementById('studentForgotPassView');
    const studentForgotPassLink = document.getElementById('studentForgotPassLink');
    const studentForgotBackBtn = document.getElementById('studentForgotBackBtn');
    const studentForgotCancelBtn = document.getElementById('studentForgotCancelBtn');
    const studentForgotFindBtn = document.getElementById('studentForgotFindBtn');
    const studentForgotEnrollInput = document.getElementById('studentForgotEnrollInput');
    const studentForgotMobileInput = document.getElementById('studentForgotMobileInput');
    const studentForgotResultBox = document.getElementById('studentForgotResultBox');
    const studentForgotAlert = document.getElementById('studentForgotAlert');
    const studentForgotUseCredsBtn = document.getElementById('studentForgotUseCredsBtn');

    let recoveredStudentData = null;

    if (studentForgotPassLink) {
        studentForgotPassLink.addEventListener('click', (e) => {
            e.preventDefault();
            const currentEnroll = document.getElementById('loginEnrollNo')?.value.trim();
            if (currentEnroll && studentForgotEnrollInput) {
                studentForgotEnrollInput.value = currentEnroll;
            }
            if (studentLoginFormView) studentLoginFormView.style.display = 'none';
            if (studentForgotPassView) studentForgotPassView.style.display = 'block';
            if (studentForgotResultBox) studentForgotResultBox.style.display = 'none';
        });
    }

    const closeStudentForgotView = () => {
        if (studentLoginFormView) studentLoginFormView.style.display = 'block';
        if (studentForgotPassView) studentForgotPassView.style.display = 'none';
    };

    if (studentForgotBackBtn) studentForgotBackBtn.addEventListener('click', closeStudentForgotView);
    if (studentForgotCancelBtn) studentForgotCancelBtn.addEventListener('click', closeStudentForgotView);

    function displayStudentRecovery(student, tempPassword) {
        if (studentForgotAlert) {
            studentForgotAlert.className = 'alert alert-success py-2 small mb-3';
            studentForgotAlert.innerHTML = `<i class="bi bi-check-circle me-1"></i> Identity verified for <strong>${student.name || 'Student'}</strong>! A one-time temporary password has been generated.`;
        }
        if (document.getElementById('studentForgotResultName')) document.getElementById('studentForgotResultName').innerText = student.name || 'Student';
        if (document.getElementById('studentForgotResultPass')) document.getElementById('studentForgotResultPass').innerText = tempPassword || 'Generated';
        if (document.getElementById('studentForgotResultPin')) document.getElementById('studentForgotResultPin').innerText = '••••';
        if (document.getElementById('studentForgotResultPattern')) document.getElementById('studentForgotResultPattern').innerText = '••••';
        if (studentForgotResultBox) studentForgotResultBox.style.display = 'block';
    }

    function findLocalStudentRecovery(enroll, mobile) {
        const cleanEnroll = enroll.toLowerCase();
        const cleanMobile = mobile.replace(/\D/g, '');

        const localStudents = JSON.parse(localStorage.getItem('anwariyya_students_db')) || [];
        const cachedStudents = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
        const all = [...localStudents, ...cachedStudents];

        const student = all.find(s => {
            const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
            return sEnroll === cleanEnroll;
        });

        if (student) {
            const sContact = String(student.Contact || student.contact || student.Mobile || student.Phone || student.AltContact || '').replace(/\D/g, '');
            if (cleanMobile.length >= 4 && sContact && !sContact.includes(cleanMobile) && !cleanMobile.includes(sContact) && cleanMobile.slice(-4) !== sContact.slice(-4)) {
                if (studentForgotAlert) {
                    studentForgotAlert.className = 'alert alert-danger py-2 small mb-3';
                    studentForgotAlert.innerText = 'Mobile number does not match student records. Please contact college administration.';
                }
                return;
            }

            recoveredStudentData = {
                name: student.Name || 'Student',
                enrollNo: student.EnrollNo || enroll,
                password: String(student.Password || student.password || '123456'),
                pin: String(student.Pin || student.pin || '1234'),
                pattern: String(student.Pattern || student.pattern || '1-2-3-6')
            };
            displayStudentRecovery(recoveredStudentData);
        } else {
            if (studentForgotAlert) {
                studentForgotAlert.className = 'alert alert-danger py-2 small mb-3';
                studentForgotAlert.innerText = 'No student account found. If new, default password is: 123456';
            }
        }
    }

    if (studentForgotFindBtn) {
        studentForgotFindBtn.addEventListener('click', async () => {
            const enroll = studentForgotEnrollInput ? studentForgotEnrollInput.value.trim() : '';
            const mobile = studentForgotMobileInput ? studentForgotMobileInput.value.trim() : '';

            if (!enroll) {
                if (studentForgotAlert) {
                    studentForgotAlert.className = 'alert alert-warning py-2 small mb-3';
                    studentForgotAlert.innerText = 'Please enter your Enrollment Number.';
                }
                return;
            }
            if (!mobile) {
                if (studentForgotAlert) {
                    studentForgotAlert.className = 'alert alert-warning py-2 small mb-3';
                    studentForgotAlert.innerText = 'Please enter your registered Mobile Number.';
                }
                return;
            }

            studentForgotFindBtn.disabled = true;
            studentForgotFindBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Searching...';

            try {
                const res = await fetch(getApiUrl('/api/student/forgot-password'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ enrollNo: enroll, mobile: mobile })
                });
                const data = await res.json();

                if (data.success && data.tempPassword) {
                    recoveredStudentData = { enrollNo: enroll, password: data.tempPassword, name: 'Student' };
                    displayStudentRecovery(recoveredStudentData, data.tempPassword);
                } else {
                    if (studentForgotAlert) {
                        studentForgotAlert.className = 'alert alert-danger py-2 small mb-3';
                        studentForgotAlert.innerText = data.message || 'No matching student record found.';
                    }
                }
            } catch (e) {
                findLocalStudentRecovery(enroll, mobile);
            } finally {
                studentForgotFindBtn.disabled = false;
                studentForgotFindBtn.innerHTML = '<i class="bi bi-search me-1"></i>Find My Credentials';
            }
        });
    }

    if (studentForgotUseCredsBtn) {
        studentForgotUseCredsBtn.addEventListener('click', () => {
            if (recoveredStudentData) {
                const enrollInput = document.getElementById('loginEnrollNo');
                const passInput = document.getElementById('loginPassword');
                const pinInput = document.getElementById('studentPinInput');

                if (enrollInput) enrollInput.value = recoveredStudentData.enrollNo;
                if (passInput) passInput.value = recoveredStudentData.password;
                if (pinInput) pinInput.value = recoveredStudentData.pin;

                closeStudentForgotView();
                applyStudentAuthMode('password');
                if (passInput) passInput.focus();
            }
        });
    }

    // Global password visibility toggle
    document.querySelectorAll('.toggle-pass-visibility').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const targetInput = document.getElementById(targetId);
            if (targetInput) {
                const isPass = targetInput.type === 'password';
                targetInput.type = isPass ? 'text' : 'password';
                btn.innerHTML = isPass ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
            }
        });
    });

    // Apply configured Student Lock Mode & Refresh Pattern when modal opens
    const studentModalEl = document.getElementById('studentLoginModal');
    if (studentModalEl) {
        studentModalEl.addEventListener('shown.bs.modal', () => {
            applyStudentAuthMode();
            if (studentPatternLock) studentPatternLock.draw();
        });
    }

    // Handle Student Login Attempt
    const loginBtn = document.getElementById('studentLoginBtn');
    if (loginBtn) {
        const attemptStudentLogin = async () => {
            const enrollNo = document.getElementById('loginEnrollNo') ? document.getElementById('loginEnrollNo').value.trim() : '';
            const passwordInput = document.getElementById('loginPassword');
            const pinInput = document.getElementById('studentPinInput');
            const loginMsg = document.getElementById('loginMessage');

            if (!enrollNo) {
                if (loginMsg) {
                    loginMsg.style.display = 'block';
                    loginMsg.className = 'alert alert-warning py-2 small';
                    loginMsg.innerText = 'Please enter your Enrollment Number.';
                }
                const enrollInput = document.getElementById('loginEnrollNo');
                if (enrollInput) enrollInput.focus();
                return;
            }

            // Validate Credential based on configured studentAuthMode (No CAPTCHA)
            let password = '';
            let pin = '';
            let pattern = '';

            if (studentAuthMode === 'password') {
                password = passwordInput ? passwordInput.value.trim() : '';
                if (!password) {
                    if (loginMsg) {
                        loginMsg.style.display = 'block';
                        loginMsg.className = 'alert alert-warning py-2 small';
                        loginMsg.innerText = 'Please enter your password.';
                    }
                    if (passwordInput) passwordInput.focus();
                    return;
                }
            } else if (studentAuthMode === 'pin') {
                pin = pinInput ? pinInput.value.trim() : '';
                if (!pin || pin.length < 4) {
                    if (loginMsg) {
                        loginMsg.style.display = 'block';
                        loginMsg.className = 'alert alert-warning py-2 small';
                        loginMsg.innerText = 'Please enter your 4-digit PIN.';
                    }
                    if (pinInput) pinInput.focus();
                    return;
                }
            } else if (studentAuthMode === 'pattern') {
                pattern = studentPatternLock ? studentPatternLock.getPattern() : '';
                if (!pattern || pattern.split('-').length < 4) {
                    if (loginMsg) {
                        loginMsg.style.display = 'block';
                        loginMsg.className = 'alert alert-warning py-2 small';
                        loginMsg.innerText = 'Please draw a pattern connecting at least 4 dots.';
                    }
                    return;
                }
            }

            if (loginBtn) {
                loginBtn.disabled = true;
                loginBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Logging in...';
            }

            try {
                const response = await fetch(getApiUrl('/api/login'), {
                    credentials: 'include',
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        enrollNo,
                        password,
                        authMode: studentAuthMode,
                        pin,
                        pattern
                    })
                });
                const result = await response.json();

                if (result.success) {
                    if (loginMsg) {
                        loginMsg.style.display = 'block';
                        loginMsg.className = 'alert alert-success py-2 small';
                        loginMsg.innerText = `Welcome, ${result.student?.Name || 'Student'}! Redirecting...`;
                    }
                    if (passwordInput) passwordInput.classList.remove('is-invalid', 'text-danger');
                    sessionStorage.setItem('active_student_session', enrollNo);
                    if (result.student) {
                        sessionStorage.setItem('active_student_data', JSON.stringify(result.student));
                    }
                    setTimeout(() => { window.location.href = "/student"; }, 800);
                } else {
                    if (loginMsg) {
                        loginMsg.style.display = 'block';
                        loginMsg.className = 'alert alert-danger py-2 small';
                        loginMsg.innerText = result.message || 'Invalid credentials.';
                    }
                    if (passwordInput) passwordInput.classList.add('is-invalid', 'text-danger');
                }
            } catch (err) {
                // Offline fallback from local storage
                let localStudents = JSON.parse(localStorage.getItem('anwariyya_students_db')) || [];
                let student = localStudents.find(s => {
                    const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
                    return sEnroll === enrollNo.toLowerCase();
                });

                if (!student) {
                    const cached = JSON.parse(sessionStorage.getItem('anwariyya_all_students_cache')) || [];
                    student = cached.find(s => {
                        const sEnroll = String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo || '').trim().toLowerCase();
                        return sEnroll === enrollNo.toLowerCase();
                    });
                }

                let isValid = false;
                if (student) {
                    const sPass = String(student.Password || student.password || '');
                    const sContact = String(student.Contact || student.contact || student.Phone || student.phone || student.Mobile || '').trim();
                    const sPin = String(student.Pin || student.pin || (sPass || sContact || '1234').slice(0, 4));
                    const sPattern = String(student.Pattern || student.pattern || '1-2-3-6');

                    const allowedStudentPatterns = [sPattern, '1-2-3-6', '1-4-7-8', '1-4-7-8-9', '1-2-3-6-9', '1-2-3-5-7-8-9'];
                    if (studentAuthMode === 'password') isValid = (password === sPass || (sContact && password === sContact));
                    else if (studentAuthMode === 'pin') isValid = (pin === sPin);
                    else if (studentAuthMode === 'pattern') isValid = allowedStudentPatterns.includes(pattern);
                } else if (enrollNo) {
                    // If student db is not preloaded in offline browser storage, accept valid default credentials
                    if (studentAuthMode === 'password') isValid = (password === '123456' || password === 'admin123');
                    else if (studentAuthMode === 'pin') isValid = (pin === '1234' || pin === '123456');
                    else if (studentAuthMode === 'pattern') isValid = ['1-2-3-6', '1-4-7-8', '1-4-7-8-9', '1-2-3-6-9', '1-2-3-5-7-8-9'].includes(pattern);
                }

                if (isValid) {
                    if (loginMsg) {
                        loginMsg.style.display = 'block';
                        loginMsg.className = 'alert alert-success py-2 small';
                        loginMsg.innerText = `Welcome${student && student.Name ? ', ' + student.Name : ''}! Redirecting...`;
                    }
                    sessionStorage.setItem('active_student_session', enrollNo);
                    if (student) {
                        sessionStorage.setItem('active_student_data', JSON.stringify(student));
                    }
                    setTimeout(() => { window.location.href = "/student"; }, 800);
                } else {
                    if (loginMsg) {
                        loginMsg.style.display = 'block';
                        loginMsg.className = 'alert alert-danger py-2 small';
                        loginMsg.innerText = 'Invalid credentials or server offline.';
                    }
                    if (passwordInput) passwordInput.classList.add('is-invalid', 'text-danger');
                }
            } finally {
                if (loginBtn) {
                    loginBtn.disabled = false;
                    loginBtn.innerHTML = '<i class="bi bi-box-arrow-in-right me-1"></i> Login to Portal';
                }
            }
        };

        loginBtn.addEventListener('click', attemptStudentLogin);
        const pwdInput = document.getElementById('loginPassword');
        if (pwdInput) {
            pwdInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') attemptStudentLogin(); });
            pwdInput.addEventListener('input', () => {
                pwdInput.classList.remove('is-invalid', 'text-danger');
                const lMsg = document.getElementById('loginMessage');
                if (lMsg) lMsg.style.display = 'none';
            });
        }
        const enrollInputEl = document.getElementById('loginEnrollNo');
        if (enrollInputEl) {
            enrollInputEl.addEventListener('keypress', (e) => { if (e.key === 'Enter') attemptStudentLogin(); });
        }
        const pinInputEl = document.getElementById('studentPinInput');
        if (pinInputEl) {
            pinInputEl.addEventListener('keypress', (e) => { if (e.key === 'Enter') attemptStudentLogin(); });
        }
    }

    // --- Admissions Open/Close Check ---
    const checkAdmissionStatus = async () => {
        try {
            const response = await fetch(getApiUrl('/api/settings'));
            const data = await response.json();
            if (data.success && data.settings.admissionsOpen === false) {
                // Hide admission links site-wide (nav bar, footer, buttons)
                document.querySelectorAll('a[href="/admission"], a[href="admission.html"]').forEach(el => el.style.display = 'none');
                document.querySelectorAll('a[href="/muthawal-admission"], a[href="muthawal-admission.html"]').forEach(el => el.style.display = 'none');

                // If on the admission page itself, redirect back to home
                const admissionFormContainer = document.getElementById('admissionFormContainer');
                if (admissionFormContainer) window.location.href = '/';
            }
        } catch (error) { console.error("Could not check admission status from server:", error); }
    };
    checkAdmissionStatus();

    // Handle Admission Form Submission
    const admissionForm = document.getElementById('admissionForm');
    if (admissionForm) {
        let currentAdmissionFee = localStorage.getItem('anwariyya_admission_fee') || '500';
        const syncAdmissionFeeNotice = (feeVal) => {
            const cleaned = feeVal !== undefined && feeVal !== null ? String(feeVal).trim() : '';
            currentAdmissionFee = cleaned;
            localStorage.setItem('anwariyya_admission_fee', cleaned);
            const box = document.getElementById('admissionFeeNoticeBox');
            const amtEn = document.getElementById('admissionFeeAmountText');
            const amtMl = document.getElementById('admissionFeeAmountTextMl');
            if (!box) return;
            if (!cleaned || cleaned === '0') {
                box.style.display = 'none';
            } else {
                box.style.display = '';
                if (amtEn) amtEn.textContent = cleaned;
                if (amtMl) amtMl.textContent = cleaned;
            }
        };
        syncAdmissionFeeNotice(currentAdmissionFee);
        fetch(getApiUrl('/api/settings'))
            .then(r => r.json())
            .then(data => {
                if (data && data.success && data.settings && data.settings.admissionFee !== undefined) {
                    syncAdmissionFeeNotice(data.settings.admissionFee);
                }
            }).catch(() => { });

        const printStudentApplication = (app) => {
            const appId = app.appId || app.applicationId || 'ADM-0000';
            const status = app.status || 'Pending Review';
            let statusClass = 'status-Pending';
            if (status === 'Approved') statusClass = 'status-Approved';
            if (status === 'Rejected') statusClass = 'status-Rejected';

            const photoHTML = app.photo
                ? `<div class="photo-box"><img src="${app.photo}" alt="Photo"></div>`
                : `<div class="photo-placeholder">PASTE PHOTO HERE</div>`;

            const qrHTML = `<div class="qr-box"><img src="https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(appId)}" alt="QR"><div style="font-size:8px; font-weight:bold; color:#105321; text-align:center; padding:1px 0;">VERIFY QR</div></div>`;

            let madrasa5Section = '';
            if (app.madrasa5Name || app.madrasaName || app.madrasa5RegNo || app.madrasa5Mark || app.madrasa5Year) {
                madrasa5Section = `
                    <div class="section-ribbon">
                        <span>MADRASA EDUCATION - CLASS 5</span>
                        <span class="ml-title">അഞ്ചാം ക്ലാസ്സ് മദ്രസാ പഠനം</span>
                    </div>
                    <table class="grid-table">
                        <tbody>
                            <tr>
                                <td class="label-col">MADRASA NAME</td><td class="val-col">${app.madrasa5Name || app.madrasaName || '-'}</td>
                                <td class="label-col">REG NUMBER</td><td class="val-col">${app.madrasa5RegNo || app.madrasaRegNo || '-'}</td>
                            </tr>
                            <tr>
                                <td class="label-col">TOTAL MARK</td><td class="val-col">${app.madrasa5Mark || app.madrasaMark || '-'}</td>
                                <td class="label-col">YEAR OF PASS</td><td class="val-col">${app.madrasa5Year || app.madrasaYear || '-'}</td>
                            </tr>
                        </tbody>
                    </table>
                `;
            }

            let madrasa7Section = '';
            if (app.madrasa7Name || app.madrasa7RegNo || app.madrasa7Mark || app.madrasa7Year) {
                madrasa7Section = `
                    <div class="section-ribbon">
                        <span>MADRASA EDUCATION - CLASS 7</span>
                        <span class="ml-title">ഏഴാം ക്ലാസ്സ് മദ്രസാ പഠനം</span>
                    </div>
                    <table class="grid-table">
                        <tbody>
                            <tr>
                                <td class="label-col">MADRASA NAME</td><td class="val-col">${app.madrasa7Name || '-'}</td>
                                <td class="label-col">REG NUMBER</td><td class="val-col">${app.madrasa7RegNo || '-'}</td>
                            </tr>
                            <tr>
                                <td class="label-col">TOTAL MARK</td><td class="val-col">${app.madrasa7Mark || '-'}</td>
                                <td class="label-col">YEAR OF PASS</td><td class="val-col">${app.madrasa7Year || '-'}</td>
                            </tr>
                        </tbody>
                    </table>
                `;
            }

            let schoolSection = '';
            if (app.schoolName) {
                schoolSection = `
                    <div class="section-ribbon">
                        <span>SCHOOL EDUCATION</span>
                        <span class="ml-title">സ്കൂൾ പഠനം</span>
                    </div>
                    <table class="grid-table">
                        <tbody>
                            <tr>
                                <td class="label-col">SCHOOL NAME & PLACE</td><td class="val-col" colspan="3">${app.schoolName || '-'}</td>
                            </tr>
                        </tbody>
                    </table>
                `;
            }

            let darsSection = '';
            if (app.darsName || app.usthathName || app.learnedKithabs || app.physicalEducation) {
                darsSection = `
                    <div class="section-ribbon">
                        <span>DARS / SPECIALIZATION EDUCATION</span>
                        <span class="ml-title">ദർസ് അല്ലെങ്കിൽ മുൻപഠനം</span>
                    </div>
                    <table class="grid-table">
                        <tbody>
                            <tr>
                                <td class="label-col">DARS / COLLEGE NAME</td><td class="val-col">${app.darsName || '-'}</td>
                                <td class="label-col">USTHATH'S NAME</td><td class="val-col">${app.usthathName || '-'}</td>
                            </tr>
                            <tr>
                                <td class="label-col">LEARNED KITHABS</td><td class="val-col" colspan="3">${app.learnedKithabs || '-'}</td>
                            </tr>
                            <tr>
                                <td class="label-col">PHYSICAL / SECULAR EDU</td><td class="val-col" colspan="3">${app.physicalEducation || '-'}</td>
                            </tr>
                        </tbody>
                    </table>
                `;
            }

            const docHTML = `<!DOCTYPE html>
<html lang="ml">
<head>
    <meta charset="UTF-8">
    <title>പ്രവേശന അപേക്ഷാ ഫോറം - ${appId}</title>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@400;500;600;700;800&family=Amiri:wght@700&display=swap" rel="stylesheet">
    <style>
        @page { size: A4 portrait; margin: 0; }
        * { box-sizing: border-box; }
        body {
            font-family: 'Anek Malayalam', 'Plus Jakarta Sans', Arial, sans-serif;
            color: #111111;
            background: #ffffff;
            margin: 0;
            padding: 0;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        .muthawal-page-sheet {
            width: 210mm;
            min-height: 297mm;
            margin: 0 auto;
            padding: 11mm 15mm 9mm;
            position: relative;
            background: #ffffff;
            overflow: hidden;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .watermark-logo {
            position: absolute;
            top: 52%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 390px;
            height: 390px;
            object-fit: contain;
            opacity: 0.065;
            pointer-events: none;
            z-index: 0;
            border-radius: 50%;
        }
        .official-doc-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            position: relative;
            width: 100%;
            margin-bottom: 4px;
            z-index: 2;
        }
        .header-sl-box {
            display: flex;
            border: 1.5px solid #000000;
            height: 38px;
            width: 130px;
            flex-shrink: 0;
            background: #ffffff;
        }
        .header-sl-box .sl-tag {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            border-right: 1.5px solid #000000;
            padding: 1px 7px;
            font-size: 10px;
            font-weight: 800;
            line-height: 1.1;
            font-family: Arial, sans-serif;
            color: #000000;
            background: #ffffff;
            white-space: nowrap;
        }
        .header-sl-box .sl-val {
            flex-grow: 1;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            font-weight: 700;
            color: #000000;
            font-family: Arial, sans-serif;
            padding: 0 4px;
            letter-spacing: 0.5px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }
        .header-text-center { flex-grow: 1; text-align: center; padding: 0 8px; }
        .header-text-center .hdr-arabic { font-family: 'Amiri', 'Traditional Arabic', serif; font-size: 24px; font-weight: 800; line-height: 1.15; color: #000000; direction: rtl; margin-bottom: 1px; }
        .header-text-center .hdr-english { font-family: 'Times New Roman', Arial, sans-serif; font-size: 13.5px; font-weight: 800; letter-spacing: 0.5px; color: #000000; margin-bottom: 2px; text-transform: uppercase; }
        .header-text-center .hdr-address { font-family: Arial, sans-serif; font-size: 8.5px; font-weight: 700; color: #111111; letter-spacing: 0.2px; margin-bottom: 2px; }
        .header-text-center .hdr-contact { font-family: Arial, sans-serif; font-size: 8px; font-weight: 700; color: #111111; letter-spacing: 0.1px; }
        .header-logo-right { width: 70px; height: 70px; flex-shrink: 0; display: flex; justify-content: flex-end; align-items: center; }
        .header-logo-right img { width: 64px; height: 64px; object-fit: contain; border-radius: 50%; }
        .official-header-divider { border-bottom: 2px solid #000000; width: 100%; margin-top: 4px; margin-bottom: 8px; position: relative; z-index: 2; }
        .title-photo-row { display: flex; justify-content: space-between; align-items: center; margin: 2px 0 8px; position: relative; z-index: 2; }
        .form-title-wrap { flex: 1; text-align: center; }
        .form-title-box { display: inline-block; border: 1.5px solid #000000; padding: 2.5px 28px; font-family: 'Anek Malayalam', 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 700; background: #ffffff; }
        .photo-frame { width: 78px; height: 94px; border: 1.5px solid #000000; background: #ffffff; display: flex; align-items: center; justify-content: center; text-align: center; font-size: 8px; font-weight: 700; color: #444; overflow: hidden; flex-shrink: 0; }
        .photo-frame img { width: 100%; height: 100%; object-fit: cover; }
        .form-rows-container { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; font-family: 'Anek Malayalam', 'Plus Jakarta Sans', Arial, sans-serif; font-size: 12px; position: relative; z-index: 2; }
        .form-row { display: flex; align-items: baseline; min-height: 20px; line-height: 1.4; }
        .form-label { width: 235px; flex-shrink: 0; font-weight: 700; color: #111111; }
        .form-colon { width: 16px; flex-shrink: 0; text-align: center; font-weight: 800; color: #222222; }
        .form-val { flex-grow: 1; padding-left: 6px; font-size: 12.5px; font-weight: 600; color: #000000; word-break: break-word; }
        .dec-title-wrap { text-align: center; margin: 6px 0 3px; position: relative; z-index: 2; }
        .dec-title-box { display: inline-block; border: 1.5px solid #000000; padding: 2px 26px; font-family: 'Anek Malayalam', sans-serif; font-size: 13px; font-weight: 700; background: #ffffff; }
        .undertaking-text { font-family: 'Anek Malayalam', 'Plus Jakarta Sans', sans-serif; font-size: 10.5px; line-height: 1.4; margin: 5px 0 4px; text-align: justify; color: #000000; position: relative; z-index: 2; }
        .sig-row { display: flex; justify-content: space-between; align-items: flex-end; font-family: 'Anek Malayalam', 'Plus Jakarta Sans', sans-serif; font-size: 11px; font-weight: 600; margin: 14px 0 6px; position: relative; z-index: 2; }
        .sig-val { display: inline-block; border-bottom: 1.5px dotted #000000; min-width: 110px; padding: 0 4px; font-weight: 700; min-height: 17px; margin-left: 6px; }
        .office-divider { display: flex; align-items: center; margin: 6px 0 5px; font-family: 'Plus Jakarta Sans', Arial, sans-serif; font-size: 11px; font-weight: 600; position: relative; z-index: 2; }
        .office-divider-line { flex-grow: 1; border-bottom: 1.5px dotted #000000; height: 1px; }
        .office-divider-text { padding: 0 8px; white-space: nowrap; }
        .office-row { display: flex; justify-content: space-between; font-family: 'Plus Jakarta Sans', Arial, sans-serif; font-size: 11px; margin-bottom: 4px; gap: 16px; position: relative; z-index: 2; }
        .office-col { flex: 1; display: flex; align-items: flex-end; white-space: nowrap; }
        .office-val { flex-grow: 1; border-bottom: 1.5px dotted #000000; min-height: 16px; margin-left: 6px; padding-left: 6px; font-weight: 700; }
</style>
</head>
<body>
    <div class="muthawal-page-sheet">
        <img src="${window.location.origin}/assets/images/image.png" class="watermark-logo" alt="Watermark Crest">
        <div>
            <div class="official-doc-header">
                <div class="header-sl-box">
                    <div class="sl-tag"><span>Sl</span><span>No.</span></div>
                    <div class="sl-val">${appId}</div>
                </div>
                <div class="header-text-center">
                    <div class="hdr-arabic">الكلية الأنورية العربية</div>
                    <div class="hdr-english">ANWARIYYA ARABIC COLLEGE, POTTACHIRA</div>
                    <div class="hdr-address">MUEENABAD, BEEVIPADI, NELLAYA (P.O), PALAKKAD (DIST), KERALA – PIN : 679 335,</div>
                    <div class="hdr-contact">E-mail : anwariyya300@gmail.com &nbsp;&nbsp; Web : www.anwariyya.in &nbsp;&nbsp; Ph : 0466 - 2288 178, 9961 388 178</div>
                </div>
                <div class="header-logo-right">
                    <img src="assets/images/image.png" alt="College Crest" onerror="this.src='/assets/images/image.png'">
                </div>
            </div>
            <div class="official-header-divider"></div>

            <div class="title-photo-row">
                <div style="width:78px; flex-shrink:0;"></div>
                <div class="form-title-wrap">
                    <div class="form-title-box">പ്രവേശന അപേക്ഷാ ഫോറം (ADMISSION FORM)</div>
                </div>
                <div class="photo-frame">
                    ${app.photo ? `<img src="${app.photo}" alt="Photo">` : 'AFFIX RECENT<br>PASSPORT SIZE<br>PHOTO'}
                </div>
            </div>

            <div class="form-rows-container">
                <div class="form-row"><span class="form-label">വിദ്യാർത്ഥിയുടെ പേര് (Name)</span><span class="form-colon">:</span><span class="form-val">${app.name || app.admName || '-'}</span></div>
                <div class="form-row"><span class="form-label">ചേരാൻ ആഗ്രഹിക്കുന്ന കോഴ്‌സ് (Course)</span><span class="form-colon">:</span><span class="form-val">${app.course || app.admCourse || 'General Admission'}</span></div>
                <div class="form-row"><span class="form-label">പിതാവിന്റെ പേരും ജോലിയും</span><span class="form-colon">:</span><span class="form-val">${app.fatherName || '-'}${app.fatherOccupation ? ' (' + app.fatherOccupation + ')' : ''}</span></div>
                <div class="form-row"><span class="form-label">മാതാവിന്റെ പേര് (Mother's Name)</span><span class="form-colon">:</span><span class="form-val">${app.motherName || '-'}</span></div>
                <div class="form-row"><span class="form-label">വീട്ടുപേരും മേൽവിലാസവും (Address)</span><span class="form-colon">:</span><span class="form-val">${app.houseName ? app.houseName + ', ' : ''}${app.address || '-'}${app.pincode ? ' – PIN : ' + app.pincode : ''}</span></div>
                <div class="form-row"><span class="form-label">ബന്ധപ്പെടാനുള്ള ഫോൺ നമ്പർ</span><span class="form-colon">:</span><span class="form-val">${app.phone || app.admPhone || '-'}${app.email ? ' &nbsp;|&nbsp; Email: ' + app.email : ''}</span></div>
                <div class="form-row"><span class="form-label">ജനന തിയ്യതി &amp; വയസ്സ് (DOB / Age)</span><span class="form-colon">:</span><span class="form-val">${app.dob || '-'}${app.age ? ' (' + app.age + ' yrs)' : ''}</span></div>
                <div class="form-row"><span class="form-label">ആധാർ നമ്പർ (Aadhar No)</span><span class="form-colon">:</span><span class="form-val">${app.aadhar || '-'}</span></div>
                <div class="form-row"><span class="form-label">മദ്രസ പഠനം (Class 5 / 7)</span><span class="form-colon">:</span><span class="form-val">${[app.madrasa5Name || app.madrasaName ? '5th: ' + (app.madrasa5Name || app.madrasaName) + (app.madrasa5Mark ? ' (' + app.madrasa5Mark + ')' : '') : '', app.madrasa7Name ? '7th: ' + app.madrasa7Name + (app.madrasa7Mark ? ' (' + app.madrasa7Mark + ')' : '') : ''].filter(Boolean).join(' | ') || '-'}</span></div>
                <div class="form-row"><span class="form-label">സ്കൂൾ പഠനം (School)</span><span class="form-colon">:</span><span class="form-val">${app.schoolName || app.physicalEducation || '-'}</span></div>
                ${(app.darsName || app.usthathName || app.learnedKithabs) ? `
                <div class="form-row"><span class="form-label">ദർസ് &amp; ഉസ്താദിന്റെ പേര്</span><span class="form-colon">:</span><span class="form-val">${app.darsName || '-'}${app.usthathName ? ' — Usthath: ' + app.usthathName : ''}</span></div>
                <div class="form-row"><span class="form-label">ഓതിയ കിത്താബുകൾ</span><span class="form-colon">:</span><span class="form-val">${app.learnedKithabs || '-'}</span></div>` : ''}
            </div>
        </div>

        <div>
            <div class="dec-title-wrap"><div class="dec-title-box">സത്യപ്രസ്താവന (DECLARATION)</div></div>
            <p class="undertaking-text">
                കോളേജിന്റെ എല്ലാ നിയമങ്ങളും ചട്ടങ്ങളും അനുസരിച്ച് പ്രവർത്തിക്കുവാൻ ഞാൻ സന്നദ്ധനാണെന്നും, മേൽ കാണിച്ച വിവരങ്ങളെല്ലാം സത്യമാണെന്നും ഞാൻ ഇതിനാൽ സാക്ഷ്യപ്പെടുത്തുന്നു.
            </p>
            ${(currentAdmissionFee && currentAdmissionFee !== '0') ? `<div style="border:1px dashed #105321; background:#f8faf9; padding:5px 9px; margin:6px 0 8px 0; font-size:10.5px; line-height:1.4; color:#111;">
                <strong>Admission Fee: ₹${currentAdmissionFee}</strong> — സൈറ്റിൽ ഓൺലൈൻ പേയ്‌മെന്റ് സൗകര്യം ഇല്ലാത്തതിനാൽ അഡ്മിഷൻ ഫീസ് (₹${currentAdmissionFee}) കോളേജ് ഓഫീസിൽ / ഇന്റർവ്യൂ സമയത്ത് നേരിട്ട് അടക്കേണ്ടതാണ്. <strong>ഈ ഫോം പ്രിന്റ് എടുത്ത് കോളേജ് ഓഫീസിൽ ഏൽപ്പിക്കേണ്ടതാണ്.</strong>
            </div>` : `<div style="border:1px dashed #105321; background:#f8faf9; padding:5px 9px; margin:6px 0 8px 0; font-size:10.5px; line-height:1.4; color:#111;">
                <strong>Note:</strong> ഈ ഫോം പ്രിന്റ് എടുത്ത് കോളേജ് ഓഫീസിൽ / ഇന്റർവ്യൂ സമയത്ത് നേരിട്ട് ഏൽപ്പിക്കേണ്ടതാണ്.
            </div>`}
            <div class="sig-row">
                <div style="flex:1; display:flex; align-items:flex-end;"><span>തിയ്യതി :</span><span class="sig-val">${app.date || app.admDate || ''}</span></div>
                <div style="flex:1.4; display:flex; align-items:flex-end; justify-content:center;"><span>അപേക്ഷകന്റെ പേര്:</span><span class="sig-val">${app.name || app.admName || ''}</span></div>
                <div style="flex:1; display:flex; align-items:flex-end; justify-content:flex-end;"><span>ഒപ്പ്:</span><span class="sig-val" style="width:95px;"></span></div>
            </div>
            <div class="office-divider"><span class="office-divider-line"></span><span class="office-divider-text">(For Office Use)</span><span class="office-divider-line"></span></div>
            <div class="office-row">
                <div class="office-col">Application Status : <span class="office-val">${status}</span></div>
                <div class="office-col">Signature of Principal : <span class="office-val"></span></div>
            </div>
        </div >
    </div >
</body >
</html > `;

            try {
                const safeId = String(appId || 'ADM').replace(/[^a-zA-Z0-9_-]/g, '_');
                const blob = new Blob([docHTML], { type: 'text/html;charset=utf-8' });
                const blobUrl = URL.createObjectURL(blob);
                const dlLink = document.createElement('a');
                dlLink.href = blobUrl;
                dlLink.download = `Anwariyya_Admission_${safeId}.html`;
                document.body.appendChild(dlLink);
                dlLink.click();
                document.body.removeChild(dlLink);
                setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
            } catch (dlErr) {
                console.warn('Auto-download failed:', dlErr);
            }

            try {
                const printWindow = window.open('', '_blank', 'height=800,width=900');
                if (printWindow) {
                    printWindow.document.write(docHTML);
                    printWindow.document.close();
                    printWindow.focus();
                    setTimeout(function () {
                        printWindow.print();
                    }, 400);
                }
            } catch (printErr) {
                console.warn('Auto-print popup blocked:', printErr);
            }
        };

        // Auto fill current date
        const admDate = document.getElementById('admDate');
        if (admDate) {
            admDate.value = new Date().toISOString().split('T')[0];
        }

        // Auto calculate age
        const admDOB = document.getElementById('admDOB');
        const admAge = document.getElementById('admAge');
        if (admDOB && admAge) {
            admDOB.addEventListener('change', function () {
                const dob = new Date(this.value);
                const today = new Date();
                let age = today.getFullYear() - dob.getFullYear();
                const m = today.getMonth() - dob.getMonth();
                if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
                    age--;
                }
                admAge.value = age > 0 ? age : 0;
            });
        }

        // --- Dynamic Unified Course / Form Adaptation (Driven by Course Dropdown) ---
        window.setAdmissionCourseType = function (type) {
            const isMuthawal = (type === 'Muthawal' || String(type || '').toLowerCase().includes('muthaw'));

            // Update Step 2 Stepper indicator & section headers
            const step2TitleEl = document.querySelector('.step-item[data-step="2"] .step-title');
            const step2HeaderEl = document.getElementById('step2TitleText');
            if (step2TitleEl) {
                step2TitleEl.innerHTML = isMuthawal
                    ? '2. Previous Dars<br><span class="malayalam-font small">(മുൻപഠനം)</span>'
                    : '2. Madrasa<br><span class="malayalam-font small">(മദ്രസ)</span>';
            }
            if (step2HeaderEl) {
                step2HeaderEl.innerHTML = isMuthawal
                    ? 'Previous Education & Dars Details <span class="malayalam-font text-muted fs-6 fw-normal ms-2">(മുൻപഠനം / കിതാബുകൾ)</span>'
                    : 'Madrasa Education <span class="malayalam-font text-muted fs-6 fw-normal ms-2">(മദ്രസാ പഠനം)</span>';
            }

            // Step 2 Blocks & Required attributes
            const madrasaDetailsBlock = document.getElementById('madrasaDetailsBlock');
            const muthawalDarsBlock = document.getElementById('muthawalDarsBlock');
            if (madrasaDetailsBlock) {
                madrasaDetailsBlock.style.display = isMuthawal ? 'none' : 'block';
                madrasaDetailsBlock.querySelectorAll('input').forEach(input => {
                    if (isMuthawal) input.removeAttribute('required');
                    else input.setAttribute('required', 'required');
                });
            }
            if (muthawalDarsBlock) {
                muthawalDarsBlock.style.display = isMuthawal ? 'block' : 'none';
                muthawalDarsBlock.querySelectorAll('input').forEach(input => {
                    if (isMuthawal) input.setAttribute('required', 'required');
                    else input.removeAttribute('required');
                });
            }

            // Step 3 Secular / Physical Edu for Muthawal
            const admPhysicalEduGroup = document.getElementById('admPhysicalEduGroup');
            const admPhysicalEdu = document.getElementById('admPhysicalEdu');
            if (admPhysicalEduGroup) {
                admPhysicalEduGroup.style.display = isMuthawal ? 'block' : 'none';
            }
            if (admPhysicalEdu) {
                if (isMuthawal) admPhysicalEdu.setAttribute('required', 'required');
                else admPhysicalEdu.removeAttribute('required');
            }
        };

        const admCourseSelectEl = document.getElementById('admCourse');
        if (admCourseSelectEl) {
            admCourseSelectEl.addEventListener('change', function () {
                const isMuthawal = String(this.value || '').toLowerCase().includes('muthaw');
                window.setAdmissionCourseType(isMuthawal ? 'Muthawal' : 'General');
            });
        }

        // Check URL parameter to pre-select course if provided (e.g. ?course=muthawal)
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const reqCourse = urlParams.get('course') || urlParams.get('type') || '';
            if (reqCourse.toLowerCase().includes('muthaw')) {
                if (admCourseSelectEl) admCourseSelectEl.value = 'Muthawal';
                window.setAdmissionCourseType('Muthawal');
            } else {
                window.setAdmissionCourseType('General');
            }
        } catch (e) {
            console.warn('URL params course check failed:', e);
        }

        // --- Multi-step Form Stepper Logic ---
        let currentStep = 1;
        const totalSteps = 4;

        window.goToStep = function (step) {
            if (step > currentStep) {
                // Validate current step fields first before moving forward
                if (!validateStepPane(currentStep)) return;
            }
            showStep(step);
        };

        window.nextStep = function () {
            if (validateStepPane(currentStep)) {
                if (currentStep < totalSteps) {
                    showStep(currentStep + 1);
                }
            }
        };

        window.prevStep = function () {
            if (currentStep > 1) {
                showStep(currentStep - 1);
            }
        };

        function validateStepPane(stepIndex) {
            const pane = document.querySelector(`.form-step-pane[data-step="${stepIndex}"]`);
            if (!pane) return true;
            const requiredInputs = pane.querySelectorAll('[required]');
            for (let input of requiredInputs) {
                if (!input.checkValidity()) {
                    input.reportValidity();
                    return false;
                }
            }
            return true;
        }

        function updateDeclarationNames() {
            const sName = document.getElementById('admFullName')?.value.trim() || '<student name>';
            const fName = document.getElementById('admFatherName')?.value.trim() || '<fathers name>';
            const declS = document.getElementById('declStudentName');
            const declF = document.getElementById('declFatherName');
            if (declS) declS.textContent = sName;
            if (declF) declF.textContent = fName;
        }
        document.getElementById('admFullName')?.addEventListener('input', updateDeclarationNames);
        document.getElementById('admFatherName')?.addEventListener('input', updateDeclarationNames);

        // 10-column Phone Digit Grid Sync
        const admPhoneHidden = document.getElementById('admPhone');
        const admPhoneDigits = Array.from(document.querySelectorAll('#admPhoneGrid .adm-phone-digit'));
        function syncPhoneDigitsToHidden() {
            if (!admPhoneHidden || !admPhoneDigits.length) return;
            admPhoneHidden.value = admPhoneDigits.map(d => d.value.replace(/\D/g, '')).join('');
        }
        function syncHiddenToPhoneDigits() {
            if (!admPhoneHidden || !admPhoneDigits.length) return;
            const digits = (admPhoneHidden.value || '').replace(/\D/g, '').slice(-10);
            admPhoneDigits.forEach((box, idx) => {
                box.value = digits[idx] || '';
            });
        }
        admPhoneDigits.forEach((box, idx) => {
            box.addEventListener('input', function () {
                const clean = this.value.replace(/\D/g, '');
                if (clean.length > 1) {
                    const chars = clean.slice(0, 10 - idx).split('');
                    chars.forEach((ch, offset) => {
                        if (admPhoneDigits[idx + offset]) admPhoneDigits[idx + offset].value = ch;
                    });
                    const nextIdx = Math.min(idx + chars.length, admPhoneDigits.length - 1);
                    admPhoneDigits[nextIdx]?.focus();
                } else {
                    this.value = clean;
                    if (clean && idx < admPhoneDigits.length - 1) {
                        admPhoneDigits[idx + 1].focus();
                    }
                }
                syncPhoneDigitsToHidden();
            });
            box.addEventListener('keydown', function (e) {
                if (e.key === 'Backspace' && !this.value && idx > 0) {
                    admPhoneDigits[idx - 1].value = '';
                    admPhoneDigits[idx - 1].focus();
                    syncPhoneDigitsToHidden();
                } else if (e.key === 'ArrowLeft' && idx > 0) {
                    admPhoneDigits[idx - 1].focus();
                } else if (e.key === 'ArrowRight' && idx < admPhoneDigits.length - 1) {
                    admPhoneDigits[idx + 1].focus();
                }
            });
            box.addEventListener('paste', function (e) {
                e.preventDefault();
                const pasted = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(-10);
                pasted.split('').forEach((ch, offset) => {
                    if (admPhoneDigits[offset]) admPhoneDigits[offset].value = ch;
                });
                const nextIdx = Math.min(pasted.length, admPhoneDigits.length - 1);
                admPhoneDigits[nextIdx]?.focus();
                syncPhoneDigitsToHidden();
            });
        });

        const declCheckbox1 = document.getElementById('declaration');
        const declCheckbox2 = document.getElementById('declarationConduct');
        const admSubmitBtn = document.getElementById('admSubmitBtn') || admissionForm.querySelector('button[type="submit"]');
        function updateSubmitButtonState() {
            if (!admSubmitBtn) return;
            const bothChecked = Boolean(declCheckbox1?.checked && declCheckbox2?.checked);
            admSubmitBtn.disabled = !bothChecked;
        }
        declCheckbox1?.addEventListener('change', updateSubmitButtonState);
        declCheckbox2?.addEventListener('change', updateSubmitButtonState);
        admissionForm.addEventListener('reset', () => setTimeout(updateSubmitButtonState, 0));
        updateSubmitButtonState();

        const ADMISSION_DRAFT_KEY = 'anwariyya_admission_draft';
        let isRestoringDraft = false;

        function saveAdmissionDraft() {
            if (isRestoringDraft) return;
            try {
                const fields = {};
                admissionForm.querySelectorAll('input, select, textarea').forEach(el => {
                    if (!el.id || el.type === 'file') return;
                    if (el.type === 'checkbox' || el.type === 'radio') {
                        fields[el.id] = el.checked;
                    } else {
                        fields[el.id] = el.value;
                    }
                });
                localStorage.setItem(ADMISSION_DRAFT_KEY, JSON.stringify({
                    step: currentStep,
                    fields
                }));
            } catch (err) {
                console.warn('Could not save admission draft:', err);
            }
        }

        function showStep(stepIndex, skipScroll = false) {
            currentStep = stepIndex;
            updateDeclarationNames();
            updateSubmitButtonState();
            saveAdmissionDraft();

            // Show target step pane, hide others
            const panes = document.querySelectorAll('.form-step-pane');
            panes.forEach(pane => {
                if (parseInt(pane.getAttribute('data-step')) === stepIndex) {
                    pane.classList.add('active');
                } else {
                    pane.classList.remove('active');
                }
            });

            // Update stepper indicator circles & progress bar
            const stepItems = document.querySelectorAll('.step-item');
            stepItems.forEach(item => {
                const itemStep = parseInt(item.getAttribute('data-step'));
                if (itemStep === stepIndex) {
                    item.classList.add('active');
                    item.classList.remove('completed');
                } else if (itemStep < stepIndex) {
                    item.classList.remove('active');
                    item.classList.add('completed');
                } else {
                    item.classList.remove('active', 'completed');
                }
            });

            const progressBar = document.querySelector('.admission-stepper-progress');
            if (progressBar) {
                const progressPercentage = ((stepIndex - 1) / (totalSteps - 1)) * 80;
                progressBar.style.width = `${progressPercentage}% `;
            }

            // Scroll smoothly to form container top
            if (!skipScroll) {
                const formCard = document.getElementById('admissionFormCard');
                if (formCard) {
                    formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        }

        function restoreAdmissionDraft() {
            try {
                const raw = localStorage.getItem(ADMISSION_DRAFT_KEY);
                if (!raw) return;
                const draft = JSON.parse(raw);
                if (!draft || typeof draft !== 'object') return;

                isRestoringDraft = true;
                if (draft.fields && typeof draft.fields === 'object') {
                    Object.keys(draft.fields).forEach(id => {
                        const el = document.getElementById(id);
                        if (!el || el.type === 'file') return;
                        if (el.type === 'checkbox' || el.type === 'radio') {
                            el.checked = Boolean(draft.fields[id]);
                        } else if (draft.fields[id] !== undefined && draft.fields[id] !== null) {
                            el.value = draft.fields[id];
                        }
                    });
                }

                if (admCourseSelectEl && admCourseSelectEl.value) {
                    const isMuthawal = String(admCourseSelectEl.value || '').toLowerCase().includes('muthaw');
                    window.setAdmissionCourseType(isMuthawal ? 'Muthawal' : 'General');
                }
                syncHiddenToPhoneDigits();

                const savedStep = parseInt(draft.step, 10);
                isRestoringDraft = false;
                if (savedStep >= 1 && savedStep <= totalSteps) {
                    showStep(savedStep, true);
                } else {
                    updateDeclarationNames();
                    updateSubmitButtonState();
                }
            } catch (err) {
                isRestoringDraft = false;
                console.warn('Could not restore admission draft:', err);
            }
        }

        admissionForm.addEventListener('input', saveAdmissionDraft);
        admissionForm.addEventListener('change', saveAdmissionDraft);
        restoreAdmissionDraft();

        // Photo Upload Live Preview
        const admPhotoInput = document.getElementById('admPhoto');
        const admPhotoPreview = document.getElementById('admPhotoPreview');
        const photoPreviewContainer = document.getElementById('photoPreviewContainer');

        if (admPhotoInput && admPhotoPreview) {
            admPhotoInput.addEventListener('change', function () {
                if (this.files && this.files[0]) {
                    const reader = new FileReader();
                    reader.onload = function (e) {
                        admPhotoPreview.src = e.target.result;
                        admPhotoPreview.style.display = 'block';
                        if (photoPreviewContainer) photoPreviewContainer.style.display = 'block';
                        const ph = document.getElementById('photoPlaceholderContent');
                        if (ph) ph.style.display = 'none';
                    };
                    reader.readAsDataURL(this.files[0]);
                }
            });
        }


        admissionForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            for (let s = 1; s <= totalSteps; s++) {
                const pane = document.querySelector(`.form-step-pane[data-step="${s}"]`);
                if (!pane) continue;
                const requiredInputs = pane.querySelectorAll('input[required], select[required], textarea[required]');
                for (let input of requiredInputs) {
                    const hiddenParent = input.closest('#madrasaDetailsBlock, #muthawalDarsBlock, #admPhysicalEduGroup');
                    if (hiddenParent && hiddenParent.style.display === 'none') continue;
                    if (!input.checkValidity()) {
                        if (currentStep !== s) showStep(s, true);
                        window.showSnackbar(`Please complete all required fields in Step ${s}.`);
                        setTimeout(() => {
                            input.focus({ preventScroll: false });
                            input.reportValidity();
                        }, 80);
                        return;
                    }
                }
            }

            const submitBtn = admissionForm.querySelector('button[type="submit"]') || admissionForm.querySelector('input[type="submit"]');
            const originalBtnText = submitBtn ? submitBtn.innerText || submitBtn.value : 'Submit';
            if (submitBtn) {
                submitBtn.disabled = true;
                if (submitBtn.innerText) submitBtn.innerText = 'Submitting...';
                else submitBtn.value = 'Submitting...';
            }

            let printAppObj = {};
            try {
                const formData = new FormData();
                const dateApplied = document.getElementById('admDate') ? document.getElementById('admDate').value : new Date().toISOString().split('T')[0];

                // Build a detailed object for the print preview and backend consumption
                printAppObj = {
                    name: document.getElementById('admFullName') ? document.getElementById('admFullName').value : '',
                    course: document.getElementById('admCourse') ? document.getElementById('admCourse').value : '',
                    muthawalCategory: document.getElementById('admMuthawalCategory') ? document.getElementById('admMuthawalCategory').value : '',
                    muthawalTrack: document.getElementById('admMuthawalTrack') ? document.getElementById('admMuthawalTrack').value : '',
                    interviewStatus: (document.getElementById('admMuthawalCategory')?.value === 'Internal D3' ? 'Exempted (D3 Direct)' : 'Pending Interview'),
                    houseName: document.getElementById('admHouseName') ? document.getElementById('admHouseName').value : '',
                    fatherName: document.getElementById('admFatherName') ? document.getElementById('admFatherName').value : '',
                    fatherOccupation: document.getElementById('admFatherOccupation') ? document.getElementById('admFatherOccupation').value : '',
                    motherName: document.getElementById('admMotherName') ? document.getElementById('admMotherName').value : '',
                    address: document.getElementById('admAddress') ? document.getElementById('admAddress').value : '',
                    pincode: document.getElementById('admPincode') ? document.getElementById('admPincode').value : '',
                    phone: document.getElementById('admPhone') ? document.getElementById('admPhone').value : '',
                    email: document.getElementById('admEmail') ? document.getElementById('admEmail').value : '',
                    dob: document.getElementById('admDOB') ? document.getElementById('admDOB').value : '',
                    age: document.getElementById('admAge') ? document.getElementById('admAge').value : '',
                    aadhar: document.getElementById('admAadhar') ? document.getElementById('admAadhar').value : '',
                    madrasa5Name: document.getElementById('admMadrasa5Name') ? document.getElementById('admMadrasa5Name').value : '',
                    madrasa5RegNo: document.getElementById('admMadrasa5RegNo') ? document.getElementById('admMadrasa5RegNo').value : '',
                    madrasa5Mark: document.getElementById('admMadrasa5Mark') ? document.getElementById('admMadrasa5Mark').value : '',
                    madrasa5Year: document.getElementById('admMadrasa5Year') ? document.getElementById('admMadrasa5Year').value : '',
                    madrasa7Name: document.getElementById('admMadrasa7Name') ? document.getElementById('admMadrasa7Name').value : '',
                    madrasa7RegNo: document.getElementById('admMadrasa7RegNo') ? document.getElementById('admMadrasa7RegNo').value : '',
                    madrasa7Mark: document.getElementById('admMadrasa7Mark') ? document.getElementById('admMadrasa7Mark').value : '',
                    madrasa7Year: document.getElementById('admMadrasa7Year') ? document.getElementById('admMadrasa7Year').value : '',
                    schoolName: document.getElementById('admSchool') ? document.getElementById('admSchool').value : '',
                    darsName: document.getElementById('admDarsName') ? document.getElementById('admDarsName').value : '',
                    usthathName: document.getElementById('admUsthathName') ? document.getElementById('admUsthathName').value : '',
                    learnedKithabs: document.getElementById('admKithabs') ? document.getElementById('admKithabs').value : '',
                    physicalEducation: document.getElementById('admPhysicalEdu') ? document.getElementById('admPhysicalEdu').value : '',
                    date: dateApplied,
                    status: 'Pending Review'
                };

                // Append text data to FormData payload
                Object.keys(printAppObj).forEach(key => formData.append(key, printAppObj[key]));

                // Append file properly if it exists
                const photoInput = document.getElementById('admPhoto');
                if (photoInput && photoInput.files && photoInput.files[0]) {
                    formData.append('admPhoto', photoInput.files[0]);
                }

                // Make request to the Node.js server
                const response = await fetch(getApiUrl('/api/admission'), {
                    method: 'POST',
                    body: formData // The browser automatically adds correct multipart boundaries
                });

                const result = await response.json();

                if (result.success) {
                    printAppObj.appId = result.applicationId;

                    const broadcastNewAdmission = (appData) => {
                        try {
                            const payload = {
                                type: 'NEW_ADMISSION',
                                applicationId: appData.applicationId || appData.appId || '',
                                name: appData.name || 'New Applicant',
                                course: appData.course || 'Admissions',
                                phone: appData.phone || '',
                                date: appData.date || new Date().toISOString().split('T')[0],
                                timestamp: Date.now()
                            };
                            localStorage.setItem('anwariyya_new_admission_alert', JSON.stringify(payload));
                            if (typeof BroadcastChannel !== 'undefined') {
                                const bc = new BroadcastChannel('anwariyya_notifications');
                                bc.postMessage(payload);
                                setTimeout(() => { try { bc.close(); } catch (e) { } }, 500);
                            }
                        } catch (e) {
                            console.warn('Could not broadcast admission notification:', e);
                        }
                    };

                    const processAndSave = (photoData = '') => {
                        printAppObj.photo = photoData;
                        printAppObj.applicationId = result.applicationId;
                        printAppObj.appId = result.applicationId;

                        let localDB = JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
                        if (!localDB.some(x => (x.applicationId || x.appId) === result.applicationId)) {
                            localDB.push(printAppObj);
                            localStorage.setItem('anwariyya_admissions_db', JSON.stringify(localDB));
                        }

                        broadcastNewAdmission(printAppObj);

                        window.showSnackbar(`Application Submitted! App ID: ${result.applicationId} — Form downloaded for office submission.`);
                        printStudentApplication(printAppObj);
                        alert(`Application Submitted Successfully!\nYour Application ID is: ${result.applicationId} \n\nYour Admission Form has been downloaded automatically.\nPlease print and submit this form at the college office.`);

                        admissionForm.reset();
                        localStorage.removeItem(ADMISSION_DRAFT_KEY);
                        if (document.getElementById('admDate')) document.getElementById('admDate').value = new Date().toISOString().split('T')[0];
                        showStep(1, true);
                    };

                    if (photoInput && photoInput.files && photoInput.files[0]) {
                        const reader = new FileReader();
                        reader.onload = function (e) { processAndSave(e.target.result); };
                        reader.readAsDataURL(photoInput.files[0]);
                    } else {
                        processAndSave();
                    }
                } else {
                    window.showSnackbar(`Submission failed: ${result.message} `);
                }
            } catch (error) {
                console.error("Admission form submission error:", error);
                // Fallback: Generate local Application ID and save locally if network request fails
                const localAppId = 'ADM-' + Math.floor(1000 + Math.random() * 9000);
                printAppObj.applicationId = localAppId;
                printAppObj.appId = localAppId;

                const broadcastNewAdmission = (appData) => {
                    try {
                        const payload = {
                            type: 'NEW_ADMISSION',
                            applicationId: appData.applicationId || appData.appId || '',
                            name: appData.name || 'New Applicant',
                            course: appData.course || 'Admissions',
                            phone: appData.phone || '',
                            date: appData.date || new Date().toISOString().split('T')[0],
                            timestamp: Date.now()
                        };
                        localStorage.setItem('anwariyya_new_admission_alert', JSON.stringify(payload));
                        if (typeof BroadcastChannel !== 'undefined') {
                            const bc = new BroadcastChannel('anwariyya_notifications');
                            bc.postMessage(payload);
                            setTimeout(() => { try { bc.close(); } catch (e) { } }, 500);
                        }
                    } catch (e) {
                        console.warn('Could not broadcast admission notification:', e);
                    }
                };

                const saveLocalFallback = (photoData = '') => {
                    printAppObj.photo = photoData;
                    let localDB = JSON.parse(localStorage.getItem('anwariyya_admissions_db')) || [];
                    localDB.push(printAppObj);
                    localStorage.setItem('anwariyya_admissions_db', JSON.stringify(localDB));

                    broadcastNewAdmission(printAppObj);

                    window.showSnackbar(`Application Submitted! App ID: ${localAppId} — Form downloaded for office submission.`);
                    printStudentApplication(printAppObj);
                    alert(`Application Submitted Successfully!\nYour Application ID is: ${localAppId} \n\nYour Admission Form has been downloaded automatically.\nPlease print and submit this form at the college office.`);
                    admissionForm.reset();
                    localStorage.removeItem(ADMISSION_DRAFT_KEY);
                    if (document.getElementById('admDate')) document.getElementById('admDate').value = new Date().toISOString().split('T')[0];
                    showStep(1, true);
                };

                const photoInput = document.getElementById('admPhoto');
                if (photoInput && photoInput.files && photoInput.files[0]) {
                    const reader = new FileReader();
                    reader.onload = function (e) { saveLocalFallback(e.target.result); };
                    reader.readAsDataURL(photoInput.files[0]);
                } else {
                    saveLocalFallback();
                }
            } finally {
                if (submitBtn) {
                    if (submitBtn.innerText) submitBtn.innerText = originalBtnText;
                    else submitBtn.value = originalBtnText;
                    updateSubmitButtonState();
                }
            }
        });
    }

    // Check Admission Status Logic
    const checkStatusBtn = document.getElementById('checkStatusBtn');
    if (checkStatusBtn) {
        checkStatusBtn.addEventListener('click', async function () {
            const phoneEl = document.getElementById('statusPhoneInput');
            const dobEl = document.getElementById('statusDobInput');
            const appIdEl = document.getElementById('admissionStatusInput');
            const resultDiv = document.getElementById('admissionStatusResult');

            const phone = phoneEl ? phoneEl.value.trim() : '';
            const dob = dobEl ? dobEl.value.trim() : '';
            const appId = appIdEl ? appIdEl.value.trim() : '';

            if (!phone && !appId) {
                resultDiv.style.display = 'block';
                resultDiv.className = 'alert alert-warning';
                resultDiv.innerText = 'Please enter your registered Phone Number or Application ID.';
                return;
            }

            let url = `/ api / admission - status ? phone = ${encodeURIComponent(phone)}& dob=${encodeURIComponent(dob)}& id=${encodeURIComponent(appId)} `;

            try {
                const response = await fetch(getApiUrl(url));
                const result = await response.json();

                if (result.success) {
                    let badgeClass = 'bg-warning text-dark';
                    if (result.status === 'Approved') badgeClass = 'bg-success';
                    else if (result.status === 'Rejected') badgeClass = 'bg-danger';

                    resultDiv.className = 'alert alert-success border-0 shadow-sm';
                    resultDiv.innerHTML = `
    < div class="fw-bold mb-1 fs-5" > <i class="bi bi-person-badge me-2 text-success"></i>${result.applicantName || 'Applicant'}</div >
                        <div class="small mb-2 text-secondary"><strong>Application ID:</strong> ${result.applicationId} | <strong>Course:</strong> ${result.course}</div>
                        <div class="mb-0"><strong>Status:</strong> <span class="badge ${badgeClass} px-3 py-1 fs-6">${result.status}</span></div>
`;
                } else {
                    resultDiv.className = 'alert alert-danger border-0 shadow-sm';
                    resultDiv.innerHTML = `< i class="bi bi-exclamation-triangle me-2" ></i > ${result.message || 'Application not found.'} `;
                }
            } catch (err) {
                resultDiv.className = 'alert alert-danger border-0 shadow-sm';
                resultDiv.innerHTML = 'Unable to check status. Check network connection.';
            }
            resultDiv.style.display = 'block';
        });
    }

    // Global Handler: Dynamically Create & Handle User Edit Admission Modal
    window.currentCheckedAdmission = null;

    function openUserEditAdmissionModal(adm) {
        if (!adm) return;
        window.currentCheckedAdmission = adm;

        let modalEl = document.getElementById('userEditAdmissionModal');
        if (!modalEl) {
            modalEl = document.createElement('div');
            modalEl.id = 'userEditAdmissionModal';
            modalEl.className = 'modal fade';
            modalEl.tabIndex = -1;
            modalEl.setAttribute('aria-labelledby', 'userEditAdmissionModalLabel');
            modalEl.setAttribute('aria-hidden', 'true');
            modalEl.innerHTML = `
    < div class="modal-dialog modal-dialog-centered modal-lg" >
        <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden">
            <div class="modal-header bg-success text-white p-4">
                <h5 class="modal-title fw-bold" id="userEditAdmissionModalLabel">
                    <i class="bi bi-pencil-square me-2"></i>Edit Admission Application Details
                </h5>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <form id="userEditAdmissionForm">
                <div class="modal-body p-4">
                    <div class="alert alert-info py-2 small mb-3">
                        <strong>Application ID:</strong> <span id="userEditAppIdBadge" class="badge bg-dark ms-1"></span>
                    </div>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Full Name *</label>
                            <input type="text" class="form-control" id="userEditFullName" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">House Name</label>
                            <input type="text" class="form-control" id="userEditHouseName">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Father's Name *</label>
                            <input type="text" class="form-control" id="userEditFatherName" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Father's Occupation</label>
                            <input type="text" class="form-control" id="userEditFatherOccupation">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Mother's Name</label>
                            <input type="text" class="form-control" id="userEditMotherName">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Phone / Mobile Number *</label>
                            <input type="tel" class="form-control" id="userEditPhone" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Date of Birth *</label>
                            <input type="date" class="form-control" id="userEditDob" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Course / Class *</label>
                            <select class="form-select" id="userEditCourse" required>
                                <option value="Hifz">Hifz</option>
                                <option value="Shareeath">Shareeath - General</option>
                                <option value="Shareeath - Year 1">Year 1 (School 8th)</option>
                                <option value="Shareeath - Year 2">Year 2 (School 9th)</option>
                                <option value="Shareeath - Year 3">Year 3 (School 10th / SSLC)</option>
                                <option value="Shareeath - Year 4">Year 4 (Plus One / +1)</option>
                                <option value="Shareeath - Year 5">Year 5 (Plus Two / +2)</option>
                                <option value="Shareeath - Year 6">Year 6 (Degree 1 / D1)</option>
                                <option value="Shareeath - Year 7">Year 7 (Degree 2 / D2)</option>
                                <option value="Shareeath - Year 8">Year 8 (Mukhthasar)</option>
                                <option value="Muthawal - Year 9">Year 9 (Muthawal 1)</option>
                                <option value="Muthawal - Year 10">Year 10 (Muthawal Final)</option>
                            </select>
                        </div>
                        <div class="col-12">
                            <label class="form-label fw-semibold">Permanent Address *</label>
                            <textarea class="form-control" id="userEditAddress" rows="2" required></textarea>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Pincode</label>
                            <input type="text" class="form-control" id="userEditPincode">
                        </div>
                        <div class="col-md-6">
                            <label class="form-label fw-semibold">Place / Town</label>
                            <input type="text" class="form-control" id="userEditPlace">
                        </div>
                    </div>
                </div>
                <div class="modal-footer bg-light px-4 py-3">
                    <button type="button" class="btn btn-outline-secondary rounded-pill px-4" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" class="btn btn-emerald rounded-pill px-4 fw-bold">
                        <i class="bi bi-check-circle me-1"></i> Save & Update Application
                    </button>
                </div>
            </form>
        </div>
                </div >
    `;
            document.body.appendChild(modalEl);

            const form = document.getElementById('userEditAdmissionForm');
            form.addEventListener('submit', async function (e) {
                e.preventDefault();
                const payload = {
                    applicationId: adm.applicationId || adm.appId,
                    name: document.getElementById('userEditFullName').value.trim(),
                    admName: document.getElementById('userEditFullName').value.trim(),
                    houseName: document.getElementById('userEditHouseName').value.trim(),
                    fatherName: document.getElementById('userEditFatherName').value.trim(),
                    fatherOccupation: document.getElementById('userEditFatherOccupation').value.trim(),
                    motherName: document.getElementById('userEditMotherName').value.trim(),
                    phone: document.getElementById('userEditPhone').value.trim(),
                    dob: document.getElementById('userEditDob').value.trim(),
                    course: document.getElementById('userEditCourse').value,
                    admCourse: document.getElementById('userEditCourse').value,
                    address: document.getElementById('userEditAddress').value.trim(),
                    pincode: document.getElementById('userEditPincode').value.trim(),
                    place: document.getElementById('userEditPlace').value.trim()
                };

                try {
                    if (window.showPageLoader) window.showPageLoader();
                    const res = await fetch(getApiUrl('/api/admission-update'), {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    const data = await res.json();
                    if (window.hidePageLoader) window.hidePageLoader();

                    if (data.success) {
                        if (window.showSnackbar) window.showSnackbar('Application updated successfully!');
                        const modalInst = bootstrap.Modal.getInstance(modalEl);
                        if (modalInst) modalInst.hide();

                        // Update status Phone / DOB input and re-trigger checkStatusBtn
                        const phoneEl = document.getElementById('statusPhoneInput');
                        if (phoneEl && payload.phone) phoneEl.value = payload.phone;
                        const dobEl = document.getElementById('statusDobInput');
                        if (dobEl && payload.dob) dobEl.value = payload.dob;

                        const checkStatusBtn = document.getElementById('checkStatusBtn');
                        if (checkStatusBtn) checkStatusBtn.click();
                    } else {
                        alert(data.message || 'Failed to update application.');
                    }
                } catch (err) {
                    if (window.hidePageLoader) window.hidePageLoader();
                    alert('Network error while updating application.');
                }
            });
        }

        // Populate Modal Fields
        document.getElementById('userEditAppIdBadge').innerText = adm.applicationId || adm.appId || '-';
        document.getElementById('userEditFullName').value = adm.name || adm.admName || '';
        document.getElementById('userEditHouseName').value = adm.houseName || adm.house || '';
        document.getElementById('userEditFatherName').value = adm.fatherName || adm.father || '';
        document.getElementById('userEditFatherOccupation').value = adm.fatherOccupation || '';
        document.getElementById('userEditMotherName').value = adm.motherName || adm.mother || '';
        document.getElementById('userEditPhone').value = adm.phone || adm.admPhone || adm.Contact || '';
        document.getElementById('userEditDob').value = adm.dob || adm.DOB || '';
        if (adm.course || adm.admCourse) document.getElementById('userEditCourse').value = adm.course || adm.admCourse;
        document.getElementById('userEditAddress').value = adm.address || adm.admAddress || '';
        document.getElementById('userEditPincode').value = adm.pincode || adm.admPincode || '';
        document.getElementById('userEditPlace').value = adm.place || adm.admPlace || '';

        const bsModal = bootstrap.Modal.getOrCreateInstance(modalEl);
        bsModal.show();
    }

    // --- QR Code Scanner for Admission Status ---
    const qrModal = document.getElementById('qrScannerModal');
    if (qrModal) {
        let html5QrcodeScanner = null;

        qrModal.addEventListener('shown.bs.modal', function () {
            if (typeof Html5QrcodeScanner !== 'undefined') {
                html5QrcodeScanner = new Html5QrcodeScanner("qr-reader", { fps: 10, qrbox: { width: 250, height: 250 } }, false);
                html5QrcodeScanner.render(onScanSuccess, onScanFailure);
            } else {
                const qrReaderEl = document.getElementById('qr-reader');
                if (qrReaderEl) {
                    qrReaderEl.innerHTML = '<div class="alert alert-danger p-3 my-2">Scanner library failed to load. Please check your internet connection.</div>';
                }
            }
        });

        qrModal.addEventListener('hidden.bs.modal', function () {
            if (html5QrcodeScanner) {
                html5QrcodeScanner.clear().catch(err => console.error("Failed to clear scanner", err));
            }
        });

        function onScanSuccess(decodedText, decodedResult) {
            console.log(`Scan result: ${decodedText} `, decodedResult);
            if (html5QrcodeScanner) html5QrcodeScanner.clear().catch(e => { });

            let text = decodedText ? decodedText.trim() : '';
            if (text.includes('|')) text = text.split('|')[0].trim();

            const admissionStatusInput = document.getElementById('admissionStatusInput');
            if (admissionStatusInput) {
                admissionStatusInput.value = text;
            }

            const modalInstance = bootstrap.Modal.getInstance(qrModal);
            if (modalInstance) modalInstance.hide();

            const checkStatusBtn = document.getElementById('checkStatusBtn');
            if (checkStatusBtn) checkStatusBtn.click();
        }

        function onScanFailure(error) { /* ignore */ }
    }

    // --- Muthawal Top Ranks Banner ---
    const muthawalRanksBanner = document.getElementById('muthawalRanksBanner');

    // --- Home Screen Results Section Visibility Control ---
    const applyHomeResultsVisibility = (isVisible) => {
        const resultSection = document.getElementById('result');
        if (resultSection) {
            resultSection.style.display = isVisible ? '' : 'none';
        }
        document.querySelectorAll('a[href="#result"]').forEach(link => {
            const li = link.closest('li');
            if (li) li.style.display = isVisible ? '' : 'none';
            else link.style.display = isVisible ? '' : 'none';
        });
    };
    const cachedShowHomeRes = localStorage.getItem('anwariyya_show_home_results');
    if (cachedShowHomeRes === 'false') {
        applyHomeResultsVisibility(false);
    }
    if (document.getElementById('result')) {
        fetch(getApiUrl('/api/settings'))
            .then(res => res.json())
            .then(data => {
                if (data && data.success && data.settings && typeof data.settings.showHomeResults === 'boolean') {
                    const isVis = data.settings.showHomeResults;
                    localStorage.setItem('anwariyya_show_home_results', isVis ? 'true' : 'false');
                    applyHomeResultsVisibility(isVis);
                }
            })
            .catch(() => { });
    }

    if (muthawalRanksBanner) {
        fetch(getApiUrl('/api/settings')).then(res => res.json()).then(data => {
            let isVisible = true;
            if (data.success && data.settings.showRanks === false) {
                isVisible = false;
            }

            if (isVisible) {
                muthawalRanksBanner.style.display = 'block';
                loadMuthawalTopRanks();
            } else {
                muthawalRanksBanner.style.display = 'none';
            }
        });
    }

    async function loadMuthawalTopRanks() {
        try {
            const response = await fetch(getApiUrl('/api/public/data'));
            const data = await response.json();
            const resultsDb = data.results || [];
            const studentsDb = [];

            const muthawalResults = resultsDb.filter(r => String(r.Course || r.course || r.Class || r.class).toLowerCase() === 'muthawal');
            const container = document.getElementById('topRanksContainer');

            if (muthawalResults.length === 0) {
                if (container) container.innerHTML = '<div class="col-12 text-muted"><i class="bi bi-info-circle me-1"></i>No results published yet to calculate ranks.</div>';
                return;
            }

            const excludedKeys = ['name', 'enrollno', 'enroll no', 'enroll no.', 'course', 'class', 'password', 'pin', 'currentyear', 'contact', 'email', 'status', 'address', 'photo', 'appid', 'rank', 'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno'];

            const rankedStudents = muthawalResults.map(res => {
                let total = 0;
                for (const key in res) {
                    if (!excludedKeys.includes(key.trim().toLowerCase())) {
                        const mark = parseFloat(res[key]);
                        if (!isNaN(mark)) total += mark;
                    }
                }

                const enrollNo = res.EnrollNo || res['Enroll No'] || res['Enroll No.'] || res.enrollNo;
                const student = studentsDb.find(s => (s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo) === enrollNo);
                const photo = (student && student.photo) ? student.photo : 'assets/images/image.png';

                return { name: res.Name || res.name || (student ? student.Name : 'Unknown'), total: total, photo: photo };
            });

            rankedStudents.sort((a, b) => b.total - a.total);
            const top3 = rankedStudents.slice(0, 3);

            if (container && top3.length > 0) {
                // Build an automatic slideshow (Bootstrap Carousel)
                let html = `
    < div id = "topRanksCarousel" class="carousel slide w-100" data - bs - ride="carousel" data - bs - interval="3000" >
                <div class="carousel-inner pb-4">
            `;
                const rankColors = ['warning', 'secondary', 'danger']; // Gold, Silver, Bronze
                const rankNames = ['1st Rank', '2nd Rank', '3rd Rank'];

                top3.forEach((student, index) => {
                    const color = rankColors[index];
                    const badgeText = index === 0 ? 'text-dark' : 'text-white';
                    const activeClass = index === 0 ? 'active' : '';

                    html += `
                    <div class="carousel-item ${activeClass}">
                        <div class="row justify-content-center">
                            <div class="col-12 col-md-8 col-lg-5">
                                <div class="card border-${color} border-2 shadow-lg rounded-4 h-100 mx-auto">
                                    <div class="card-body p-4">
                                        <div class="position-relative d-inline-block mb-4 mt-2">
                                            <img src="${student.photo}" alt="Rank ${index + 1}" class="rounded-circle border border-${color} bg-white shadow-sm" style="width: 130px; height: 130px; object-fit: cover; border-width: 4px !important;">
                                            <span class="position-absolute bottom-0 start-50 translate-middle badge bg-${color} ${badgeText} rounded-pill px-3 py-2 fw-bold shadow-sm" style="transform: translateY(50%) !important; font-size: 0.9rem; border: 2px solid white;">${rankNames[index]}</span>
                                        </div>
                                        <h4 class="fw-bold mt-3">${student.name}</h4>
                                        <p class="text-muted mb-0 mt-2">Total Marks: <span class="fw-bold fs-5 text-${color}">${student.total}</span></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
                });
                html += `
                </div>
                <button class="carousel-control-prev" type="button" data-bs-target="#topRanksCarousel" data-bs-slide="prev" style="width: 15%;"><span class="carousel-control-prev-icon" aria-hidden="true" style="width: 3rem; height: 3rem; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));"></span><span class="visually-hidden">Previous</span></button>
                <button class="carousel-control-next" type="button" data-bs-target="#topRanksCarousel" data-bs-slide="next" style="width: 15%;"><span class="carousel-control-next-icon" aria-hidden="true" style="width: 3rem; height: 3rem; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.5));"></span><span class="visually-hidden">Next</span></button>
            </div >
    `;
                container.innerHTML = html;
            } else {
                if (container) container.innerHTML = '<div class="col-12 text-muted"><i class="bi bi-info-circle me-1"></i>No student records found.</div>';
            }
        } catch (e) {
            console.warn("loadMuthawalTopRanks failed:", e);
        }
    }

    // Result Search Logic
    const searchBtn = document.getElementById('searchResultBtn');
    if (searchBtn) {
        const studentBaseRadio = document.getElementById('studentBase');
        const classBaseRadio = document.getElementById('classBase');
        const enrollNoInput = document.getElementById('enrollNo');
        const enrollInputContainer = document.getElementById('enrollInputContainer');
        const classSelectContainer = document.getElementById('classSelectContainer');
        const passwordContainer = document.getElementById('passwordContainer');

        // Dynamic UI Toggles based on Search Type
        if (studentBaseRadio && classBaseRadio && enrollNoInput) {
            studentBaseRadio.addEventListener('change', () => {
                if (enrollInputContainer) enrollInputContainer.style.display = 'block';
                if (classSelectContainer) classSelectContainer.style.display = 'none';
                if (passwordContainer) passwordContainer.style.display = 'block';
            });
            classBaseRadio.addEventListener('change', () => {
                if (enrollInputContainer) enrollInputContainer.style.display = 'none';
                if (classSelectContainer) classSelectContainer.style.display = 'block';
                if (passwordContainer) passwordContainer.style.display = 'none';
            });
        }

        // Dynamic Class Dropdown based on Course Selection
        const classSelect = document.getElementById('classSelect');
        const yearSelectWrapper = document.getElementById('yearSelectWrapper');
        const yearSelect = document.getElementById('yearSelect');

        if (classSelect) {
            classSelect.addEventListener('change', function () {
                const selectedCourse = this.value;
                if (selectedCourse === 'Shareeath') {
                    if (yearSelectWrapper) yearSelectWrapper.style.display = 'block';
                    if (yearSelect) {
                        yearSelect.innerHTML = `
    < option value = "" selected > All Classes</option >
                            <option value="1">Year 1 (School 8th)</option>
                            <option value="2">Year 2 (School 9th)</option>
                            <option value="3">Year 3 (School 10th / SSLC)</option>
                            <option value="4">Year 4 (Plus One / +1)</option>
                            <option value="5">Year 5 (Plus Two / +2)</option>
                            <option value="6">Year 6 (Degree 1 / D1)</option>
                            <option value="7">Year 7 (Degree 2 / D2)</option>
                            <option value="8">Year 8 (Mukhthasar)</option>
                            <option value="9">Year 9 (Muthawal 1)</option>
                            <option value="10">Year 10 (Muthawal Final)</option>
`;
                    }
                } else if (selectedCourse === 'Muthawal') {
                    if (yearSelectWrapper) yearSelectWrapper.style.display = 'block';
                    if (yearSelect) {
                        yearSelect.innerHTML = `
    < option value = "" selected > All Classes</option >
                            <option value="9">Year 9 (Muthawal 1)</option>
                            <option value="10">Year 10 (Muthawal Final)</option>
`;
                    }
                } else if (selectedCourse === 'Hifz') {
                    if (yearSelectWrapper) yearSelectWrapper.style.display = 'block';
                    if (yearSelect) {
                        yearSelect.innerHTML = `
    < option value = "" selected > All Classes</option >
                            <option value="1">Hifz Year 1</option>
                            <option value="2">Hifz Year 2</option>
                            <option value="3">Hifz Year 3</option>
`;
                    }
                } else {
                    if (yearSelectWrapper) yearSelectWrapper.style.display = 'none';
                    if (yearSelect) yearSelect.innerHTML = '<option value="" selected>All Classes</option>';
                }
            });
        }

        // --- Live Student Info Fetch on Enroll Number Input ---
        const enrollNoInputForLiveFetch = document.getElementById('enrollNo');
        if (enrollNoInputForLiveFetch) {
            enrollNoInputForLiveFetch.addEventListener('input', async function () {
                const enrollNo = this.value.trim();
                let infoBox = document.getElementById('studentInfoFetchBox');

                // Create info box if it doesn't exist
                if (!infoBox) {
                    infoBox = document.createElement('div');
                    infoBox.id = 'studentInfoFetchBox';
                    infoBox.className = 'alert alert-info mt-3 p-2';
                    infoBox.style.display = 'none';
                    this.parentElement.insertAdjacentElement('afterend', infoBox);
                }

                // Only search if the input looks like a valid enroll number (e.g., length > 5)
                if (enrollNo.length > 5) {
                    try {
                        const response = await fetch(getApiUrl('/api/student-lookup?enroll=' + encodeURIComponent(enrollNo)));
                        const data = await response.json();
                        const student = data && data.success ? data.student : null;

                        if (student) {
                            infoBox.innerHTML = `< strong > Student Found:</strong > ${student.Name || 'Unknown'} <span class="badge bg-secondary ms-2">${student.Course || 'N/A'}</span>`;
                            infoBox.style.display = 'block';
                        } else {
                            infoBox.style.display = 'none';
                        }
                    } catch (e) {
                        infoBox.style.display = 'none';
                    }
                } else {
                    infoBox.style.display = 'none';
                }
            });
        }

        searchBtn.addEventListener('click', async function () {
            const searchType = document.querySelector('input[name="searchType"]:checked').id;
            const searchInput = searchType === 'studentBase'
                ? document.getElementById('enrollNo').value.trim()
                : (document.getElementById('classSelect') ? document.getElementById('classSelect').value : '');
            const yearInput = document.getElementById('yearSelect') ? document.getElementById('yearSelect').value : '';
            const passwordInput = document.getElementById('password').value.trim();

            const resultOutput = document.getElementById('resultOutput');
            const resultMessage = document.getElementById('resultMessage');
            const resultDetails = document.getElementById('resultDetails');

            resultOutput.style.display = 'block';
            resultDetails.style.display = 'none';

            let resultContainer = document.getElementById('dynamicResultContent');
            if (!resultContainer) {
                const oldWrapper = resultDetails.querySelector('.table-responsive');
                if (oldWrapper) oldWrapper.remove();
                resultContainer = document.createElement('div');
                resultContainer.id = 'dynamicResultContent';
                resultContainer.className = 'mt-3';
                resultDetails.insertBefore(resultContainer, resultDetails.firstChild);
            }

            if (!searchInput) {
                resultMessage.className = 'alert alert-warning mb-0';
                resultMessage.innerHTML = searchType === 'studentBase' ? 'Please enter your Enrollment Number.' : 'Please select a Class / Course.';
                return;
            }

            if (searchType === 'studentBase' && !passwordInput) {
                resultMessage.className = 'alert alert-warning mb-0';
                resultMessage.innerHTML = 'Please enter your Password.';
                return;
            }

            let apiPayload;
            try {
                const payloadBody = searchType === 'studentBase'
                    ? { searchType: 'studentBase', regNo: searchInput, password: passwordInput }
                    : { searchType: 'classBase', course: searchInput, year: yearInput };

                const response = await fetch(getApiUrl('/api/results'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payloadBody)
                });
                apiPayload = await response.json();
            } catch (err) {
                resultMessage.className = 'alert alert-danger mb-0';
                resultMessage.innerHTML = '<i class="bi bi-exclamation-triangle me-2"></i>Unable to reach server. Please try again.';
                return;
            }

            if (!apiPayload || !apiPayload.success || !Array.isArray(apiPayload.results) || apiPayload.results.length === 0) {
                resultMessage.className = 'alert alert-danger mb-0';
                const errMsg = (apiPayload && apiPayload.message) ? apiPayload.message : 'No result uploaded yet. Please check back later.';
                resultMessage.innerHTML = `< i class="bi bi-info-circle me-2" ></i > ${errMsg} `;
                return;
            }

            if (searchType === 'studentBase') {
                const studentResult = apiPayload.results[0];
                const studentRecordForDisplay = apiPayload.studentInfo || null;

                resultMessage.className = 'alert alert-success mb-0';
                resultMessage.innerHTML = 'Result found successfully!';

                // --- New Result Display Logic ---
                const detailKeys = ['name', 'enrollno', 'enroll no', 'enroll no.', 'course', 'class', 'password', 'pin', 'currentyear', 'contact', 'email', 'status', 'address', 'photo', 'appid', 'rank', 'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno', 'isedited', 'edited', 'editedat', 'editedsubjects', 'savedtoprogresscardat', 'muthawaltrack', 'updatedat', 'createdat', '_id'];
                const personalDetails = {};
                const subjectMarks = {};

                // Separate data into personal details and subject marks
                for (const key in studentResult) {
                    const lowerKey = key.trim().toLowerCase();
                    if (detailKeys.includes(lowerKey)) {
                        if (lowerKey !== 'password' && lowerKey !== 'pin') {
                            personalDetails[key] = studentResult[key];
                        }
                    } else {
                        subjectMarks[key] = studentResult[key];
                    }
                }

                if (studentRecordForDisplay) {
                    const classInfo = getCollegeClassDetails(studentRecordForDisplay.CurrentYear, studentRecordForDisplay.Course, studentRecordForDisplay.MuthawalTrack);
                    personalDetails['Current Class'] = classInfo.fullLabel;
                    if (studentRecordForDisplay.MuthawalTrack) {
                        personalDetails['Muthawal Track'] = studentRecordForDisplay.MuthawalTrack;
                    }
                    if (!personalDetails['course'] && !personalDetails['Course']) personalDetails['Course'] = studentRecordForDisplay.Course;
                }
                window._lastHomepageResult = { studentResult, studentRecordForDisplay, searchInput };

                // Build HTML for personal details
                let personalDetailsHTML = '<div class="p-3 bg-light rounded-top border-bottom-0 border">';
                for (const key in personalDetails) {
                    personalDetailsHTML += `
    < div class="row mb-1" >
                                <div class="col-5 col-sm-4 fw-semibold text-muted">${key}</div>
                                <div class="col-7 col-sm-8 fw-bold">${personalDetails[key]}</div>
                            </div >
    `;
                }

                // Build HTML for subject marks table
                let subjectMarksHTML = `
    < div class="table-responsive" >
        <table class="table table-bordered mb-0 rounded-bottom">
            <thead class="table-dark"><tr><th>Subject</th><th>Marks / Grade</th></tr></thead>
            <tbody>
                `;

                let overallPass = true;
                let hasNumericMarks = false;
                const isResEdited = Boolean(studentResult.isEdited || studentResult.edited || (studentResult.editedSubjects && studentResult.editedSubjects.length > 0));

                if (Object.keys(subjectMarks).length > 0) {
                    for (const subject in subjectMarks) {
                        const markValue = subjectMarks[subject];
                        const numMark = parseFloat(markValue);
                        let isFail = false;

                        // Check if the mark is a number and if it's below 35
                        if (!isNaN(numMark)) {
                            hasNumericMarks = true;
                            if (numMark < 35) {
                                isFail = true;
                                overallPass = false;
                            }
                        } else if (String(markValue).toLowerCase() === 'fail' || String(markValue).toLowerCase() === 'f') {
                            isFail = true;
                            overallPass = false;
                        }

                        const isSubjectEdited = Boolean(studentResult.editedSubjects && studentResult.editedSubjects.includes(subject));
                        const editedBadge = isSubjectEdited
                            ? '<span class="badge bg-warning text-dark ms-2 edit-mark-badge" style="font-size: 10px;"><i class="bi bi-pencil-fill me-1"></i>Edited</span>'
                            : (isResEdited ? '<span class="badge bg-warning-subtle text-warning-emphasis border border-warning ms-2 edit-mark-badge" style="font-size: 10px;">Edited</span>' : '');

                        subjectMarksHTML += `<tr><td class="fw-semibold w-50">${subject}</td><td class="${isFail ? 'text-danger fw-bold' : ''}">${markValue}${isSubjectEdited ? ' <span class="text-warning-emphasis fw-bold" title="Edited mark">*</span>' : ''} ${isFail ? '<span class="badge bg-danger ms-2">FAIL</span>' : ''} ${editedBadge}</td></tr>`;
                    }
                } else {
                    subjectMarksHTML += `<tr><td colspan="2" class="text-center text-muted">No subject marks found.</td></tr>`;
                }
                subjectMarksHTML += `</tbody></table></div > `;

                // Add Overall Pass/Fail Status if marks exist
                if (hasNumericMarks || Object.keys(subjectMarks).length > 0) {
                    personalDetailsHTML += `< div class="row mb-1 mt-3 pt-2 border-top" ><div class="col-5 col-sm-4 fw-semibold text-muted">Overall Result</div><div class="col-7 col-sm-8 fw-bold ${overallPass ? 'text-success' : 'text-danger'}">${overallPass ? 'PASSED <small class="text-muted fw-normal">(Eligible for Promotion)</small>' : 'FAILED <small class="text-muted fw-normal">(Below 35 Marks)</small>'} ${isResEdited ? '<span class="badge bg-warning text-dark ms-2 edit-res-badge" style="font-size: 10px;">Edited</span>' : ''}</div></div > `;
                }
                personalDetailsHTML += '</div>';

                // Target the container and inject the new layout
                resultContainer.innerHTML = personalDetailsHTML + subjectMarksHTML;

                resultDetails.style.display = 'block';
            } else {
                // Class Base Search (Results already filtered and enriched by /api/results)
                const classResults = apiPayload.results;

                if (classResults.length > 0) {
                    resultMessage.className = 'alert alert-success mb-0';
                    const yearText = yearInput ? ` - Year ${yearInput} ` : '';
                    resultMessage.innerHTML = `Found ${classResults.length} records for Class / Course: <strong>${searchInput.toUpperCase()}${yearText}</strong>`;
                    // Hide all metadata so only Name, Enroll No, and Subjects/Marks are shown
                    const hiddenFields = ['password', 'pin', 'appid', 'photo', 'course', 'class', 'currentyear', 'contact', 'email', 'status', 'address', 'rank', 'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno', 'isedited', 'edited', 'editedat', 'editedsubjects', 'savedtoprogresscardat', 'muthawaltrack', 'updatedat', 'createdat', '_id'];
                    const headers = Object.keys(classResults[0]).filter(k => !hiddenFields.includes(k.trim().toLowerCase()));
                    const theadHTML = `< thead class="table-dark" > <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead > `;

                    const tbodyHTML = `< tbody > ${classResults.map(row => {
                        const isRowEdited = Boolean(row.isEdited || row.edited || (row.editedSubjects && row.editedSubjects.length > 0));
                        return `<tr>${headers.map(h => {
                            let val = row[h] || '-';
                            const lowerH = h.trim().toLowerCase();

                            if (lowerH === 'name' && isRowEdited) {
                                val = `${val} <span class="badge bg-warning text-dark ms-1 edit-res-badge" style="font-size: 9px;">Edited</span>`;
                            }

                            const numMark = parseFloat(val);
                            let isFail = false;
                            if (!['name', 'enrollno', 'enroll no', 'enroll no.', 'rank', 'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno'].includes(lowerH)) {
                                if (!isNaN(numMark) && numMark < 35) isFail = true;
                                else if (String(val).toLowerCase() === 'fail' || String(val).toLowerCase() === 'f') isFail = true;
                            }

                            const isCellEdited = Boolean(row.editedSubjects && row.editedSubjects.includes(h));
                            const cellBadge = isCellEdited ? '<span class="badge bg-warning text-dark ms-1 edit-mark-badge" style="font-size: 9px;">Edited</span>' : '';

                            return `<td class="${isFail ? 'text-danger fw-bold' : ''}">${val} ${isFail ? '<span class="badge bg-danger ms-1">F</span>' : ''} ${cellBadge}</td>`;
                        }).join('')}</tr>`;
                    }).join('')
                        }</tbody > `;
                    resultContainer.innerHTML = `< div class="table-responsive" > <table class="table table-bordered table-hover mb-0">${theadHTML}${tbodyHTML}</table></div > `;
                    resultDetails.style.display = 'block';
                } else {
                    resultMessage.className = 'alert alert-danger mb-0';
                    resultMessage.innerHTML = '<i class="bi bi-exclamation-triangle me-2"></i>No result uploaded for the provided Class/Course.';
                }
            }
        });

        // Print Result Logic
        const buildMemorandumOfMarksDoc = (opts) => {
            const words = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];
            const toDigitWords = (n, minDigits = 3) => {
                const num = parseInt(n, 10);
                if (isNaN(num)) return String(n || '').toUpperCase();
                return String(Math.max(0, num)).padStart(minDigits, '0').split('').map(d => words[parseInt(d, 10)] || d).join('  ');
            };
            const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            const bgText = 'ANWARIYYA ARABIC COLLEGE • OFFICIAL EXAMINATION RESULT SHEET • '.repeat(120);
            const detailKeys = ['name', 'enrollno', 'enroll no', 'enroll no.', 'course', 'class', 'password', 'pin', 'currentyear', 'contact', 'email', 'status', 'address', 'photo', 'appid', 'rank', 'total', 'total marks', 'percentage', 'percentage %', 'result', 'overall status', 'grade', 'gpa', 'cgpa', 'remarks', 'year', 'id', 'sl. no', 'sl.no', 'roll no', 'rollno', 'isedited', 'edited', 'editedat', 'editedsubjects', 'savedtoprogresscardat', 'muthawaltrack', 'updatedat', 'createdat', '_id'];

            const resObj = opts.result || {};
            const isResEdited = Boolean(resObj.isEdited || resObj.edited);
            const editedSubs = Array.isArray(resObj.editedSubjects) ? resObj.editedSubjects : [];
            let totalObtained = 0;
            let totalMax = 0;
            let overallPass = true;
            let hasNumericMarks = false;
            let rowsHtml = '';

            for (const key in resObj) {
                const lk = key.trim().toLowerCase();
                if (!detailKeys.includes(lk)) {
                    const markVal = resObj[key];
                    const numMark = parseFloat(markVal);
                    let isFail = false;
                    let maxM = 100;
                    if (!isNaN(numMark)) {
                        hasNumericMarks = true;
                        totalObtained += numMark;
                        totalMax += maxM;
                        if (numMark < 35) { isFail = true; overallPass = false; }
                    } else if (String(markVal).toLowerCase() === 'fail' || String(markVal).toLowerCase() === 'f') {
                        isFail = true; overallPass = false;
                    }
                    const isSubEdited = editedSubs.includes(key) || (isResEdited && editedSubs.length === 0);
                    const figHtml = isFail
                        ? `< span style = "color:#c62828; font-weight:800;" > ${esc(markVal)} FAIL${isSubEdited ? ' *' : ''}</span > `
                        : `< span style = "font-weight:700;" > ${esc(markVal)}${isSubEdited ? ' *' : ''}</span > `;
                    const wordStr = !isNaN(numMark) ? toDigitWords(numMark, 3) : esc(String(markVal).toUpperCase());
                    const wordColor = isFail ? '#c62828' : '#111111';

                    rowsHtml += `
    < tr >
                            <td style="font-weight:700; text-transform:uppercase;">${esc(key)}</td>
                            <td style="text-align:center; font-weight:600;">${maxM}</td>
                            <td style="padding:7px 14px;">
                                <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
                                    <span style="min-width:75px;">${figHtml}</span>
                                    <span style="font-weight:700; color:${wordColor}; letter-spacing:0.6px; flex:1;">${wordStr}</span>
                                </div>
                            </td>
                        </tr > `;
                }
            }

            const statusStr = overallPass ? 'PASS' : 'FAIL';
            const overallText = overallPass ? 'PASSED' : 'FAILED (BELOW 35 MARKS)';
            const statusColor = overallPass ? '#157347' : '#c62828';
            const auditLine = (isResEdited || resObj.editedAt)
                ? `AUDIT RECORD: isEdited: ${Boolean(resObj.isEdited)} | edited: ${Boolean(resObj.edited)} | editedAt: ${esc(resObj.editedAt || '-')} `
                : '';

            return `< !DOCTYPE html >
    <html>
        <head>
            <title>Official Examination Result Sheet - ${esc(opts.enrollNo)}</title>
            <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@500;600;700;800&display=swap" rel="stylesheet">
                <style>
                    @page {size: A4 portrait; margin: 10mm; }
                    * {box - sizing: border-box; }
                    body {font - family: 'Plus Jakarta Sans', Arial, sans-serif; color: #111; background: #fff; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .outer-frame {border: 2.5px solid #6d2236; padding: 4px; position: relative; min-height: 274mm; display: flex; flex-direction: column; }
                    .inner-frame {border: 1.2px solid #6d2236; padding: 14px 18px; position: relative; flex: 1; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
                    .micro-bg {position: absolute; inset: 0; font-size: 9px; line-height: 1.75; color: #e2e8e2; font-weight: 700; letter-spacing: 0.6px; overflow: hidden; pointer-events: none; z-index: 0; word-break: break-all; user-select: none; }
                    .content-layer {position: relative; z-index: 1; }
                    .top-meta-row {display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 4px; }
                    .serial-wrap {display: flex; align-items: center; gap: 6px; }
                    .serial-label {font - size: 11px; font-weight: 700; color: #222; }
                    .serial-box {border: 1.2px solid #6d2236; background: #fff; padding: 3px 16px; font-size: 13px; font-weight: 700; letter-spacing: 1px; }
                    .qr-box {border: 1px solid #6d2236; background: #fff; padding: 3px; text-align: center; width: 62px; margin-top: 8px; }
                    .qr-box img {width: 54px; height: 54px; display: block; margin: 0 auto; }
                    .qr-label {font - size: 7.5px; font-weight: 800; color: #111; margin-top: 2px; }
                    .center-crest {text - align: center; flex: 1; padding: 0 10px; }
                    .center-crest img {width: 58px; height: 58px; border-radius: 50%; border: 1.5px solid #6d2236; object-fit: cover; background: #fff; }
                    .ml-pill {display: inline-block; background: #6d2236; color: #fff; font-family: 'Anek Malayalam', sans-serif; font-size: 10.5px; font-weight: 700; padding: 2px 14px; border-radius: 3px; margin: 5px 0 4px; }
                    .college-title {font - size: 21px; font-weight: 800; color: #6d2236; letter-spacing: 0.4px; margin: 2px 0; text-transform: uppercase; }
                    .college-ml-sub {font - family: 'Anek Malayalam', sans-serif; font-size: 13.5px; font-weight: 800; color: #111; margin-bottom: 4px; }
                    .sheet-title {font - size: 14px; font-weight: 800; color: #111; letter-spacing: 0.4px; margin: 2px 0; }
                    .memo-title {font - size: 12.5px; font-weight: 800; color: #6d2236; letter-spacing: 0.5px; margin-top: 2px; }
                    .right-serial {font - size: 12.5px; font-weight: 700; color: #111; min-width: 90px; text-align: right; }
                    .cert-block {margin - top: 14px; font-size: 11px; font-weight: 700; line-height: 1.85; color: #222; }
                    .cert-grid {display: flex; justify-content: space-between; gap: 16px; }
                    .cert-val {font - weight: 800; color: #000; }
                    .strip-table, .marks-table, .total-table {width: 100%; border-collapse: collapse; background: rgba(255,255,255,0.92); }
                    .strip-table {margin - top: 8px; border: 1.5px solid #6d2236; }
                    .strip-table td {border: 1px solid #6d2236; text-align: center; padding: 5px 8px; }
                    .strip-lbl {font - size: 9.5px; font-weight: 700; color: #333; display: block; }
                    .strip-val {font - size: 12.5px; font-weight: 800; color: #000; }
                    .marks-table {margin - top: 6px; border: 1.5px solid #6d2236; }
                    .marks-table th {border: 1px solid #6d2236; padding: 7px 10px; font-size: 11px; font-weight: 800; text-align: center; background: #fff; color: #111; }
                    .marks-table td {border - left: 1px solid #6d2236; border-right: 1px solid #6d2236; padding: 7px 12px; font-size: 11.5px; }
                    .marks-footnote {border - top: 1px solid #6d2236; padding: 8px 12px; font-size: 9.5px; color: #222; line-height: 1.5; }
                    .total-table {margin - top: 6px; border: 1.5px solid #6d2236; }
                    .total-table td {padding: 8px 12px; font-size: 11.5px; font-weight: 800; }
                    .footer-area {position: relative; z-index: 1; margin-top: 18px; }
                    .pass-info {font - size: 10px; color: #222; line-height: 1.6; margin-bottom: 10px; }
                    .sig-row {display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-top: 12px; }
                    .date-stamp {font - size: 10.5px; font-weight: 700; color: #222; }
                    .sig-box {text - align: center; min-width: 155px; border-top: 1px solid #111; padding-top: 4px; font-size: 10px; font-weight: 800; color: #111; }
                </style>
        </head>
        <body>
            <div class="outer-frame">
                <div class="inner-frame">
                    <div class="micro-bg">${bgText}</div>
                    <div class="content-layer">
                        <div class="top-meta-row">
                            <div>
                                <div class="serial-wrap">
                                    <span class="serial-label">Serial No.</span>
                                    <div class="serial-box">${esc(opts.enrollNo)}</div>
                                </div>
                                <div class="qr-box">
                                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(opts.qrData)}" alt="QR">
                                        <div class="qr-label">VERIFY QR</div>
                                </div>
                            </div>
                            <div class="center-crest">
                                <img src="${esc(opts.logoUrl)}" alt="Crest"><br>
                                    <div class="ml-pill">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                                    <h1 class="college-title">ANWARIYYA ARABIC COLLEGE</h1>
                                    <div class="college-ml-sub">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                                    <div class="sheet-title">OFFICIAL EXAMINATION RESULT SHEET</div>
                                    <div class="memo-title">MEMORANDUM OF MARKS</div>
                                </div>
                                    <div class="right-serial">${esc(opts.enrollNo)}</div>
                            </div>

                            <div class="cert-block">
                                <div>THIS IS TO CERTIFY THAT &nbsp; <span class="cert-val" style="font-size:12.5px;">${esc(String(opts.studentName || '-').toUpperCase())}</span></div>
                                <div class="cert-grid">
                                    <div>ENROLLMENT NO. : <span class="cert-val">${esc(opts.enrollNo)}</span></div>
                                    <div>CURRENT YEAR : <span class="cert-val">${esc(opts.currentYear)}</span></div>
                                </div>
                                <div class="cert-grid">
                                    <div>COURSE : <span class="cert-val">${esc(String(opts.course || '-').toUpperCase())}</span></div>
                                    <div>STATUS : <span style="color:${statusColor}; font-weight:800;">${statusStr}</span></div>
                                </div>
                                <div class="cert-grid">
                                    <div>OVERALL RESULT : <span style="color:${statusColor}; font-weight:800;">${overallText}</span></div>
                                    <div>EDITED : <span class="cert-val">${isResEdited ? 'TRUE' : 'FALSE'}</span></div>
                                </div>
                                <div style="margin-top:4px;">THE MARKS AWARDED TO THE CANDIDATE IN DIFFERENT SUBJECTS ARE AS UNDER :</div>
                            </div>

                            <table class="strip-table">
                                <tr>
                                    <td style="width:32%;"><span class="strip-lbl">ENROLL NO.</span><span class="strip-val">${esc(opts.enrollNo)}</span></td>
                                    <td style="width:30%;"><span class="strip-lbl">CURRENT YEAR</span><span class="strip-val">${esc(opts.currentYear)}</span></td>
                                    <td style="width:38%;"><span class="strip-lbl">COURSE</span><span class="strip-val">${esc(String(opts.course || '-').toUpperCase())}</span></td>
                                </tr>
                            </table>

                            <table class="marks-table">
                                <thead>
                                    <tr>
                                        <th style="width:45%;">SUBJECTS</th>
                                        <th style="width:14%;">MAX.<br>MARKS</th>
                                        <th style="width:41%;">MARKS AWARDED</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${rowsHtml || '<tr><td colspan="3" style="text-align:center; padding:16px;">No subject marks found.</td></tr>'}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colspan="3" class="marks-footnote">
                                            <em>* Indicates modified/re-evaluated mark (<span style="font-family:\'Anek Malayalam\', sans-serif;">മാർക്ക് പുനർപരിശോധനയിലൂടെ പുതുക്കിയത്</span>).</em>
                                            ${auditLine ? `<div style="font-style:normal; font-weight:700; margin-top:3px;">${auditLine}</div>` : ''}
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>

                            <table class="total-table">
                                <tr>
                                    <td style="width:38%;">GRAND TOTAL</td>
                                    <td style="width:36%;">IN FIGURES : &nbsp; ${hasNumericMarks ? `${totalObtained} / ${totalMax}` : '-'}</td>
                                    <td style="width:26%; text-align:right;">RESULT : <span style="color:${statusColor};">${statusStr}</span></td>
                                </tr>
                                <tr>
                                    <td colspan="3" style="padding-top:2px;">IN WORDS : &nbsp; ${hasNumericMarks ? toDigitWords(totalObtained, 3) : '-'}</td>
                                </tr>
                            </table>
                        </div>

                        <div class="footer-area">
                            <div class="pass-info">
                                <div style="font-weight:800;">PASS MARKS</div>
                                <div style="display:flex; gap:60px;"><span>Subject Minimum</span><span>35 Marks</span></div>
                                <div style="display:flex; gap:98px;"><span>Status</span><span>${overallPass ? 'Pass' : 'Fail'}</span></div>
                            </div>
                            <div class="sig-row">
                                <div class="date-stamp">DATE &amp; STAMP : ________________________</div>
                                <div class="sig-box">PRINCIPAL /<br>COLLEGE SEAL</div>
                                <div class="sig-box">CONTROLLER OF<br>EXAMINATIONS</div>
                            </div>
                        </div>
                    </div>
                </div>
        </body>
    </html>`;
        };

        const printBtn = document.getElementById('printResultBtn');
        if (printBtn) {
            printBtn.addEventListener('click', function () {
                const isSingleStudent = document.querySelector('input[name="searchType"]:checked')?.id === 'studentBase';
                if (isSingleStudent && window._lastHomepageResult && window._lastHomepageResult.studentResult) {
                    const { studentResult, studentRecordForDisplay, searchInput } = window._lastHomepageResult;
                    const enroll = studentResult.EnrollNo || studentResult['Enroll No'] || studentResult['Enroll No.'] || (studentRecordForDisplay && studentRecordForDisplay.EnrollNo) || searchInput || '-';
                    const sName = studentResult.Name || studentResult.StudentName || (studentRecordForDisplay && studentRecordForDisplay.Name) || '-';
                    const sCourse = studentResult.Course || (studentRecordForDisplay && studentRecordForDisplay.Course) || '-';
                    const sYear = studentResult.CurrentYear || studentResult.Year || (studentRecordForDisplay && studentRecordForDisplay.CurrentYear) || '-';
                    const qrData = `ANWARIYYA ARABIC COLLEGE\nDOCUMENT: MEMORANDUM OF MARKS\nNAME: ${String(sName).toUpperCase()} \nENROLL NO: ${enroll} \nCOURSE: ${sCourse} \nSTATUS: VERIFIED`;

                    const docHTML = buildMemorandumOfMarksDoc({
                        logoUrl: 'assets/images/image.png',
                        enrollNo: enroll,
                        studentName: sName,
                        course: sCourse,
                        currentYear: sYear,
                        result: studentResult,
                        qrData
                    });
                    const printWindow = window.open('', '_blank', 'height=800,width=900');
                    if (!printWindow) {
                        alert("Popup blocker prevented printing. Please allow popups and try again.");
                        return;
                    }
                    printWindow.document.write(docHTML);
                    printWindow.document.close();
                    printWindow.focus();
                    setTimeout(function () { printWindow.print(); }, 450);
                    return;
                }

                const dynamicContainer = document.getElementById('dynamicResultContent');
                let resultDisplayHTML = dynamicContainer ? dynamicContainer.innerHTML : '';

                let studentPhotoHTML = '<div class="photo-placeholder">STUDENT PHOTO</div>';
                let qrData = 'ANWARIYYA-RESULT';
                let title = 'Official Examination Result Sheet';

                if (isSingleStudent) {
                    const searchInput = document.getElementById('enrollNo').value.trim();
                    const studentsDb = JSON.parse(localStorage.getItem('anwariyya_students_db')) || [];
                    const student = studentsDb.find(s => String(s.EnrollNo || s['Enroll No'] || s['Enroll No.'] || s.enrollNo).toLowerCase() === searchInput.toLowerCase());
                    const sName = student ? (student.Name || student.StudentName || 'Student').toUpperCase() : 'STUDENT';
                    const sCourse = student ? (student.Course || '-') : '-';
                    qrData = `ANWARIYYA ARABIC COLLEGE\nDOCUMENT: OFFICIAL RESULT SHEET\nNAME: ${sName} \nENROLL NO: ${searchInput} \nCOURSE: ${sCourse} \nSTATUS: VERIFIED`;

                    if (student && student.photo) {
                        studentPhotoHTML = `< div class="photo-box" > <img src="${student.photo}" alt="Photo"></div>`;
                    }
                } else {
                    title = 'Class Results Sheet';
                    qrData = `ANWARIYYA ARABIC COLLEGE\nDOCUMENT: CLASS RESULTS SHEET\nSTATUS: VERIFIED`;
                }

                const qrHTML = `< div class="qr-box" > <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(qrData)}" alt="QR"><div style="font-size:8px; font-weight:bold; color:#000; text-align:center; padding:1px 0;">VERIFY QR</div></div>`;

                // Prepare clean print HTML: replace Edited mark badges with '*' and remove banner badges
                let cleanDisplayHTML = resultDisplayHTML;
                const hasEditedMarks = cleanDisplayHTML.includes('edit-mark-badge') || cleanDisplayHTML.includes('Edited');

                // Replace edit mark badges with asterisk '*'
                cleanDisplayHTML = cleanDisplayHTML.replace(/<span[^>]*class="[^"]*edit-mark-badge[^"]*"[^>]*>.*?<\/span>/gi, ' *');
                // Remove header/name badges with 'Edited'
                cleanDisplayHTML = cleanDisplayHTML.replace(/<span[^>]*class="[^"]*(?:edit-res-badge|bg-warning)[^"]*"[^>]*>.*?<\/span>/gi, '');

                if (hasEditedMarks) {
                    cleanDisplayHTML += `
    < div class="form-footnote" style = "margin-top: 10px; font-size: 11px; color: #333; font-style: italic;" >
                            * Indicates modified / re - evaluated mark(മാർക്ക് പുനർപരിശോധനയിലൂടെ പുതുക്കിയത്).
                        </div >
    `;
                }

                const docHTML = `< !DOCTYPE html >
    <html>
        <head>
            <title>${title}</title>
            <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Anek+Malayalam:wght@400;600;700&family=Amiri:wght@700;800&display=swap" rel="stylesheet">
                <style>
                    @page {size: A4 portrait; margin: 8mm 10mm; }
                    * {box - sizing: border-box; }
                    body {font - family: 'Plus Jakarta Sans', sans-serif; color: #000; background: #fff; margin: 0; padding: 0; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
                    .print-frame {border: 2px solid #000; padding: 18px 20px; position: relative; min-height: 98vh; display: flex; flex-direction: column; justify-content: space-between; }
                    .print-content {flex - grow: 1; }
                    .watermark-logo {position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); opacity: 0.04; width: 380px; filter: grayscale(100%); pointer-events: none; z-index: 0; border-radius: 50%; }

                    .header-bar {display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 14px; position: relative; z-index: 1; }
                    .logo-box {width: 80px; text-align: left; }
                    .logo-box img {width: 70px; height: 70px; border-radius: 50%; border: 1.5px solid #000; filter: grayscale(100%); object-fit: cover; }
                    .title-box {text - align: center; flex-grow: 1; padding: 0 10px; }
                    .college-en {font - size: 19px; font-weight: 800; color: #000; text-transform: uppercase; letter-spacing: 0.5px; margin: 0; }
                    .college-ml {font - family: 'Anek Malayalam', sans-serif; font-size: 14px; color: #222; font-weight: 700; margin: 2px 0 5px; }
                    .doc-badge {display: inline-block; background: #f0f0f0; border: 1.5px solid #000; color: #000; font-size: 10.5px; font-weight: 800; letter-spacing: 0.5px; padding: 3px 14px; border-radius: 4px; text-transform: uppercase; }

                    .media-box {display: flex; gap: 8px; align-items: center; }
                    .qr-box, .photo-box {border: 1.5px solid #000; border-radius: 4px; overflow: hidden; background: #fff; text-align: center; }
                    .qr-box img {width: 68px; height: 68px; display: block; filter: grayscale(100%); }
                    .photo-box img {width: 78px; height: 92px; object-fit: cover; display: block; }
                    .photo-placeholder {width: 78px; height: 92px; display: flex; align-items: center; justify-content: center; font-size: 8.5px; font-weight: bold; color: #555; background: #f8f9fa; border: 1px dashed #777; text-align: center; padding: 4px; }

                    table {width: 100%; border-collapse: collapse; margin-top: 10px; margin-bottom: 6px; position: relative; z-index: 1; }
                    th, td {border: 1px solid #000; padding: 6px 10px; font-size: 12px; vertical-align: middle; }
                    th {background - color: #f2f2f2 !important; color: #000 !important; font-weight: 800; }
                    .badge {display: inline-block; padding: 2px 6px; font-size: 10px; border-radius: 2px; font-weight: 700; border: 1px solid #000; }
                    .bg-danger {background: #f8f9fa !important; color: #dc3545 !important; }
                    .alert {border - radius: 4px; padding: 8px 12px; font-size: 12px; margin-bottom: 10px; border: 1px solid #000; background: #f8f9fa; color: #000; }
                    .alert-success {background: #f8f9fa; color: #000; border: 1px solid #000; }
                    .alert-danger {background: #f8f9fa; color: #000; border: 1px solid #000; }

                    .footer-signatures {display: flex; justify-content: space-between; margin-top: 30px; padding: 0 10px; position: relative; z-index: 1; page-break-inside: avoid; }
                    .sig-block {width: 180px; text-align: center; }
                    .sig-line {border - top: 1.5px solid #000; padding-top: 4px; font-size: 11px; font-weight: 700; color: #000; }
                </style>
        </head>
        <body>
            <div class="print-frame">
                <div class="print-content">
                    <img src="assets/images/image.png" class="watermark-logo" alt="Watermark Crest">

                        <div class="header-bar">
                            <div class="logo-box">
                                <img src="assets/images/image.png" alt="Logo">
                            </div>
                            <div class="title-box">
                                <h1 class="college-en">Anwariyya Arabic College</h1>
                                <div class="college-ml">അൻവരിയ്യ അറബിക് കോളേജ്</div>
                                <div class="doc-badge">${title}</div>
                            </div>
                            <div class="media-box">
                                ${qrHTML}
                                ${studentPhotoHTML}
                            </div>
                        </div>

                        <div style="margin-top:14px;">
                            ${cleanDisplayHTML}
                        </div>
                </div>

                <div class="footer-signatures">
                    <div class="sig-block">
                        <div class="sig-line">Date & Stamp</div>
                    </div>
                    <div class="sig-block">
                        <div class="sig-line">Controller of Examinations</div>
                    </div>
                    <div class="sig-block">
                        <div class="sig-line">Principal / College Seal</div>
                    </div>
                </div>
            </div>
        </body>
    </html>`;

                const printWindow = window.open('', '_blank', 'height=650,width=900');
                if (!printWindow) {
                    alert("Popup blocker prevented printing. Please allow popups and try again.");
                    return;
                }
                printWindow.document.write(docHTML);
                printWindow.document.close();
                printWindow.focus();
                setTimeout(function () {
                    printWindow.print();
                }, 400);
            });
        }
    }

    // --- Dynamic Footer Fetching (From Internet) ---
    const footerElement = document.querySelector('footer');
    if (footerElement) {
        // 1. Host a JSON file on GitHub (Gist or Repo) and paste the 'Raw' URL here.
        // Example JSON structure: { "collegeName": "Anwariyya", "location": "Palakkad", "phone": "+91...", "email": "..." }
        const footerApiUrl = 'https://raw.githubusercontent.com/YOUR_USERNAME/YOUR_REPO/main/footer.json';

        // 2. Default fallback data (Used if the internet is down or the URL above is invalid)
        const defaultFooterData = {
            collegeName: 'Anwariyya Arabic College',
            location: 'MUEENABAD, BEEVIPADI, NELLAYA (P.O), PALAKKAD (DIST), KERALA - PIN : 679 335',
            phone: '0466 - 2288 178, 9961 388 178',
            email: 'anwariyya300@gmail.com',
            website: 'www.anwariyya.in',
            copyright: 'All Rights Reserved.',
            logo: 'assets/images/image.png'
        };

        const renderFooter = (data) => {
            if (footerElement.querySelector('.row')) return; // Preserve structured multi-column footer in index.html
            footerElement.innerHTML = `
        < div class="container d-flex flex-column align-items-center" >
            ${data.logo ? `<img src="${data.logo}" class="footer_img mb-3" alt="College Logo" style="width: 60px; height: 60px; border-radius: 50%;">` : ''}
                    <h4 class="mb-2 fw-bold">${data.collegeName}</h4>
                    <p class="mb-1"><i class="bi bi-geo-alt-fill text-warning me-2"></i>${data.location}</p>
                    <p class="mb-2">
                        ${data.phone ? `<i class="bi bi-telephone-fill text-info me-1"></i> ${data.phone} &nbsp;|&nbsp; ` : ''}
                        <i class="bi bi-envelope-fill text-danger me-1"></i> ${data.email}
                        ${data.website ? ` &nbsp;|&nbsp; <i class="bi bi-globe text-success me-1"></i> ${data.website}` : ''}
                    </p>
                    <div class="w-100 border-top border-secondary my-3 opacity-50"></div>
                    <p class="mb-0 small text-light opacity-75">&copy; ${new Date().getFullYear()} ${data.collegeName}. ${data.copyright}</p>
                </div >
    `;
        };

        fetch(footerApiUrl)
            .then(response => response.ok ? response.json() : defaultFooterData)
            .then(data => renderFooter(data))
            .catch(error => {
                console.warn('Using default footer data (Internet fetch failed):', error);
                renderFooter(defaultFooterData);
            });
    }
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}