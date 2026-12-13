const defaultConfig = {
    name: "Joe's Rapid Plumbing",
    tagline: "Fast, reliable plumbing and emergency repairs in Austin.",
    phone: "+1 512-555-0192",
    address: "1420 South Congress Ave, Austin, TX 78704",
    services: [
        {
            title: "24/7 Emergency Repairs",
            price: "Free Estimate",
            category: "Emergency",
            description: "Rapid response for burst pipes, major leaks, and plumbing emergencies any time of day or night."
        },
        {
            title: "Water Heater Installation",
            price: "Free Estimate",
            category: "Installations",
            description: "Professional installation and repair of traditional tank and modern tankless water heater systems."
        },
        {
            title: "Drain Cleaning",
            price: "$99+",
            category: "Maintenance",
            description: "Advanced hydro-jetting and snaking to clear stubborn clogs and restore smooth drainage."
        }
    ]
};

const defaultLeads = [
    {
        date: "2025-05-14 14:32",
        name: "Marcus Vance",
        phone: "(512) 555-0188",
        service: "Emergency Repair",
        address: "78704",
        notes: "Water heater leaking heavily in garage."
    }
];

// Initialize local storage config & leads if not present
function initStorage() {
    if (!localStorage.getItem('site_config')) {
        localStorage.setItem('site_config', JSON.stringify(defaultConfig));
    }
    if (!localStorage.getItem('site_leads')) {
        localStorage.setItem('site_leads', JSON.stringify(defaultLeads));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initStorage();

    // Detect if on Admin page or Index page
    if (document.body.classList.contains('admin-body')) {
        initAdmin();
    } else {
        initIndex();
    }
});

/* ==================== INDEX PAGE LOGIC ==================== */
function initIndex() {
    loadSiteConfig();
    setupCalculator();
    setupPlanner();
    setupLeadForm();
    setupMobileMenu();

    document.getElementById('current-year').textContent = new Date().getFullYear();
}

function loadSiteConfig() {
    const config = JSON.parse(localStorage.getItem('site_config'));
    
    document.getElementById('page-title').textContent = `${config.name} | ${config.tagline}`;
    document.getElementById('biz-name').textContent = config.name;
    document.getElementById('hero-tagline').textContent = config.tagline;
    document.getElementById('biz-address').textContent = `📍 ${config.address}`;
    document.getElementById('top-phone').textContent = config.phone;
    document.getElementById('top-phone').setAttribute('href', `tel:${config.phone.replace(/\s+/g, '')}`);
    document.getElementById('hero-phone-btn').textContent = `📞 Call ${config.phone}`;
    document.getElementById('hero-phone-btn').setAttribute('href', `tel:${config.phone.replace(/\s+/g, '')}`);
    document.getElementById('footer-biz-name').textContent = config.name;
    document.getElementById('footer-address').textContent = config.address;
    document.getElementById('footer-phone').textContent = `Phone: ${config.phone}`;

    // Render Services Grid
    const servicesGrid = document.getElementById('services-grid');
    if (servicesGrid && config.services) {
        servicesGrid.innerHTML = '';
        config.services.forEach(srv => {
            const card = document.createElement('div');
            card.className = 'service-card';
            card.innerHTML = `
                <div>
                    <span class="hero-badge" style="margin-bottom:0.75rem;">${srv.category || 'Service'}</span>
                    <h3>${srv.title}</h3>
                    <div class="service-price">${srv.price}</div>
                    <p>${srv.description}</p>
                </div>
                <a href="#contact" class="btn btn-secondary btn-sm">Request This Service</a>
            `;
            servicesGrid.appendChild(card);
        });
    }
}

