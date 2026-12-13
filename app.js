const DEFAULT_CONFIG = {
    name: "Joe's Rapid Plumbing",
    category: "Plumber",
    address: "1420 South Congress Ave, Austin, TX 78704",
    phone: "+1 512-555-0192",
    email: "owner@joesrapidplumbing-example.com",
    rating: "4.8",
    tagline: "Fast, reliable plumbing and emergency repairs in Austin.",
    services: [
        {
            title: "24/7 Emergency Plumbing Repair",
            price: "Call for Rate",
            category: "Emergency",
            description: "Immediate dispatch for burst pipes, major leaks, and overflowing toilets any time of day."
        },
        {
            title: "Water Heater Installation",
            price: "Free Estimate",
            category: "Installations",
            description: "Expert installation and replacement of traditional and tankless water heating systems."
        },
        {
            title: "Drain Cleaning & Unclogging",
            price: "$99+",
            category: "Maintenance",
            description: "Professional clearing of stubborn kitchen, bathroom, and main sewer line clogs."
        }
    ]
};

const INITIAL_LEADS = [
    {
        date: new Date(Date.now() - 3600000 * 3).toLocaleString(),
        name: "Sarah Jenkins",
        phone: "(512) 555-8391",
        service: "Emergency Repair",
        address: "804 Barton Springs Rd, Austin",
        notes: "Kitchen sink is completely backed up and overflowing."
    }
];

// Helper to get configuration
function getConfig() {
    const saved = localStorage.getItem('site_config');
    return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
}

// Helper to save configuration
function saveConfig(config) {
    localStorage.setItem('site_config', JSON.stringify(config));
}

// Helper to get leads
function getLeads() {
    const saved = localStorage.getItem('site_leads');
    return saved ? JSON.parse(saved) : INITIAL_LEADS;
}

// Helper to save leads
function saveLeads(leads) {
    localStorage.setItem('site_leads', JSON.stringify(leads));
}

document.addEventListener('DOMContentLoaded', () => {
    const config = getConfig();

    // 1. FRONTEND LOGIC (index.html)
    if (document.getElementById('page-title')) {
        // Update Text Elements
        document.getElementById('page-title').textContent = `${config.name} | ${config.tagline}`;
        document.getElementById('brand-name').textContent = config.name;
        document.getElementById('hero-tagline').textContent = config.tagline;
        document.getElementById('hero-address').textContent = `📍 ${config.address}`;
        document.getElementById('hero-phone').textContent = `Call Now: ${config.phone}`;
        document.getElementById('top-phone').textContent = `📞 ${config.phone}`;
        document.getElementById('top-phone').href = `tel:${config.phone}`;
        document.getElementById('hero-phone').href = `tel:${config.phone}`;
        
        document.getElementById('footer-brand').textContent = config.name;
        document.getElementById('footer-address').textContent = config.address;
        document.getElementById('footer-phone').textContent = `Phone: ${config.phone}`;

        // Render Services Grid
        const servicesContainer = document.getElementById('services-container');
        if (servicesContainer) {
            servicesContainer.innerHTML = config.services.map(s => `
                <div class="service-card">
                    <div>
                        <div class="service-header">
                            <span class="service-category">${s.category}</span>
                            <span class="service-price">${s.price}</span>
                        </div>
                        <h3>${s.title}</h3>
                        <p>${s.description}</p>
                    </div>
                    <div class="mt-4">
                        <a href="#booking" class="btn btn-accent btn-full" style="padding: 8px;">Book Service</a>
                    </div>
                </div>
            `).join('');
        }

        // Instant Quote Calculator Logic
        const calcService = document.getElementById('calc-service-type');
        const calcUrgency = document.getElementById('calc-urgency');
        const calcOutput = document.getElementById('calc-output');

        function updateCalculator() {
            let base = 150;
            const serviceVal = calcService.value;
            const urgencyVal = calcUrgency.value;

            if (serviceVal === 'emergency') base = 250;
            if (serviceVal === 'waterheater') base = 800;
            if (serviceVal === 'drain') base = 99;
            if (serviceVal === 'leak') base = 175;

            if (urgencyVal === 'priority') base *= 1.25;
            if (urgencyVal === 'emergency') base *= 1.5;

            const high = Math.round(base * 1.5);
            calcOutput.textContent = `$${Math.round(base)} - $${high}`;
        }

        if (calcService && calcUrgency) {
            calcService.addEventListener('change', updateCalculator);
            calcUrgency.addEventListener('change', updateCalculator);
            updateCalculator();
        }

        // Lead Form Submission
        const leadForm = document.getElementById('lead-form');
        if (leadForm) {
            leadForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const newLead = {
                    date: new Date().toLocaleString(),
                    name: document.getElementById('client-name').value,
                    phone: document.getElementById('client-phone').value,
                    service: document.getElementById('client-service').value,
                    address: document.getElementById('client-address').value,
                    notes: document.getElementById('client-notes').value || 'None'
                };

                const leads = getLeads();
                leads.unshift(newLead);
                saveLeads(leads);

                leadForm.reset();
                const successMsg = document.getElementById('form-success');
                successMsg.classList.remove('hidden');
                setTimeout(() => successMsg.classList.add('hidden'), 5000);
            });
        }
    }

    // 2. ADMIN DASHBOARD LOGIC (admin.html)
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        const loginGate = document.getElementById('login-gate');
        const adminDashboard = document.getElementById('admin-dashboard');
        const loginError = document.getElementById('login-error');
        const logoutBtn = document.getElementById('logout-btn');

        // Check session storage for login status
        if (sessionStorage.getItem('admin_logged_in') === 'true') {
            loginGate.classList.add('hidden');
            adminDashboard.classList.remove('hidden');
            initAdminPanel();
        }

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const pass = document.getElementById('admin-pass').value;
            if (pass === 'demo1234') {
                sessionStorage.setItem('admin_logged_in', 'true');
                loginGate.classList.add('hidden');
                adminDashboard.classList.remove('hidden');
                initAdminPanel();
            } else {
                loginError.classList.remove('hidden');
            }
        });

        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('admin_logged_in');
            window.location.reload();
        });
    }
});

