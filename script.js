const API = {
    ALL_LEVELS: 'https://openapi.programming-hero.com/api/levels/all',
    WORD_DETAIL: (id) => `https://openapi.programming-hero.com/api/word/${id}`,
    ALL_WORDS: 'https://openapi.programming-hero.com/api/words/all'
};

let currentUser = null;
let allLevels = [];
let currentLevelWords = [];

const banner = document.getElementById('banner');
const navbar = document.getElementById('navbar');
const vocabularySection = document.getElementById('vocabularySection');
const faqSection = document.getElementById('faqSection');
const loginForm = document.getElementById('loginForm');
const logoutBtn = document.getElementById('logoutBtn');
const faqBtn = document.getElementById('faqBtn');
const learnBtn = document.getElementById('learnBtn');
const lessonButtons = document.getElementById('lessonButtons');
const vocabularyCards = document.getElementById('vocabularyCards');
const vocabularyContent = document.getElementById('vocabularyContent');
const loadingSpinner = document.getElementById('loadingSpinner');
const vocabModal = document.getElementById('vocabModal');
const modalClose = document.getElementById('modalClose');
const modalBody = document.getElementById('modalBody');

document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    loadLessons();
    setTimeout(() => attachLessonButtonListeners(), 100);
});

function setupEventListeners() {
    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);
    
    faqBtn.addEventListener('click', () => {
        faqSection.scrollIntoView({ behavior: 'smooth' });
    });
    
    learnBtn.addEventListener('click', () => {
        if (!currentUser) {
            banner.scrollIntoView({ behavior: 'smooth' });
            return;
        }
        vocabularySection.scrollIntoView({ behavior: 'smooth' });
    });
    
    modalClose.addEventListener('click', closeModal);
    vocabModal.addEventListener('click', (e) => {
        if (e.target === vocabModal) closeModal();
    });
    
    setupFAQToggles();
}

function setupFAQToggles() {
    const faqHeaders = document.querySelectorAll('.faq-question-header');
    
    faqHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const answer = header.nextElementSibling;
            const toggle = header.querySelector('.faq-toggle');
            const isHidden = answer.classList.contains('hidden');
            
            document.querySelectorAll('.faq-answer-content').forEach(ans => {
                ans.classList.add('hidden');
            });
            document.querySelectorAll('.faq-toggle').forEach(btn => {
                btn.textContent = '+';
            });
            
            if (isHidden) {
                answer.classList.remove('hidden');
                toggle.textContent = '-';
            }
        });
    });
}

function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;
    
    if (!username) {
        alert('Please enter your name');
        return;
    }
    
    if (!password) {
        alert('Please enter a password');
        return;
    }
    
    currentUser = username;
    showMainContent();
}

function handleLogout() {
    currentUser = null;
    hideMainContent();
    loginForm.reset();
}

function showMainContent() {
    banner.classList.add('hidden');
    navbar.classList.remove('hidden');
    vocabularySection.classList.remove('hidden');
    faqSection.classList.remove('hidden');
    logoutBtn.classList.remove('hidden');
    vocabularySection.scrollIntoView({ behavior: 'smooth' });
}

function hideMainContent() {
    banner.classList.remove('hidden');
    navbar.classList.add('hidden');
    vocabularySection.classList.add('hidden');
    faqSection.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    banner.scrollIntoView({ behavior: 'smooth' });
}

async function loadLessons() {
    try {
        const response = await fetch(API.ALL_LEVELS);
        const data = await response.json();
        
        if (Array.isArray(data)) {
            allLevels = data;
        } else if (data.status && data.data && Array.isArray(data.data)) {
            allLevels = data.data;
        } else if (data.data && Array.isArray(data.data)) {
            allLevels = data.data;
        }
        
        renderLessonButtons();
    } catch (error) {
        console.error('Error loading lessons:', error);
    }
}

function renderLessonButtons() {
    if (!allLevels || allLevels.length === 0) return;
    
    lessonButtons.innerHTML = allLevels.map(level => `
        <button class="lesson-btn" data-level-id="${level.id || level._id}">
            <i class="fas fa-book"></i> Lesson -${level.id || level._id}
        </button>
    `).join('');
    
    attachLessonButtonListeners();
}

