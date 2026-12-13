document.addEventListener('DOMContentLoaded', () => {
    // Default Config Blueprint
    const defaultConfig = {
        name: "Joe's Rapid Plumbing",
        tagline: "Fast, reliable plumbing and emergency repairs in Austin.",
        address: "1420 South Congress Ave, Austin, TX 78704",
        phone: "+1 512-555-0192",
        email: "owner@joesrapidplumbing-example.com",
        rating: "4.8",
        services: [
            {
                title: "24/7 Emergency Plumbing",
                price: "Call for Rate",
                category: "Emergency",
                description: "Rapid response dispatch for burst pipes, major leaks, and overflowing toilets."
            },
            {
                title: "Water Heater Installation",
                price: "Free Estimate",
                category: "Installation",
                description: "Expert installation and replacement of standard tank and tankless water heaters."
            },
            {
                title: "Drain Cleaning & Hydro Jetting",
                price: "$149+",
                category: "Maintenance",
                description: "Advanced clearing of tough clogs and grease buildup in your main sewer lines."
            }
        ]
    };

    // Helper to get config
    function getConfig() {
        const stored = localStorage.getItem('site_config');
        return stored ? JSON.parse(stored) : defaultConfig;
    }

    // Helper to save config
    function saveConfig(config) {
        localStorage.setItem('site_config', JSON.stringify(config));
    }

    // -----------------------------------------------------
    // INDEX.HTML LOGIC
    // -----------------------------------------------------
    if (document.getElementById('page-title')) {
        const config = getConfig();
        
        // Apply config to DOM
        document.getElementById('page-title').innerText = `${config.name} | ${config.tagline}`;
        document.getElementById('brand-name').innerText = config.name;
        document.getElementById('hero-tagline').innerText = config.tagline;
        document.getElementById('hero-address').innerHTML = `<i class="fa-solid fa-location-dot"></i> ${config.address}`;
        document.getElementById('emergency-phone-btn').innerHTML = `<i class="fa-solid fa-phone-volume"></i> ${config.phone}`;
        document.getElementById('emergency-phone-btn').href = `tel:${config.phone.replace(/[^\d+]/g, '')}`;
        document.getElementById('contact-phone').innerText = config.phone;
        document.getElementById('contact-email').innerText = config.email;
        document.getElementById('contact-address').innerText = config.address;
        document.getElementById('footer-brand').innerText = config.name;

        // Render Services
        const servicesContainer = document.getElementById('services-container');
        if (servicesContainer && config.services) {
            servicesContainer.innerHTML = config.services.map(s => `
                <div class="service-card">
                    <div>
                        <div class="service-card-top">
                            <span class="service-category">${s.category}</span>
                            <span class="service-price">${s.price}</span>
                        </div>
                        <h3>${s.title}</h3>
                        <p>${s.description}</p>
                    </div>
                    <a href="#contact" class="btn btn-outline btn-sm">Book This Service</a>
                </div>
            `).join('');
        }

        // Mobile menu toggle
        const mobileToggle = document.getElementById('mobileToggle');
        const navMenu = document.getElementById('navMenu');
        if (mobileToggle && navMenu) {
            mobileToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
            });
        }

        // Instant Calculator Logic
        const calcService = document.getElementById('calcServiceType');
        const calcUrgency = document.getElementById('calcUrgency');
        const calcMember = document.getElementById('calcMember');
        const calcResult = document.getElementById('calcResult');
        const applyCalcBtn = document.getElementById('applyCalcBtn');

        function updateCalculator() {
            if (!calcService) return;
            let base = parseInt(calcService.value) || 0;
            let urgency = parseInt(calcUrgency.value) || 0;
            let discount = calcMember.checked ? parseInt(calcMember.value) : 0;
            let total = base + urgency + discount;
            if (total < 0) total = 0;
            calcResult.innerText = `$${total}`;
        }

        if (calcService && calcUrgency && calcMember) {
            calcService.addEventListener('change', updateCalculator);
            calcUrgency.addEventListener('change', updateCalculator);
            calcMember.addEventListener('change', updateCalculator);
            updateCalculator();
        }

        if (applyCalcBtn) {
            applyCalcBtn.addEventListener('click', () => {
                const serviceText = calcService.options[calcService.selectedIndex].text;
                document.getElementById('clientService').value = "General Plumbing";
                document.getElementById('clientNotes').value = `Estimated via online calculator: ${serviceText} (Total: ${calcResult.innerText})`;
            });
        }

        // FAQ Accordion
        const accordions = document.querySelectorAll('.accordion-header');
        accordions.forEach(btn => {
            btn.addEventListener('click', () => {
                const item = btn.parentElement;
                item.classList.toggle('active');
            });
        });

        // Lead Form Submission
        const leadForm = document.getElementById('leadForm');
        if (leadForm) {
            leadForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const lead = {
                    date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
                    name: document.getElementById('clientName').value,
                    phone: document.getElementById('clientPhone').value,
                    service: document.getElementById('clientService').value,
                    notes: document.getElementById('clientNotes').value
                };

                let leads = JSON.parse(localStorage.getItem('site_leads') || '[]');
                leads.unshift(lead);
                localStorage.setItem('site_leads', JSON.stringify(leads));

                leadForm.reset();
                const successDiv = document.getElementById('formSuccess');
                successDiv.style.display = 'block';
                setTimeout(() => {
                    successDiv.style.display = 'none';
                }, 5000);
            });
        }
    }

    // -----------------------------------------------------
    // ADMIN.HTML LOGIC
    // -----------------------------------------------------
    if (document.querySelector('.admin-body')) {
        const loginGate = document.getElementById('loginGate');
        const adminDashboard = document.getElementById('adminDashboard');
        const loginForm = document.getElementById('loginForm');
        const loginError = document.getElementById('loginError');
        const logoutBtn = document.getElementById('logoutBtn');

        // Check auth session
        if (sessionStorage.getItem('admin_auth') === 'true') {
            if(loginGate) loginGate.style.display = 'none';
            if(adminDashboard) adminDashboard.style.display = 'flex';
            loadAdminData();
        }

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const pass = document.getElementById('adminPassword').value;
                if (pass === 'demo1234') {
                    sessionStorage.setItem('admin_auth', 'true');
                    loginGate.style.display = 'none';
                    adminDashboard.style.display = 'flex';
                    loadAdminData();
                } else {
                    loginError.style.display = 'block';
                }
            });
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                sessionStorage.removeItem('admin_auth');
                window.location.reload();
            });
        }

        // Tabs
        const tabBtns = document.querySelectorAll('.tab-btn');
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                btn.classList.add('active');
                document.getElementById(btn.dataset.tab).classList.add('active');
            });
        });

        function loadAdminData() {
            const config = getConfig();
            document.getElementById('cfgName').value = config.name;
            document.getElementById('cfgPhone').value = config.phone;
            document.getElementById('cfgEmail').value = config.email;
            document.getElementById('cfgRating').value = config.rating;
            document.getElementById('cfgAddress').value = config.address;
            document.getElementById('cfgTagline').value = config.tagline;
            document.getElementById('cfgServices').value = JSON.stringify(config.services, null, 2);

            renderLeadsTable();
        }

        // Save Config Form
        const configForm = document.getElementById('configForm');
        if (configForm) {
            configForm.addEventListener('submit', (e) => {
                e.preventDefault();
                try {
                    const updatedConfig = {
                        name: document.getElementById('cfgName').value,
                        phone: document.getElementById('cfgPhone').value,
                        email: document.getElementById('cfgEmail').value,
                        rating: document.getElementById('cfgRating').value,
                        address: document.getElementById('cfgAddress').value,
                        tagline: document.getElementById('cfgTagline').value,
                        services: JSON.parse(document.getElementById('cfgServices').value)
                    };
                    saveConfig(updatedConfig);
                    const success = document.getElementById('saveSuccess');
                    success.style.display = 'inline-flex';
                    setTimeout(() => {
                        success.style.display = 'none';
                    }, 4000);
                } catch (err) {
                    alert('Invalid JSON in Services editor. Please check formatting.');
                }
            });
        }

        // Reset Config
        const resetConfigBtn = document.getElementById('resetConfigBtn');
        if (resetConfigBtn) {
            resetConfigBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to reset all content to default?')) {
                    localStorage.removeItem('site_config');
                    loadAdminData();
                    alert('Reset successful!');
                }
            });
        }

        // Leads table & actions
        function renderLeadsTable() {
            const tbody = document.getElementById('leadsTableBody');
            if (!tbody) return;
            
            let leads = JSON.parse(localStorage.getItem('site_leads') || '[]');
            // Pre-seed sample lead if empty for demo purposes
            if (leads.length === 0) {
                leads = [
                    {
                        date: "10/24/2025 09:14 AM",
                        name: "Marcus Thorne",
                        phone: "(512) 555-0144",
                        service: "Water Heater",
                        notes: "Water heater leaking from bottom tank near South Congress."
                    }
                ];
                localStorage.setItem('site_leads', JSON.stringify(leads));
            }

            tbody.innerHTML = leads.map(l => `
                <tr>
                    <td>${l.date}</td>
                    <td><strong>${l.name}</strong></td>
                    <td><a href="tel:${l.phone}">${l.phone}</a></td>
                    <td><span class="service-category">${l.service}</span></td>
                    <td>${l.notes}</td>
                </tr>
            `).join('');
        }

        const clearLeadsBtn = document.getElementById('clearLeadsBtn');
        if (clearLeadsBtn) {
            clearLeadsBtn.addEventListener('click', () => {
                if (confirm('Clear all customer leads?')) {
                    localStorage.removeItem('site_leads');
                    renderLeadsTable();
                }
            });
        }
    }
});