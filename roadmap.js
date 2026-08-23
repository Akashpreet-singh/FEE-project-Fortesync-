/* roadmap.js - Logic for Student Roadmap Hub */

const roadmapData = {
    webdev: {
        title: "Web Development Roadmap",
        topics: [
            {
                id: "wd-1",
                title: "HTML Basics",
                description: "Learn the standard markup language for creating Web pages. Understand tags, elements, attributes, forms, and semantic HTML.",
                resources: [
                    { name: "Sheryians HTML Crash Course", url: "https://www.youtube.com/@Sheryians", icon: "fa-youtube" },
                    { name: "MDN HTML", url: "https://developer.mozilla.org/en-US/docs/Web/HTML", icon: "fa-book" }
                ]
            },
            {
                id: "wd-2",
                title: "CSS Fundamentals",
                description: "Learn how to style your web pages. Cover selectors, box model, colors, typography, Flexbox, and CSS Grid.",
                resources: [
                    { name: "Sheryians CSS Tutorial", url: "https://www.youtube.com/@Sheryians", icon: "fa-youtube" },
                    { name: "Kevin Powell CSS", url: "https://www.youtube.com/kepowob", icon: "fa-youtube" },
                    { name: "CSS Tricks", url: "https://css-tricks.com/", icon: "fa-book" }
                ]
            },
            {
                id: "wd-3",
                title: "JavaScript Basics",
                description: "Introduction to programming in the browser. Variables, functions, loops, arrays, objects, and basic ES6 features.",
                resources: [
                    { name: "Sheryians JavaScript Logic", url: "https://www.youtube.com/@Sheryians", icon: "fa-youtube" },
                    { name: "JS Crash Course (Traversy)", url: "https://www.youtube.com/user/TechGuyWeb", icon: "fa-youtube" }
                ]
            },
            {
                id: "wd-4",
                title: "DOM Manipulation",
                description: "Interact with the Document Object Model to dynamically change content, styles, and react to user events.",
                resources: [
                    { name: "Sheryians DOM Projects", url: "https://www.youtube.com/@Sheryians", icon: "fa-youtube" },
                    { name: "freeCodeCamp DOM", url: "https://www.youtube.com/c/Freecodecamp", icon: "fa-youtube" }
                ]
            },
            {
                id: "wd-5",
                title: "Git & GitHub",
                description: "Version control your code. Learn basic terminal commands, commits, branches, pushing, and pulling.",
                resources: [
                    { name: "Git Tutorial (Mosh)", url: "https://www.youtube.com/c/programmingwithmosh", icon: "fa-youtube" },
                    { name: "Git Handbook", url: "https://guides.github.com/introduction/git-handbook/", icon: "fa-book" }
                ]
            },
            {
                id: "wd-6",
                title: "Responsive Design",
                description: "Make sure your websites look great on all devices using media queries and responsive units.",
                resources: [
                    { name: "Sheryians UI Clones", url: "https://www.youtube.com/@Sheryians", icon: "fa-youtube" },
                    { name: "Responsive Tutorial", url: "https://www.youtube.com/c/Freecodecamp", icon: "fa-youtube" }
                ]
            },
            {
                id: "wd-7",
                title: "Basic Projects",
                description: "Build a portfolio project: To-Do list, Calculator, Weather App, and a static portfolio site.",
                resources: [
                    { name: "Sheryians Coding School", url: "https://www.youtube.com/@Sheryians", icon: "fa-youtube" },
                    { name: "Frontend Mentor", url: "https://www.frontendmentor.io/", icon: "fa-globe" }
                ]
            }
        ]
    },
    python: {
        title: "Python Roadmap",
        topics: [
            {
                id: "py-1",
                title: "Python Syntax & Basics",
                description: "Learn variables, data types, type casting, input/output, and basic operators.",
                resources: [
                    { name: "CampusX Python Basics", url: "https://www.youtube.com/@campusx-official", icon: "fa-youtube" },
                    { name: "Official Python Docs", url: "https://docs.python.org/3/tutorial/", icon: "fa-book" }
                ]
            },
            {
                id: "py-2",
                title: "Control Flow",
                description: "Conditionals (if/else), for loops, while loops, break, and continue statements.",
                resources: [{ name: "Python Control Flow (Corey Schafer)", url: "https://www.youtube.com/user/schafer5", icon: "fa-youtube" }]
            },
            {
                id: "py-3",
                title: "Data Structures",
                description: "Deep dive into Lists, Tuples, Dictionaries, and Sets. Learn comprehensions.",
                resources: [{ name: "CampusX Data Structures", url: "https://www.youtube.com/@campusx-official", icon: "fa-youtube" }]
            },
            {
                id: "py-4",
                title: "Functions & Scope",
                description: "Defining functions, arguments, args/kwargs, return values, standard scope, and lambda functions.",
                resources: [{ name: "Functions Tutorial (freeCodeCamp)", url: "https://www.youtube.com/c/Freecodecamp", icon: "fa-youtube" }]
            },
            {
                id: "py-5",
                title: "Object-Oriented Programming",
                description: "Classes, Objects, Inheritance, Polymorphism, and Encapsulation.",
                resources: [{ name: "CampusX OOP in Python", url: "https://www.youtube.com/@campusx-official", icon: "fa-youtube" }]
            },
            {
                id: "py-6",
                title: "Modules & Packages",
                description: "import statements, creating your own modules, using pip, and virtual environments.",
                resources: [{ name: "PIP Guide", url: "https://packaging.python.org/tutorials/installing-packages/", icon: "fa-book" }]
            }
        ]
    },
    aiml: {
        title: "AI/ML Essentials",
        topics: [
            {
                id: "ai-1",
                title: "Mathematics Foundation",
                description: "Linear Algebra, Calculus basics, Statistics, and Probability essential for ML algorithms.",
                resources: [
                    { name: "CampusX Math for ML", url: "https://www.youtube.com/@campusx-official", icon: "fa-youtube" },
                    { name: "StatQuest with Josh Starmer", url: "https://www.youtube.com/c/joshstarmer", icon: "fa-youtube" }
                ]
            },
            {
                id: "ai-2",
                title: "Python Data Libraries",
                description: "Mastering NumPy, Pandas, and Matplotlib/Seaborn for data manipulation and visualization.",
                resources: [
                    { name: "CampusX EDA Series", url: "https://www.youtube.com/@campusx-official", icon: "fa-youtube" },
                    { name: "Pandas Crash Course", url: "https://www.youtube.com/c/Freecodecamp", icon: "fa-youtube" }
                ]
            },
            {
                id: "ai-3",
                title: "Machine Learning Basics",
                description: "Supervised vs Unsupervised learning, Linear Regression, Logistic Regression, and Decision Trees.",
                resources: [
                    { name: "CampusX ML Algorithm Playlist", url: "https://www.youtube.com/@campusx-official", icon: "fa-youtube" },
                    { name: "Scikit-Learn Docs", url: "https://scikit-learn.org/stable/", icon: "fa-book" }
                ]
            },
            {
                id: "ai-4",
                title: "Deep Learning Intro",
                description: "Introduction to Neural Networks, Activation functions, Backpropagation, and basic PyTorch/TensorFlow.",
                resources: [
                    { name: "CampusX Deep Learning", url: "https://www.youtube.com/@campusx-official", icon: "fa-youtube" },
                    { name: "Andrej Karpathy NN Intro", url: "https://www.youtube.com/c/AndrejKarpathy", icon: "fa-youtube" }
                ]
            },
            {
                id: "ai-5",
                title: "Computer Vision Bootcamp",
                description: "Working with image data, CNNs, and pre-trained models via Transfer Learning.",
                resources: [
                    { name: "freeCodeCamp CV Tutorial", url: "https://www.youtube.com/c/Freecodecamp", icon: "fa-youtube" }
                ]
            },
            {
                id: "ai-6",
                title: "NLP Basics",
                description: "Working with text, tokenization, embeddings (Word2Vec), and introductory Transformers.",
                resources: [
                    { name: "CampusX NLP Playlist", url: "https://www.youtube.com/@campusx-official", icon: "fa-youtube" },
                    { name: "HuggingFace Intro", url: "https://huggingface.co/learn", icon: "fa-globe" }
                ]
            }
        ]
    }
};

