document.addEventListener('DOMContentLoaded', () => {
    // Default Config
    const defaultConfig = {
        name: "Joe's Rapid Plumbing",
        tagline: "Fast, reliable 24/7 emergency plumbing in Austin.",
        phone: "+1 512-555-0192",
        email: "owner@joesrapidplumbing-example.com",
        address: "1420 South Congress Ave, Austin, TX 78704",
        notes: "24/7 emergency repairs, water heater install, drain cleaning",
        services: [
            {
                title: "24/7 Emergency Repair",
                price: "Call for Rate",
                category: "Emergency",
                description: "Immediate dispatch for burst pipes, major leaks, and overflowing toilets."
            },
            {
                title: "Water Heater Installation",
                price: "Free Estimate",
                category: "Installation",
                description: "Professional replacement and installation of tankless and traditional water heaters."
            },
            {
                title: "Drain Cleaning & Clog Removal",
                price: "$99+",
                category: "Maintenance",
                description: "Advanced hydro-jetting and snaking to clear stubborn kitchen and bathroom drains."
            }
        ]
    };

    // Helper to get & set config
    function getConfig() {
        const saved = localStorage.getItem('site_config');
        return saved ? JSON.parse(saved) : defaultConfig;
    }

    function saveConfig(config) {
        localStorage.setItem('site_config', JSON.stringify(config));
    }

    // Populate Live Site Elements
    function initLiveSite() {
        const config = getConfig();

        // Text elements
        const brandNameEl = document.getElementById('brand-name');
        if (brandNameEl) brandNameEl.textContent = config.name;

        const pageTitleEl = document.getElementById('page-title');
        if (pageTitleEl) pageTitleEl.textContent = `${config.name} | ${config.tagline}`;

        const heroTaglineEl = document.getElementById('hero-tagline');
        if (heroTaglineEl) heroTaglineEl.textContent = config.tagline;

        const heroNotesEl = document.getElementById('hero-notes');
        if (heroNotesEl) heroNotesEl.textContent = config.notes;

        const bannerPhone = document.getElementById('banner-phone');
        if (bannerPhone) {
            bannerPhone.textContent = config.phone;
            bannerPhone.href = `tel:${config.phone}`;
        }

        const heroPhoneBtn = document.getElementById('hero-phone-btn');
        if (heroPhoneBtn) {
            heroPhoneBtn.innerHTML = `<i class="fa-solid fa-phone"></i> Call ${config.phone}`;
            heroPhoneBtn.href = `tel:${config.phone}`;
        }

        const footerBrand = document.getElementById('footer-brand');
        if (footerBrand) footerBrand.textContent = config.name;

        const footerTagline = document.getElementById('footer-tagline');
        if (footerTagline) footerTagline.textContent = config.tagline;

        const footerAddress = document.getElementById('footer-address');
        if (footerAddress) footerAddress.textContent = config.address;

        const footerPhone = document.getElementById('footer-phone');
        if (footerPhone) footerPhone.textContent = config.phone;

        const yearEl = document.getElementById('current-year');
        if (yearEl) yearEl.textContent = new Date().getFullYear();

        // Services grid
        const servicesGrid = document.getElementById('services-grid');
        if (servicesGrid && config.services) {
            servicesGrid.innerHTML = config.services.map(s => `
                <div class="service-card">
                    <div>
                        <span class="service-tag">${s.category}</span>
                        <h3>${s.title}</h3>
                        <p>${s.description}</p>
                    </div>
                    <div class="service-footer">
                        <span class="service-price">${s.price}</span>
                        <a href="#booking" class="btn btn-sm btn-outline">Book Now</a>
                    </div>
                </div>
            `).join('');
        }

        // Mobile Menu Toggle
        const mobileToggle = document.getElementById('mobile-toggle');
        const navMenu = document.getElementById('nav-menu');
        if (mobileToggle && navMenu) {
            mobileToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }

        // Interactive Cost Estimator
        const estService = document.getElementById('est-service');
        const estUrgency = document.getElementById('est-urgency');
        const estOutput = document.getElementById('est-output');

        function updateEstimate() {
            if (estService && estUrgency && estOutput) {
                const base = parseFloat(estService.value);
                const multiplier = parseFloat(estUrgency.value);
                const total = Math.round(base * multiplier);
                estOutput.textContent = `$${total}`;
            }
        }

        if (estService && estUrgency) {
            estService.addEventListener('change', updateEstimate);
            estUrgency.addEventListener('change', updateEstimate);
            updateEstimate();
        }

        // Quick Dispatch Form
        const quickForm = document.getElementById('hero-quick-form');
        if (quickForm) {
            quickForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(quickForm);
                const lead = {
                    date: new Date().toLocaleString(),
                    name: formData.get('name'),
                    phone: formData.get('phone'),
                    email: 'N/A (Quick Dispatch)',
                    issue: formData.get('issue'),
                    notes: 'Submitted via Quick Hero Dispatch Form'
                };
                saveLead(lead);
                alert('Emergency dispatch received! We are calling you immediately.');
                quickForm.reset();
            });
        }

        // Booking Form
        const bookingForm = document.getElementById('booking-form');
        const bookingSuccess = document.getElementById('booking-success');
        if (bookingForm) {
            bookingForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const formData = new FormData(bookingForm);
                const lead = {
                    date: new Date().toLocaleString(),
                    name: formData.get('name'),
                    phone: formData.get('phone'),
                    email: formData.get('email'),
                    issue: `Scheduled: ${formData.get('date')} (${formData.get('time')})`,
                    notes: formData.get('notes') || 'No additional notes'
                };
                saveLead(lead);
                if (bookingSuccess) bookingSuccess.classList.remove('hidden');
                bookingForm.reset();
                setTimeout(() => {
                    if (bookingSuccess) bookingSuccess.classList.add('hidden');
                }, 5000);
            });
        }
    }

    function saveLead(lead) {
        let leads = JSON.parse(localStorage.getItem('site_leads')) || [];
        leads.unshift(lead);
        localStorage.setItem('site_leads', JSON.stringify(leads));
    }

    // Admin Dashboard Logic
    function initAdmin() {
        const loginGate = document.getElementById('login-gate');
        const adminDashboard = document.getElementById('admin-dashboard');
        const loginForm = document.getElementById('login-form');
        const loginError = document.getElementById('login-error');
        const logoutBtn = document.getElementById('logout-btn');

        // Check session
        if (sessionStorage.getItem('admin_logged_in') === 'true') {
            if (loginGate) loginGate.classList.add('hidden');
            if (adminDashboard) adminDashboard.classList.remove('hidden');
            renderAdminData();
        }

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const pass = document.getElementById('admin-password').value;
                if (pass === 'demo1234') {
                    sessionStorage.setItem('admin_logged_in', 'true');
                    if (loginGate) loginGate.classList.add('hidden');
                    if (adminDashboard) adminDashboard.classList.remove('hidden');
                    renderAdminData();
                } else {
                    if (loginError) loginError.classList.remove('hidden');
                }
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                sessionStorage.removeItem('admin_logged_in');
                window.location.reload();
            });
        }

        // Tabs switcher
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtns.forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                btn.classList.add('active');
                const targetTab = document.getElementById(btn.getAttribute('data-tab'));
                if (targetTab) targetTab.classList.add('active');
            });
        });

        // Clear Leads
        const clearLeadsBtn = document.getElementById('clear-leads');
        if (clearLeadsBtn) {
            clearLeadsBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to clear all leads?')) {
                    localStorage.removeItem('site_leads');
                    renderLeadsTable();
                }
            });
        }

        // Export Leads
        const exportLeadsBtn = document.getElementById('export-leads');
        if (exportLeadsBtn) {
            exportLeadsBtn.addEventListener('click', () => {
                const leads = localStorage.getItem('site_leads') || '[]';
                const blob = new Blob([leads], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'plumbing_leads.json';
                a.click();
            });
        }

        // Content Form Save
        const contentForm = document.getElementById('content-form');
        if (contentForm) {
            contentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const config = getConfig();
                config.name = document.getElementById('edit-name').value;
                config.phone = document.getElementById('edit-phone').value;
                config.email = document.getElementById('edit-email').value;
                config.address = document.getElementById('edit-address').value;
                config.tagline = document.getElementById('edit-tagline').value;
                config.notes = document.getElementById('edit-notes').value;

                // Collect dynamic services
                const serviceCards = document.querySelectorAll('.service-edit-card');
                config.services = Array.from(serviceCards).map(card => ({
                    title: card.querySelector('.s-title').value,
                    price: card.querySelector('.s-price').value,
                    category: card.querySelector('.s-category').value,
                    description: card.querySelector('.s-desc').value
                }));

                saveConfig(config);
                const saveAlert = document.getElementById('save-alert');
                if (saveAlert) {
                    saveAlert.classList.remove('hidden');
                    setTimeout(() => saveAlert.classList.add('hidden'), 4000);
                }
            });
        }

        // Reset config
        const resetConfigBtn = document.getElementById('reset-config');
        if (resetConfigBtn) {
            resetConfigBtn.addEventListener('click', () => {
                if (confirm('Reset all content back to factory defaults?')) {
                    localStorage.removeItem('site_config');
                    window.location.reload();
                }
            });
        }
    }

    function renderAdminData() {
        renderLeadsTable();
        renderContentEditor();
    }

    function renderLeadsTable() {
        // Seed initial sample lead if none exist
        if (!localStorage.getItem('site_leads')) {
            const sampleLeads = [
                {
                    date: new Date().toLocaleString(),
                    name: "Robert Taylor",
                    phone: "512-555-9876",
                    email: "robert@example.com",
                    issue: "Water Heater Diagnostic & Flush",
                    notes: "Water heater making popping noises and running lukewarm."
                }
            ];
            localStorage.setItem('site_leads', JSON.stringify(sampleLeads));
        }

        const leads = JSON.parse(localStorage.getItem('site_leads')) || [];
        const tbody = document.getElementById('leads-table-body');
        const countEl = document.getElementById('lead-count');
        if (countEl) countEl.textContent = leads.length;

        if (tbody) {
            if (leads.length === 0) {
                tbody.innerHTML = `<tr><td colspan="5" class="text-center text-muted">No customer leads or bookings yet.</td></tr>`;
            } else {
                tbody.innerHTML = leads.map(l => `
                    <tr>
                        <td>${l.date}</td>
                        <td><strong>${l.name}</strong></td>
                        <td>${l.phone}<br><small>${l.email}</small></td>
                        <td><span class="service-tag">${l.issue}</span></td>
                        <td>${l.notes}</td>
                    </tr>
                `).join('');
            }
        }
    }

    function renderContentEditor() {
        const config = getConfig();
        document.getElementById('edit-name').value = config.name;
        document.getElementById('edit-phone').value = config.phone;
        document.getElementById('edit-email').value = config.email;
        document.getElementById('edit-address').value = config.address;
        document.getElementById('edit-tagline').value = config.tagline;
        document.getElementById('edit-notes').value = config.notes;

        const servicesContainer = document.getElementById('services-editor-container');
        if (servicesContainer && config.services) {
            servicesContainer.innerHTML = config.services.map((s, idx) => `
                <div class="service-edit-card card mb-3">
                    <h4>Service #${idx + 1}</h4>
                    <div class="form-grid mt-2">
                        <div class="form-group">
                            <label>Title</label>
                            <input type="text" class="s-title" value="${s.title}" required>
                        </div>
                        <div class="form-group">
                            <label>Price</label>
                            <input type="text" class="s-price" value="${s.price}" required>
                        </div>
                        <div class="form-group">
                            <label>Category</label>
                            <input type="text" class="s-category" value="${s.category}" required>
                        </div>
                    </div>
                    <div class="form-group mt-2">
                        <label>Description</label>
                        <textarea class="s-desc" rows="2" required>${s.description}</textarea>
                    </div>
                </div>
            `).join('');
        }
    }

    // Run corresponding initializers based on present DOM elements
    if (document.getElementById('services-grid')) {
        initLiveSite();
    }
    if (document.getElementById('admin-dashboard') || document.getElementById('login-gate')) {
        initAdmin();
    }
});