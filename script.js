document.addEventListener('DOMContentLoaded', () => {
    const page = window.location.pathname;

    if (page.endsWith('index.html') || page === '/') {
        initLoaderAndLogin();
    } else if (page.endsWith('home.html')) {
        initHomePage();
    } else if (page.endsWith('category.html')) {
        initCategoryPage();
    }
});

// --- LocalStorage Helper Functions ---
const getEntries = () => {
    return JSON.parse(localStorage.getItem('journalEntries')) || [];
};

const saveEntries = (entries) => {
    localStorage.setItem('journalEntries', JSON.stringify(entries));
};

// --- 1. Loader & Login Page Logic ---
function initLoaderAndLogin() {
    const loader = document.getElementById('loader');
    const loginPage = document.getElementById('login-page');
    const loginForm = document.getElementById('login-form');
    const passwordInput = document.getElementById('password');
    const togglePassword = document.getElementById('toggle-password');
    const errorMessage = document.getElementById('error-message');

    // Loader transition
    setTimeout(() => {
        loader.style.opacity = '0';
        setTimeout(() => {
            loader.classList.add('hidden');
            loginPage.classList.remove('hidden');
        }, 500); // Match CSS transition duration
    }, 2500); // Loader display duration

    // Password toggle
    togglePassword.addEventListener('click', () => {
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            togglePassword.textContent = 'HIDE';
        } else {
            passwordInput.type = 'password';
            togglePassword.textContent = 'SHOW';
        }
    });

    // Login form submission
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const password = passwordInput.value;
        const CORRECT_PASSWORD = 'mirror2025';

        if (password === CORRECT_PASSWORD) {
            window.location.href = 'home.html';
        } else {
            errorMessage.classList.remove('hidden');
            passwordInput.style.borderColor = '#e74c3c';
        }
    });
}


// --- 2. Home Page (Dashboard) Logic ---
function initHomePage() {
    renderCharts();
}

function renderCharts() {
    const entries = getEntries();
    const categories = ['Dreams', 'Thoughts', 'Hard', 'Practical', 'Learnings'];
    
    // Data processing for charts
    const categoryCounts = categories.reduce((acc, category) => {
        acc[category] = 0;
        return acc;
    }, {});
    
    const frequencyCounts = {};

    entries.forEach(entry => {
        if (categoryCounts[entry.category] !== undefined) {
            categoryCounts[entry.category]++;
        }
        
        const date = new Date(entry.date).toLocaleDateString('en-CA'); // YYYY-MM-DD format
        frequencyCounts[date] = (frequencyCounts[date] || 0) + 1;
    });

    // Sort frequency data by date
    const sortedDates = Object.keys(frequencyCounts).sort((a, b) => new Date(a) - new Date(b));
    const sortedFrequencies = sortedDates.map(date => frequencyCounts[date]);

    // Bar Chart: Entries per Category
    const categoryCtx = document.getElementById('category-chart');
    if (categoryCtx) {
        new Chart(categoryCtx, {
            type: 'bar',
            data: {
                labels: categories,
                datasets: [{
                    label: '# of Entries',
                    data: Object.values(categoryCounts),
                    backgroundColor: 'rgba(74, 144, 226, 0.5)',
                    borderColor: 'rgba(74, 144, 226, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                scales: {
                    y: { beginAtZero: true }
                },
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    // Line Chart: Journaling Frequency
    const frequencyCtx = document.getElementById('frequency-chart');
    if (frequencyCtx) {
        new Chart(frequencyCtx, {
            type: 'line',
            data: {
                labels: sortedDates.map(date => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })),
                datasets: [{
                    label: 'Entries per Day',
                    data: sortedFrequencies,
                    fill: false,
                    borderColor: 'rgb(75, 192, 192)',
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
}


// --- 3. Category Page Logic ---
function initCategoryPage() {
    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    
    if (!category) {
        window.location.href = 'home.html'; // Redirect if no category is specified
        return;
    }

    const categoryTitle = document.getElementById('category-title');
    const entryForm = document.getElementById('entry-form');
    const entryContent = document.getElementById('entry-content');
    
    const categoryName = category === 'Learnings' ? 'What Did You Learn' : category;
    categoryTitle.textContent = categoryName;
    document.title = `Mirror Brain - ${categoryName}`;

    loadEntriesForCategory(category);

    entryForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const content = entryContent.value.trim();
        if (content) {
            addNewEntry(category, content);
            entryContent.value = '';
            loadEntriesForCategory(category);
        }
    });
}

function addNewEntry(category, content) {
    const allEntries = getEntries();
    const now = new Date();
    
    const newEntry = {
        category,
        content,
        date: now.toISOString(),
        time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };

    allEntries.push(newEntry);
    saveEntries(allEntries);
}

function loadEntriesForCategory(category) {
    const allEntries = getEntries();
    const categoryEntries = allEntries
        .filter(entry => entry.category === category)
        .sort((a, b) => new Date(b.date) - new Date(a.date)); // Sort by most recent first

    const entriesList = document.getElementById('entries-list');
    entriesList.innerHTML = ''; // Clear existing entries

    if (categoryEntries.length === 0) {
        entriesList.innerHTML = '<p>No entries yet. Start writing!</p>';
        return;
    }

    categoryEntries.forEach(entry => {
        const entryCard = document.createElement('div');
        entryCard.className = 'entry-card';

        const entryDate = new Date(entry.date).toLocaleDateString('en-US', {
            year: 'numeric', month: 'long', day: 'numeric'
        });

        entryCard.innerHTML = `
            <div class="entry-card-header">
                <span class="entry-date">${entryDate}</span>
                <span class="entry-time">${entry.time}</span>
            </div>
            <p class="entry-card-content">${entry.content}</p>
        `;
        entriesList.appendChild(entryCard);
    });
}