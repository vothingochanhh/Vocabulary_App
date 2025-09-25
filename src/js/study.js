// Study Page JavaScript
class StudyPage {
    constructor() {
        this.vocabularyManager = new VocabularyManager();
        this.studyWords = [];
        this.currentIndex = 0;
        this.isFlipped = false;
        this.studyMode = 'all'; // 'all', 'selected', 'unstudied'
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadStudyWords();
        this.renderWordList();
        this.updateStudyCard();
        this.updateStats();
    }

    bindEvents() {
        // Study card click
        const studyCard = document.getElementById('studyCard');
        if (studyCard) {
            studyCard.addEventListener('click', () => this.flipCard());
        }

        // Navigation buttons
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => this.previousWord());
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextWord());
        }

        // Study mode buttons
        const studyAllBtn = document.getElementById('studyAllBtn');
        const studySelectedBtn = document.getElementById('studySelectedBtn');
        const studyUnstudiedBtn = document.getElementById('studyUnstudiedBtn');

        if (studyAllBtn) {
            studyAllBtn.addEventListener('click', () => this.setStudyMode('all'));
        }
        
        if (studySelectedBtn) {
            studySelectedBtn.addEventListener('click', () => this.setStudyMode('selected'));
        }
        
        if (studyUnstudiedBtn) {
            studyUnstudiedBtn.addEventListener('click', () => this.setStudyMode('unstudied'));
        }

        // Word selection
        const selectAllBtn = document.getElementById('selectAllBtn');
        const clearSelectionBtn = document.getElementById('clearSelectionBtn');
        
        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', () => this.selectAll());
        }
        
        if (clearSelectionBtn) {
            clearSelectionBtn.addEventListener('click', () => this.clearSelection());
        }

        // Shuffle button
        const shuffleBtn = document.getElementById('shuffleBtn');
        if (shuffleBtn) {
            shuffleBtn.addEventListener('click', () => this.shuffleWords());
        }

        // Auto play
        const autoPlayBtn = document.getElementById('autoPlayBtn');
        if (autoPlayBtn) {
            autoPlayBtn.addEventListener('click', () => this.toggleAutoPlay());
        }

        // Search
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => this.handleSearch(e), 300));
        }

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    loadStudyWords() {
        const allWords = this.vocabularyManager.getAllWords();
        
        switch (this.studyMode) {
            case 'selected':
                this.studyWords = this.vocabularyManager.getSelectedWords();
                break;
            case 'unstudied':
                this.studyWords = allWords.filter(w => w.studyCount === 0);
                break;
            default:
                this.studyWords = allWords;
        }

        // Reset index if needed
        if (this.currentIndex >= this.studyWords.length) {
            this.currentIndex = 0;
        }
    }

    setStudyMode(mode) {
        this.studyMode = mode;
        this.currentIndex = 0;
        this.isFlipped = false;
        
        // Update button states
        document.querySelectorAll('.study-mode-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.getElementById(`study${mode.charAt(0).toUpperCase() + mode.slice(1)}Btn`)?.classList.add('active');
        
        this.loadStudyWords();
        this.updateStudyCard();
        this.updateStats();
        Utils.showNotification(`Chuyển sang chế độ: ${this.getModeName(mode)}`, 'info');
    }

    getModeName(mode) {
        switch (mode) {
            case 'selected': return 'Từ đã chọn';
            case 'unstudied': return 'Từ chưa học';
            default: return 'Tất cả từ';
        }
    }

    updateStudyCard() {
        const wordElement = document.getElementById('studyWord');
        const meaningElement = document.getElementById('studyMeaning');
        const progressElement = document.getElementById('studyProgress');
        const studyCard = document.getElementById('studyCard');
        
        if (this.studyWords.length === 0) {
            if (wordElement) wordElement.textContent = 'Không có từ nào để học';
            if (meaningElement) meaningElement.textContent = 'Hãy thêm từ vựng hoặc chọn chế độ học khác';
            if (progressElement) progressElement.textContent = '0 / 0';
            
            // Disable navigation
            document.getElementById('prevBtn')?.setAttribute('disabled', 'true');
            document.getElementById('nextBtn')?.setAttribute('disabled', 'true');
            return;
        }

        const currentWord = this.studyWords[this.currentIndex];
        
        if (wordElement) wordElement.textContent = currentWord.word;
        if (meaningElement) meaningElement.textContent = currentWord.meaning;
        if (progressElement) {
            progressElement.textContent = `${this.currentIndex + 1} / ${this.studyWords.length}`;
        }

        // Reset flip state
        this.isFlipped = false;
        if (studyCard) {
            studyCard.classList.remove('flipped');
        }

        // Update navigation buttons
        const prevBtn = document.getElementById('prevBtn');
        const nextBtn = document.getElementById('nextBtn');
        
        if (prevBtn) {
            if (this.currentIndex === 0) {
                prevBtn.setAttribute('disabled', 'true');
            } else {
                prevBtn.removeAttribute('disabled');
            }
        }
        
        if (nextBtn) {
            if (this.currentIndex === this.studyWords.length - 1) {
                nextBtn.setAttribute('disabled', 'true');
            } else {
                nextBtn.removeAttribute('disabled');
            }
        }

        // Update word in list
        this.highlightCurrentWord();
    }

    flipCard() {
        if (this.studyWords.length === 0) return;
        
        this.isFlipped = !this.isFlipped;
        const studyCard = document.getElementById('studyCard');
        
        if (studyCard) {
            studyCard.classList.toggle('flipped');
        }

        // Update study count when showing meaning
        if (this.isFlipped) {
            const currentWord = this.studyWords[this.currentIndex];
            this.vocabularyManager.updateStudyCount(currentWord.id);
        }
    }

    nextWord() {
        if (this.currentIndex < this.studyWords.length - 1) {
            this.currentIndex++;
            this.updateStudyCard();
        }
    }

    previousWord() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updateStudyCard();
        }
    }

    shuffleWords() {
        if (this.studyWords.length > 1) {
            // Fisher-Yates shuffle
            for (let i = this.studyWords.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [this.studyWords[i], this.studyWords[j]] = [this.studyWords[j], this.studyWords[i]];
            }
            
            this.currentIndex = 0;
            this.updateStudyCard();
            this.renderWordList();
            Utils.showNotification('Đã trộn thứ tự từ vựng!', 'success');
        }
    }

    toggleAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
            document.getElementById('autoPlayBtn').textContent = '▶️ Tự động';
            Utils.showNotification('Dừng chế độ tự động', 'info');
        } else {
            this.autoPlayInterval = setInterval(() => {
                if (!this.isFlipped) {
                    this.flipCard();
                } else {
                    if (this.currentIndex < this.studyWords.length - 1) {
                        this.nextWord();
                    } else {
                        // End of words, stop auto play
                        this.toggleAutoPlay();
                    }
                }
            }, 2000);
            
            document.getElementById('autoPlayBtn').textContent = '⏸️ Dừng';
            Utils.showNotification('Bắt đầu chế độ tự động', 'success');
        }
    }

    selectAll() {
        this.vocabularyManager.selectAll();
        this.renderWordList();
        this.updateStats();
        Utils.showNotification('Đã chọn tất cả từ vựng!', 'success');
    }

    clearSelection() {
        this.vocabularyManager.clearSelection();
        this.renderWordList();
        this.updateStats();
        Utils.showNotification('Đã bỏ chọn tất cả!', 'success');
    }

    toggleWordSelection(id) {
        this.vocabularyManager.toggleWordSelection(id);
        this.renderWordList();
        this.updateStats();
        
        // Update study words if in selected mode
        if (this.studyMode === 'selected') {
            this.loadStudyWords();
            this.updateStudyCard();
        }
    }

    jumpToWord(index) {
        if (index >= 0 && index < this.studyWords.length) {
            this.currentIndex = index;
            this.updateStudyCard();
        }
    }

    handleSearch(e) {
        const query = e.target.value.trim();
        const allWords = this.vocabularyManager.getAllWords();
        
        if (query) {
            const results = this.vocabularyManager.searchWords(query);
            this.renderWordList(results);
        } else {
            this.renderWordList(allWords);
        }
    }

    handleKeyboard(e) {
        // Only handle when not typing in input
        if (e.target.tagName === 'INPUT') return;
        
        switch (e.key) {
            case 'ArrowLeft':
            case 'h':
                e.preventDefault();
                this.previousWord();
                break;
            case 'ArrowRight':
            case 'l':
                e.preventDefault();
                this.nextWord();
                break;
            case ' ':
            case 'Enter':
                e.preventDefault();
                this.flipCard();
                break;
            case 's':
                e.preventDefault();
                this.shuffleWords();
                break;
        }
    }

    renderWordList(words = null) {
        const container = document.getElementById('wordList');
        if (!container) return;

        const wordsToRender = words || this.vocabularyManager.getAllWords();
        
        if (wordsToRender.length === 0) {
            container.innerHTML = `
                <div class="text-center" style="padding: 40px 20px; color: #6c757d;">
                    <div style="font-size: 3rem; margin-bottom: 15px;">📚</div>
                    <p>Không có từ vựng nào</p>
                </div>
            `;
            return;
        }

        container.innerHTML = wordsToRender.map((word, index) => {
            const isSelected = this.vocabularyManager.selectedWords.has(word.id);
            const isCurrentStudyWord = this.studyWords.find(w => w.id === word.id) && 
                                     this.studyWords[this.currentIndex]?.id === word.id;
            
            return `
                <div class="vocab-item ${isSelected ? 'selected' : ''} ${isCurrentStudyWord ? 'current' : ''}" 
                     data-id="${word.id}">
                    <input type="checkbox" class="vocab-checkbox" 
                           ${isSelected ? 'checked' : ''} 
                           onchange="studyPage.toggleWordSelection('${word.id}')">
                    <div style="flex: 1; cursor: pointer;" onclick="studyPage.jumpToWordById('${word.id}')">
                        <div class="vocab-word">${this.escapeHtml(word.word)}</div>
                        <div class="vocab-meaning">${this.escapeHtml(word.meaning)}</div>
                        <div style="font-size: 0.8rem; color: #999; margin-top: 3px;">
                            Học: ${word.studyCount} lần
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    jumpToWordById(id) {
        const index = this.studyWords.findIndex(w => w.id === id);
        if (index !== -1) {
            this.jumpToWord(index);
        } else {
            Utils.showNotification('Từ này không có trong danh sách học hiện tại!', 'warning');
        }
    }

    highlightCurrentWord() {
        document.querySelectorAll('.vocab-item').forEach(item => {
            item.classList.remove('current');
        });

        if (this.studyWords.length > 0) {
            const currentWord = this.studyWords[this.currentIndex];
            const currentElement = document.querySelector(`[data-id="${currentWord.id}"]`);
            if (currentElement) {
                currentElement.classList.add('current');
                currentElement.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    }

    updateStats() {
        const stats = this.vocabularyManager.getStats();
        
        const totalElement = document.getElementById('totalWords');
        const selectedElement = document.getElementById('selectedWords');
        const studiedElement = document.getElementById('studiedWords');
        
        if (totalElement) totalElement.textContent = stats.totalWords;
        if (selectedElement) selectedElement.textContent = stats.selectedWords;
        if (studiedElement) studiedElement.textContent = stats.studiedWords;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // Cleanup
    destroy() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
        }
    }
}

// CSS for current word highlighting
const style = document.createElement('style');
style.textContent = `
    .vocab-item.current {
        background: rgba(102, 126, 234, 0.2) !important;
        border-left-color: #764ba2 !important;
        border-left-width: 6px !important;
    }
`;
document.head.appendChild(style);

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.studyPage = new StudyPage();
});

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
    if (window.studyPage) {
        window.studyPage.destroy();
    }
});