function setupCalculator() {
    const checkboxes = document.querySelectorAll('input[name="service-type"]');
    const resultDisplay = document.getElementById('calc-result');
    const applyBtn = document.getElementById('apply-calc-btn');

    function updateCalc() {
        let total = 0;
        let selectedNames = [];
        checkboxes.forEach(cb => {
            if (cb.checked) {
                total += parseInt(cb.value);
                selectedNames.push(cb.getAttribute('data-name'));
            }
        });
        resultDisplay.textContent = `$${total}`;
        if (applyBtn) {
            applyBtn.onclick = () => {
                document.getElementById('client-notes').value = `Estimated services selected: ${selectedNames.join(', ')} (Est. $${total})`;
            };
        }
    }

    checkboxes.forEach(cb => cb.addEventListener('change', updateCalc));
}

function setupPlanner() {
    const plannerBtn = document.getElementById('calc-planner');
    if (!plannerBtn) return;

    plannerBtn.addEventListener('click', () => {
        const size = document.getElementById('household-size').value;
        const pref = document.getElementById('heater-pref').value;
        const resultBox = document.getElementById('planner-result');
        const outputText = document.getElementById('planner-output-text');

        let rec = "";
        if (pref === 'tankless') {
            if (size === '1-2') rec = "Compact 120-150K BTU Tankless Water Heater. Provides endless hot water and maximizes utility space.";
            else if (size === '3-4') rec = "Standard 180K BTU Tankless Water Heater. Easily supports simultaneous showers and appliance usage.";
            else rec = "High-Capacity Commercial-Grade Tankless Water Heater or dual units for heavy household demand.";
        } else {
            if (size === '1-2') rec = "40-Gallon Traditional Tank Water Heater. Reliable, energy-efficient, and budget-friendly.";
            else if (size === '3-4') rec = "50-Gallon Traditional Tank Water Heater. The ideal standard for average family hot water consumption.";
            else rec = "75-Gallon Traditional Tank Water Heater or Dual Tank Setup to ensure zero hot water shortages.";
        }

        outputText.textContent = rec;
        resultBox.classList.remove('hidden');
    });
}

function setupLeadForm() {
    const form = document.getElementById('lead-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const newLead = {
            date: new Date().toISOString().slice(0, 16).replace('T', ' '),
            name: document.getElementById('client-name').value,
            phone: document.getElementById('client-phone').value,
            service: document.getElementById('client-service').value,
            address: document.getElementById('client-address').value || 'Not provided',
            notes: document.getElementById('client-notes').value || 'None'
        };

        const leads = JSON.parse(localStorage.getItem('site_leads')) || [];
        leads.unshift(newLead);
        localStorage.setItem('site_leads', JSON.stringify(leads));

        form.reset();
        const successDiv = document.getElementById('form-success');
        successDiv.classList.remove('hidden');
        setTimeout(() => successDiv.classList.add('hidden'), 5000);
    });
}

function setupMobileMenu() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (toggle && navLinks) {
        toggle.addEventListener('click', () => {
            navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
            if (navLinks.style.display === 'flex') {
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '75px';
                navLinks.style.left = '0';
                navLinks.style.width = '100%';
                navLinks.style.background = 'white';
                navLinks.style.padding = '1.5rem';
                navLinks.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
            }
        });
    }
}


/* ==================== ADMIN PAGE LOGIC ==================== */
function initAdmin() {
    const loginForm = document.getElementById('login-form');
    const loginGate = document.getElementById('login-gate');
    const adminDashboard = document.getElementById('admin-dashboard');
    const logoutBtn = document.getElementById('logout-btn');
    const loginError = document.getElementById('login-error');

    // Check if already logged in during session
    if (sessionStorage.getItem('admin_logged_in') === 'true') {
        loginGate.classList.add('hidden');
        adminDashboard.classList.remove('hidden');
        loadAdminData();
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pass = document.getElementById('admin-password').value;
            if (pass === 'demo1234') {
                sessionStorage.setItem('admin_logged_in', 'true');
                loginGate.classList.add('hidden');
                adminDashboard.classList.remove('hidden');
                loadAdminData();
            } else {
                loginError.classList.remove('hidden');
            }
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('admin_logged_in');
            window.location.reload();
        });
    }

    setupAdminTabs();
    setupConfigEditor();
    setupLeadsManagement();
}