let currentRoadmapId = null;
const motivationalMessages = [
    "Great job! Keep going!",
    "One step closer to your goal!",
    "Awesome progress!",
    "You're doing fantastic!",
    "Knowledge leveled up!"
];

document.addEventListener('DOMContentLoaded', () => {
    // Search functionality for hub
    const searchInput = document.getElementById('hub-search');
    const cards = document.querySelectorAll('.roadmap-card');
    
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase();
            cards.forEach(card => {
                const title = card.querySelector('h3').innerText.toLowerCase();
                const desc = card.querySelector('p').innerText.toLowerCase();
                if (title.includes(query) || desc.includes(query)) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    }

    // Card Clicks
    cards.forEach(card => {
        card.addEventListener('click', () => {
            const roadmapType = card.getAttribute('data-roadmap');
            openRoadmap(roadmapType);
        });
    });

    // Back Button
    const backBtn = document.getElementById('back-to-hub');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            document.getElementById('detail-view').style.display = 'none';
            document.getElementById('hub-view').style.display = 'block';
            currentRoadmapId = null;
        });
    }

    // Filter Buttons
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            filterTopics(e.target.getAttribute('data-filter'));
        });
    });

    // Reset Button
    const resetBtn = document.getElementById('reset-progress');
    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            if (confirm("Are you sure you want to reset all progress for this roadmap?")) {
                localStorage.removeItem(`roadmap_${currentRoadmapId}`);
                renderTopics(currentRoadmapId);
                updateProgress();
                showToast("Progress has been reset.");
            }
        });
    }
});