function initAdminPanel() {
    const config = getConfig();
    
    // Populate Config Form Inputs
    document.getElementById('cfg-name').value = config.name;
    document.getElementById('cfg-phone').value = config.phone;
    document.getElementById('cfg-email').value = config.email;
    document.getElementById('cfg-rating').value = config.rating;
    document.getElementById('cfg-address').value = config.address;
    document.getElementById('cfg-tagline').value = config.tagline;

    // Render Services Editor
    renderServicesEditor(config.services);

    // Render Leads Table
    renderLeadsTable();

    // Tab Switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.tab).classList.add('active');
        });
    });

    // Save Config Form
    const configForm = document.getElementById('config-form');
    configForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Collect services data
        const serviceBlocks = document.querySelectorAll('.service-edit-block');
        const updatedServices = [];
        serviceBlocks.forEach(block => {
            updatedServices.push({
                title: block.querySelector('.srv-title').value,
                price: block.querySelector('.srv-price').value,
                category: block.querySelector('.srv-category').value,
                description: block.querySelector('.srv-desc').value
            });
        });

        const updatedConfig = {
            name: document.getElementById('cfg-name').value,
            phone: document.getElementById('cfg-phone').value,
            email: document.getElementById('cfg-email').value,
            rating: document.getElementById('cfg-rating').value,
            address: document.getElementById('cfg-address').value,
            tagline: document.getElementById('cfg-tagline').value,
            services: updatedServices
        };

        saveConfig(updatedConfig);
        showToast('Configuration saved successfully!');
    });

    // Reset Config Button
    document.getElementById('reset-btn').addEventListener('click', () => {
        if (confirm('Reset all content to default settings?')) {
            localStorage.removeItem('site_config');
            window.location.reload();
        }
    });

    // Clear Leads Button
    document.getElementById('clear-leads-btn').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all customer leads?')) {
            saveLeads([]);
            renderLeadsTable();
            showToast('All leads cleared.');
        }
    });

    // Export JSON Button
    document.getElementById('export-json-btn').addEventListener('click', () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(getLeads(), null, 2));
        const downloadAnchor = document.createElement('a');
        downloadAnchor.setAttribute("href", dataStr);
        downloadAnchor.setAttribute("download", "joes_plumbing_leads.json");
        document.body.appendChild(downloadAnchor);
        downloadAnchor.click();
        downloadAnchor.remove();
    });
}

function renderServicesEditor(services) {
    const container = document.getElementById('services-editor-container');
    container.innerHTML = services.map((s, index) => `
        <div class="service-edit-block">
            <h4>Service #${index + 1}</h4>
            <div class="form-row">
                <div class="form-group">
                    <label>Title</label>
                    <input type="text" class="srv-title" value="${s.title}" required>
                </div>
                <div class="form-group">
                    <label>Price / Rate</label>
                    <input type="text" class="srv-price" value="${s.price}" required>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Category</label>
                    <input type="text" class="srv-category" value="${s.category}" required>
                </div>
            </div>
            <div class="form-group">
                <label>Description</label>
                <textarea class="srv-desc" rows="2" required>${s.description}</textarea>
            </div>
        </div>
    `).join('');
}

function renderLeadsTable() {
    const leads = getLeads();
    document.getElementById('lead-count').textContent = leads.length;
    const tbody = document.getElementById('leads-table-body');
    
    if (leads.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="text-center" style="text-align:center; padding: 30px; color: #64748b;">No customer leads found.</td></tr>`;
        return;
    }

    tbody.innerHTML = leads.map(l => `
        <tr>
            <td>${l.date}</td>
            <td><strong>${l.name}</strong></td>
            <td><a href="tel:${l.phone}">${l.phone}</a></td>
            <td><span class="service-category">${l.service}</span></td>
            <td>${l.address}</td>
            <td>${l.notes}</td>
        </tr>
    `).join('');
}

function showToast(msg) {
    const toast = document.getElementById('admin-toast');
    toast.textContent = msg;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 4000);
}