function attachLessonButtonListeners() {
    const buttons = document.querySelectorAll('.lesson-btn');
    
    buttons.forEach(btn => {
        btn.addEventListener('click', function() {
            const levelId = this.getAttribute('data-level-id');
            loadLevelWords(levelId);
            
            buttons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

async function loadLevelWords(levelId) {
    try {
        showLoading();
        vocabularyContent.classList.add('hidden');
        vocabularyCards.innerHTML = '';
        
        const response = await fetch(API.ALL_WORDS);
        const data = await response.json();
        
        hideLoading();
        
        let allWords = [];
        if (Array.isArray(data)) {
            allWords = data;
        } else if (data.status && data.data && Array.isArray(data.data)) {
            allWords = data.data;
        } else if (data.data && Array.isArray(data.data)) {
            allWords = data.data;
        }
        
        const words = allWords.filter(word => {
            const wordLevel = word.level || word.levelId;
            const normalizedLevel = levelId >= 100 ? levelId - 100 : levelId;
            return wordLevel == normalizedLevel || wordLevel == levelId;
        });
        
        if (words.length > 0) {
            currentLevelWords = words;
            renderVocabularyCards(words);
        } else {
            showNoWords();
        }
    } catch (error) {
        hideLoading();
        console.error('Error loading level words:', error);
        showError('Failed to load vocabularies. Please try again.');
    }
}

function renderVocabularyCards(words) {
    vocabularyCards.innerHTML = words.map(word => {
        const wordText = word.word || 'N/A';
        const meaning = word.meaning || 'No meaning available';
        const pronunciation = word.pronunciation || '';
        const wordId = word.id || word._id;
        
        return `
            <div class="vocab-card">
                <div class="vocab-word">${wordText}</div>
                <div class="vocab-meaning">Meaning /Pronunciation</div>
                <div class="vocab-pronunciation">"${meaning} / ${pronunciation}"</div>
                <div class="vocab-buttons">
                    <button class="vocab-btn info-btn" onclick="showWordDetails('${wordId}')">
                        <i class="fas fa-info-circle"></i>
                    </button>
                    <button class="vocab-btn sound-btn" onclick="pronounceWord('${wordText}')">
                        <i class="fas fa-volume-up"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

async function showWordDetails(wordId) {
    try {
        showLoading();
        
        const response = await fetch(API.WORD_DETAIL(wordId));
        const data = await response.json();
        
        hideLoading();
        
        if (data.status && data.data) {
            renderModal(data.data);
        }
    } catch (error) {
        hideLoading();
        console.error('Error loading word details:', error);
    }
}

function renderModal(word) {
    const wordText = word.word || 'N/A';
    const pronunciation = word.pronunciation || '';
    const example = word.example || 'No example available';
    const synonyms = word.synonyms || [];
    
    modalBody.innerHTML = `
        <div class="modal-word-title">${wordText}</div>
        <div class="modal-pronunciation">${pronunciation}</div>
        
        <div class="modal-section">
            <h3><i class="fas fa-quote-right"></i> Example Sentence</h3>
            <p>${example}</p>
        </div>
        
        ${synonyms.length > 0 ? `
            <div class="modal-section">
                <h3><i class="fas fa-link"></i> Synonyms</h3>
                <div class="synonyms-list">
                    ${synonyms.map(syn => `<span class="synonym-tag">${syn}</span>`).join('')}
                </div>
            </div>
        ` : ''}
        
        <button class="modal-complete-btn" onclick="completeLearn()">
            <i class="fas fa-check-circle"></i> Complete Learning
        </button>
    `;
    
    vocabModal.classList.remove('hidden');
}

function closeModal() {
    vocabModal.classList.add('hidden');
}

function completeLearn() {
    closeModal();
}

function pronounceWord(word) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'en-US';
        utterance.rate = 0.8;
        window.speechSynthesis.speak(utterance);
    } else {
        alert('Text-to-speech is not supported in your browser.');
    }
}

function showLoading() {
    loadingSpinner.classList.remove('hidden');
}

function hideLoading() {
    loadingSpinner.classList.add('hidden');
}

function showNoWords() {
    vocabularyCards.innerHTML = `
        <div class="no-words-msg">
            <i class="fas fa-exclamation-circle"></i>
            <p>No words found for this lesson!</p>
            <p>Please select another lesson.</p>
        </div>
    `;
}

function showError(message) {
    vocabularyCards.innerHTML = `
        <div class="error-msg">
            <i class="fas fa-times-circle"></i>
            <p>${message}</p>
        </div>
    `;
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

document.querySelector('.modal-content')?.addEventListener('click', (e) => {
    e.stopPropagation();
});