function openRoadmap(id) {
    if (!roadmapData[id]) return;
    
    currentRoadmapId = id;
    const data = roadmapData[id];
    
    // Update Title
    document.getElementById('detail-roadmap-title').innerText = data.title;
    
    // Render Topics
    renderTopics(id);
    
    // Update Progress
    updateProgress();
    
    // Reset Filters
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    document.querySelector('.filter-btn[data-filter="all"]').classList.add('active');
    
    // Switch View
    document.getElementById('hub-view').style.display = 'none';
    document.getElementById('detail-view').style.display = 'block';
}

function renderTopics(id) {
    const container = document.getElementById('timeline-container');
    container.innerHTML = '';
    
    const data = roadmapData[id];
    const savedProgress = getSavedProgress(id);

    data.topics.forEach((topic, index) => {
        const isCompleted = savedProgress.includes(topic.id);
        
        const topicEl = document.createElement('div');
        topicEl.className = `topic-item ${isCompleted ? 'completed' : ''}`;
        topicEl.setAttribute('data-id', topic.id);
        topicEl.setAttribute('data-status', isCompleted ? 'completed' : 'incomplete');
        
        let resourcesHtml = '';
        topic.resources.forEach(res => {
            resourcesHtml += `<a href="${res.url}" target="_blank" class="resource-link"><i class="fa-brands ${res.icon} fa-solid"></i> ${res.name}</a>`;
        });

        topicEl.innerHTML = `
            <div class="topic-marker"></div>
            <div class="topic-header">
                <div class="topic-title-group">
                    <input type="checkbox" class="topic-checkbox" ${isCompleted ? 'checked' : ''} id="chk-${topic.id}">
                    <label for="chk-${topic.id}" class="topic-title">${topic.title}</label>
                </div>
                <i class="fa-solid fa-chevron-down expand-icon"></i>
            </div>
            <div class="topic-details">
                <p class="topic-description">${topic.description}</p>
                <div class="topic-resources">
                    ${resourcesHtml}
                </div>
            </div>
        `;
        
        // Expand/Collapse via row click
        topicEl.addEventListener('click', (e) => {
            if (e.target.type !== 'checkbox' && e.target.tagName !== 'LABEL' && e.target.tagName !== 'A') {
                topicEl.classList.toggle('expanded');
            }
        });
        
        // Checkbox behaviour
        const checkbox = topicEl.querySelector('.topic-checkbox');
        checkbox.addEventListener('change', (e) => {
            const completed = e.target.checked;
            if (completed) {
                topicEl.classList.add('completed');
                topicEl.setAttribute('data-status', 'completed');
                showToast(motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)]);
            } else {
                topicEl.classList.remove('completed');
                topicEl.setAttribute('data-status', 'incomplete');
            }
            saveProgress(id, topic.id, completed);
            updateProgress();
            
            // Reapply active filter if necessary
            const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
            if (activeFilter !== 'all') {
                filterTopics(activeFilter);
            }
        });

        container.appendChild(topicEl);
    });
}

function filterTopics(filter) {
    const topics = document.querySelectorAll('.topic-item');
    topics.forEach(topic => {
        if (filter === 'all') {
            topic.style.display = 'block';
        } else if (filter === 'completed') {
            topic.style.display = topic.getAttribute('data-status') === 'completed' ? 'block' : 'none';
        } else if (filter === 'incomplete') {
            topic.style.display = topic.getAttribute('data-status') === 'incomplete' ? 'block' : 'none';
        }
    });
}

function updateProgress() {
    if (!currentRoadmapId) return;
    
    const savedProgress = getSavedProgress(currentRoadmapId);
    const totalTopics = roadmapData[currentRoadmapId].topics.length;
    const completedTopics = savedProgress.length;
    
    const percentage = totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100);
    
    document.getElementById('progress-text-display').innerText = `${completedTopics} of ${totalTopics} Topics Completed`;
    document.getElementById('progress-percent-display').innerText = `${percentage}%`;
    document.getElementById('progress-fill-display').style.width = `${percentage}%`;
}

function getSavedProgress(roadmapId) {
    const saved = localStorage.getItem(`roadmap_${roadmapId}`);
    return saved ? JSON.parse(saved) : [];
}

function saveProgress(roadmapId, topicId, isCompleted) {
    let saved = getSavedProgress(roadmapId);
    if (isCompleted) {
        if (!saved.includes(topicId)) saved.push(topicId);
    } else {
        saved = saved.filter(id => id !== topicId);
    }
    localStorage.setItem(`roadmap_${roadmapId}`, JSON.stringify(saved));
}

function showToast(message) {
    const container = document.getElementById('toast-container') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('hiding');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
    return container;
}
