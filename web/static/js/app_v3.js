document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM Content Loaded - CyberStrikeAI Script Starting");
    // Theme Toggle Logic
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    
    // Check for saved theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    body.setAttribute('data-theme', savedTheme);
    body.className = `theme-${savedTheme}`;
    updateThemeIcon(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        body.setAttribute('data-theme', newTheme);
        body.className = `theme-${newTheme}`;
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });

    function updateThemeIcon(theme) {
        if (!themeToggle) return;
        const icon = themeToggle.querySelector('i');
        if (!icon) return;
        
        console.log("Updating theme icon for:", theme);
        if (theme === 'dark') {
            icon.setAttribute('data-lucide', 'sun');
        } else {
            icon.setAttribute('data-lucide', 'moon');
        }
        if (window.lucide) {
            lucide.createIcons();
        }
    }

    // Force initial theme application
    body.setAttribute('data-theme', savedTheme);
    body.classList.remove('theme-light', 'theme-dark');
    body.classList.add(`theme-${savedTheme}`);
    console.log("Theme applied:", savedTheme);

    // Data Fetching and Rendering
    const fetchTools = async () => {
        console.log("Fetching tools...");
        try {
            const resp = await fetch('/api/tools');
            console.log("Tools response status:", resp.status);
            const data = await resp.json();
            console.log("Tools data:", data);
            const toolsGrid = document.querySelector('.tools-grid');
            if (data.tools && data.tools.length > 0) {
                toolsGrid.innerHTML = data.tools.map(tool => `
                    <div class="stat-card tool-card">
                        <div class="stat-icon"><i data-lucide="wrench"></i></div>
                        <div class="stat-value" style="font-size: 1.2rem;">${tool}</div>
                        <div class="stat-label">Security Tool</div>
                        <button class="btn btn-primary btn-sm" style="margin-top: 12px; font-size: 0.75rem;">Configure</button>
                    </div>
                `).join('');
                if (window.lucide) lucide.createIcons();
            }
        } catch (e) { console.error("Failed to fetch tools", e); }
    };

    const fetchVulnerabilities = async () => {
        console.log("Fetching vulnerabilities...");
        try {
            const resp = await fetch('/api/vulnerabilities');
            console.log("Vuln response status:", resp.status);
            const data = await resp.json();
            console.log("Vuln data:", data);
            const tbody = document.querySelector('#vulnerabilities tbody');
            if (data.vulnerabilities) {
                tbody.innerHTML = data.vulnerabilities.map(v => `
                    <tr>
                        <td>${v.id}</td>
                        <td><span class="severity-badge ${v.severity.toLowerCase()}">${v.severity}</span></td>
                        <td>${v.title}</td>
                        <td>${v.target}</td>
                        <td>${v.status}</td>
                        <td><button class="btn btn-outline btn-sm">View</button></td>
                    </tr>
                `).join('');
            }
        } catch (e) { console.error("Failed to fetch vulnerabilities", e); }
    };

    // Navigation Logic
    const navItems = document.querySelectorAll('nav li');
    const sections = document.querySelectorAll('.page-section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const pageId = item.getAttribute('data-page');
            console.log("Navigating to:", pageId);
            
            // Update nav active state
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            
            // Switch sections
            sections.forEach(section => {
                section.classList.remove('active');
                if (section.id === pageId) {
                    section.classList.add('active');
                }
            });
            
            // On-demand fetching
            if (pageId === 'tools') fetchTools();
            if (pageId === 'vulnerabilities') fetchVulnerabilities();
            
            // Special handling for chat focus
            if (pageId === 'chat') {
                const textarea = document.querySelector('.chat-input-area textarea');
                if (textarea) textarea.focus();
            }
        });
    });

    // Chat UI Interactions
    const chatInput = document.querySelector('.chat-input-area textarea');
    const sendBtn = document.querySelector('.btn-send');
    const messagesContainer = document.querySelector('.messages-container');

    const addMessage = (content, role = 'user') => {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${role}`;
        
        const avatar = document.createElement('div');
        avatar.className = 'avatar';
        avatar.innerHTML = role === 'user' ? 'U' : '<i data-lucide="bot"></i>';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'content';
        contentDiv.innerHTML = content;
        
        msgDiv.appendChild(avatar);
        msgDiv.appendChild(contentDiv);
        messagesContainer.appendChild(msgDiv);
        
        // Re-init lucide icons for the new bot avatar
        if (role === 'assistant') {
            lucide.createIcons();
        }
        
        // Scroll to bottom
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    };

    const handleSend = () => {
        const text = chatInput.value.trim();
        if (!text) return;
        
        addMessage(text, 'user');
        chatInput.value = '';
        
        // Mock assistant response
        setTimeout(() => {
            addMessage("I am processing your request using the <strong>Penetration Testing</strong> role toolset. One moment while I orchestrate the necessary tools.", "assistant");
        }, 1000);
    };

    if (sendBtn) {
        sendBtn.addEventListener('click', handleSend);
    }
    
    if (chatInput) {
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
            }
        });
    }

    // Initialize Lucide icons
    if (window.lucide) {
        window.lucide.createIcons();
    }
    
    // WebShell Tab Switching
    const shellTabs = document.querySelectorAll('.shell-tab');
    shellTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetTab = tab.getAttribute('data-tab');
            console.log("Switching shell tab to:", targetTab);
            
            shellTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Logic to switch view content would go here
            if (targetTab === 'terminal') {
                document.getElementById('shell-terminal').style.display = 'block';
            }
        });
    });

    // Role Selection Logic
    const roleSelector = document.getElementById('role-selector');
    if (roleSelector) {
        roleSelector.addEventListener('change', (e) => {
            const selectedRole = e.target.value;
            console.log("Role changed to:", selectedRole);
            
            // In a real app, this would update the system prompt
            const messagesList = document.getElementById('messages-list');
            const systemMsg = messagesList.querySelector('.message.system .content');
            systemMsg.innerHTML = `Role <strong>${selectedRole.replace('-', ' ')}</strong> activated. AI agent behavior updated with specialized prompts and tool restrictions.`;
        });
    }

    console.log("CyberStrikeAI Frontend Initialized in " + savedTheme + " mode");
    
    // Initial data fetch if on tools/vuln page
    const activeItem = document.querySelector('nav li.active');
    if (activeItem) {
        const activePage = activeItem.getAttribute('data-page');
        if (activePage === 'tools') fetchTools();
        if (activePage === 'vulnerabilities') fetchVulnerabilities();
    }
});