function setupAdminTabs() {
    const tabBtns = document.querySelectorAll('.admin-tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.admin-tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            const target = document.getElementById(btn.getAttribute('data-tab'));
            if (target) target.classList.add('active');
        });
    });
}

function loadAdminData() {
    // Load Leads Table
    const leads = JSON.parse(localStorage.getItem('site_leads')) || [];
    document.getElementById('stat-lead-count').textContent = leads.length;
    const tbody = document.getElementById('leads-table-body');
    tbody.innerHTML = '';

    if (leads.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--gray);">No customer leads or bookings yet.</td></tr>`;
    } else {
        leads.forEach(l => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${l.date}</td>
                <td><strong>${l.name}</strong></td>
                <td><a href="tel:${l.phone}" style="color:var(--primary);">${l.phone}</a></td>
                <td><span class="hero-badge" style="margin-bottom:0;">${l.service}</span></td>
                <td>${l.address}</td>
                <td>${l.notes}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    // Load Config Form
    const config = JSON.parse(localStorage.getItem('site_config'));
    document.getElementById('cfg-name').value = config.name;
    document.getElementById('cfg-phone').value = config.phone;
    document.getElementById('cfg-tagline').value = config.tagline;
    document.getElementById('cfg-address').value = config.address;

    const srvEditor = document.getElementById('services-editor-container');
    srvEditor.innerHTML = '';
    config.services.forEach((srv, idx) => {
        const div = document.createElement('div');
        div.className = 'form-card-editor';
        div.innerHTML = `
            <div class="form-row">
                <div class="form-group">
                    <label>Service #${idx + 1} Title</label>
                    <input type="text" class="form-control srv-title" value="${srv.title}" required>
                </div>
                <div class="form-group">
                    <label>Price / Rate</label>
                    <input type="text" class="form-control srv-price" value="${srv.price}" required>
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea class="form-control srv-desc" rows="2" required>${srv.description}</textarea>
            </div>
            <hr style="margin: 1rem 0; border:0; border-top:1px solid var(--border);">
        `;
        srvEditor.appendChild(div);
    });
}

function setupConfigEditor() {
    const form = document.getElementById('config-form');
    const resetBtn = document.getElementById('reset-config-btn');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const titles = document.querySelectorAll('.srv-title');
            const prices = document.querySelectorAll('.srv-price');
            const descs = document.querySelectorAll('.srv-desc');

            let updatedServices = [];
            for (let i = 0; i < titles.length; i++) {
                updatedServices.push({
                    title: titles[i].value,
                    price: prices[i].value,
                    category: defaultConfig.services[i]?.category || 'General',
                    description: descs[i].value
                });
            }

            const updatedConfig = {
                name: document.getElementById('cfg-name').value,
                phone: document.getElementById('cfg-phone').value,
                tagline: document.getElementById('cfg-tagline').value,
                address: document.getElementById('cfg-address').value,
                services: updatedServices
            };

            localStorage.setItem('site_config', JSON.stringify(updatedConfig));

            const successDiv = document.getElementById('save-success');
            successDiv.classList.remove('hidden');
            setTimeout(() => successDiv.classList.add('hidden'), 4000);
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to reset all content and pricing back to default?')) {
                localStorage.setItem('site_config', JSON.stringify(defaultConfig));
                loadAdminData();
                alert('Successfully reset to default configuration.');
            }
        });
    }
}

function setupLeadsManagement() {
    const clearBtn = document.getElementById('clear-leads-btn');
    const exportBtn = document.getElementById('export-json-btn');

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to delete all customer leads?')) {
                localStorage.setItem('site_leads', JSON.stringify([]));
                loadAdminData();
            }
        });
    }

    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            const leads = localStorage.getItem('site_leads');
            const blob = new Blob([leads], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'joes-plumbing-leads.json';
            a.click();
        });
    }
}