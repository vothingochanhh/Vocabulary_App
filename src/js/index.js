class HomePage {
    constructor() {
        this.vocabularyManager = new VocabularyManager();
        this.quizManager = new QuizManager(this.vocabularyManager);
        this.init();
    }

    init() {
        this.updateStats();
        this.loadRecentActivity();
        this.bindEvents();
        this.registerServiceWorker();
        this.setupPWA();
    }

    bindEvents() {
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === '/') {
                e.preventDefault();
                showShortcuts();
            }
            if (e.key === 'Escape') {
                closeModal('shortcutsModal');
                closeModal('aboutModal');
            }
        });
    }

    updateStats() {
        const stats = this.vocabularyManager.getStats();
        const history = this.quizManager.getQuizHistory();

        document.getElementById('totalWords').textContent = stats.totalWords;
        document.getElementById('studiedWords').textContent = stats.studiedWords;
        document.getElementById('quizCount').textContent = history.length;

        if (history.length > 0) {
            const averageScore = Math.round(
                history.reduce((sum, result) => sum + result.percentage, 0) / history.length
            );
            document.getElementById('averageScore').textContent = averageScore + '%';
        } else {
            document.getElementById('averageScore').textContent = '0%';
        }
    }

    loadRecentActivity() {
        const container = document.getElementById('recentActivity');
        const words = this.vocabularyManager.getAllWords();
        const history = this.quizManager.getQuizHistory();

        let activities = [];

        // Recent words added
        const recentWords = words
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 3);

        recentWords.forEach(word => {
            activities.push({
                type: 'word',
                message: `Thêm từ: "${word.word}"`,
                time: word.createdAt
            });
        });

        // Recent quiz results
        const recentQuizzes = history.slice(-3).reverse();
        recentQuizzes.forEach(quiz => {
            activities.push({
                type: 'quiz',
                message: `Hoàn thành quiz: ${quiz.score}/${quiz.totalQuestions} (${quiz.percentage}%)`,
                time: quiz.completedAt
            });
        });

        // Sort by time
        activities.sort((a, b) => new Date(b.time) - new Date(a.time));

        if (activities.length === 0) {
            container.innerHTML = '<p style="color: #666; text-align: center; padding: 20px;">Chưa có hoạt động nào gần đây.</p>';
        } else {
            container.innerHTML = activities.slice(0, 5).map(activity => `
                <div style="display: flex; align-items: center; padding: 10px 0; border-bottom: 1px solid #f0f0f0;">
                    <div style="margin-right: 10px; font-size: 1.2rem;">
                        ${activity.type === 'word' ? '📝' : '🧠'}
                    </div>
                    <div style="flex: 1;">
                        <div>${activity.message}</div>
                        <div style="font-size: 0.8rem; color: #666;">
                            ${Utils.formatDate(activity.time)}
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }

    registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('service-worker.js')
                .then(registration => {
                    console.log('SW registered:', registration);
                })
                .catch(error => {
                    console.log('SW registration failed:', error);
                });
        }
    }

    setupPWA() {
        let deferredPrompt;
        const installButton = document.getElementById('installPrompt');

        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            installButton.style.display = 'block';

            installButton.addEventListener('click', () => {
                installButton.style.display = 'none';
                deferredPrompt.prompt();
                deferredPrompt.userChoice.then((choiceResult) => {
                    if (choiceResult.outcome === 'accepted') {
                        Utils.showNotification('Ứng dụng đã được cài đặt!', 'success');
                    }
                    deferredPrompt = null;
                });
            });
        });
    }
}

// Global functions
function exportData() {
    const homePage = window.homePage || new HomePage();
    const data = homePage.vocabularyManager.getAllWords();
    const exportData = {
        vocabulary: data,
        exportDate: new Date().toISOString(),
        version: '2.0'
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `vocabulary_${new Date().toISOString().split('T')[0]}.json`;
    a.click();

    URL.revokeObjectURL(url);
    Utils.showNotification('Xuất dữ liệu thành công!', 'success');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);

            if (data.vocabulary && Array.isArray(data.vocabulary)) {
                const homePage = window.homePage || new HomePage();
                let importCount = 0;

                data.vocabulary.forEach(item => {
                    if (item.word && item.meaning) {
                        homePage.vocabularyManager.addWord(item.word, item.meaning);
                        importCount++;
                    }
                });

                Utils.showNotification(`Nhập thành công ${importCount} từ vựng!`, 'success');
                homePage.updateStats();
                homePage.loadRecentActivity();
            } else {
                Utils.showNotification('File không đúng định dạng!', 'error');
            }
        } catch (error) {
            Utils.showNotification('Lỗi khi đọc file: ' + error.message, 'error');
        }
    };

    reader.readAsText(file);
    event.target.value = '';
}

function showShortcuts() {
    document.getElementById('shortcutsModal').classList.add('show');
}

function showAbout() {
    document.getElementById('aboutModal').classList.add('show');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

// Add Interactive Effects
function createParticleEffect(x, y) {
    for (let i = 0; i < 6; i++) {
        const particle = document.createElement('div');
        particle.style.cssText = `
            position: fixed;
            left: ${x}px;
            top: ${y}px;
            width: 4px;
            height: 4px;
            background: linear-gradient(45deg, #fff, #ffd700);
            border-radius: 50%;
            pointer-events: none;
            z-index: 1000;
            animation: particleExplode 1s ease-out forwards;
        `;
        document.body.appendChild(particle);
        
        setTimeout(() => particle.remove(), 1000);
    }
}

// Add particle explosion CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes particleExplode {
        0% {
            transform: scale(1) translate(0, 0);
            opacity: 1;
        }
        100% {
            transform: scale(0) translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px);
            opacity: 0;
        }
    }
    
    .success-burst {
        animation: successBurst 0.6s ease-out;
    }
    
    @keyframes successBurst {
        0% { transform: scale(1); filter: brightness(1); }
        50% { transform: scale(1.1); filter: brightness(1.3) hue-rotate(90deg); }
        100% { transform: scale(1); filter: brightness(1); }
    }
`;
document.head.appendChild(style);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    window.homePage = new HomePage();
    
    // Add click effects to feature cards
    setTimeout(() => {
        document.querySelectorAll('.feature-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const rect = card.getBoundingClientRect();
                const x = rect.left + rect.width / 2;
                const y = rect.top + rect.height / 2;
                
                createParticleEffect(x, y);
                card.classList.add('success-burst');
                
                setTimeout(() => {
                    card.classList.remove('success-burst');
                }, 600);
            });
        });

        // Add hover effects
        document.querySelectorAll('.feature-card, .action-btn, .nav-tab').forEach(element => {
            element.addEventListener('mouseenter', () => {
                element.style.filter = 'brightness(1.1) saturate(1.2)';
            });
            
            element.addEventListener('mouseleave', () => {
                element.style.filter = '';
            });
        });

        // Add loading animation to stats
        document.querySelectorAll('.stat-number').forEach((stat, index) => {
            setTimeout(() => {
                stat.classList.add('success-burst');
            }, index * 200 + 1000);
        });
    }, 500);
});
