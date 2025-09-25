// Create Page JavaScript
class CreatePage {
    constructor() {
        this.vocabularyManager = new VocabularyManager();
        this.editingId = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderVocabulary();
        this.updateStats();
    }

    bindEvents() {
        // Form submit
        const form = document.getElementById('addWordForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleAddWord(e));
        }

        // Search
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => this.handleSearch(e), 300));
        }

        // Clear all button
        const clearAllBtn = document.getElementById('clearAllBtn');
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => this.handleClearAll());
        }

        // Export button
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.handleExport());
        }

        // Import button
        const importBtn = document.getElementById('importBtn');
        const importInput = document.getElementById('importInput');
        if (importBtn && importInput) {
            importBtn.addEventListener('click', () => importInput.click());
            importInput.addEventListener('change', (e) => this.handleImport(e));
        }
    }

    handleAddWord(e) {
        e.preventDefault();
        
        const wordInput = document.getElementById('wordInput');
        const meaningInput = document.getElementById('meaningInput');
        
        const word = wordInput.value.trim();
        const meaning = meaningInput.value.trim();

        if (!word || !meaning) {
            Utils.showNotification('Vui lòng nhập đầy đủ từ vựng và nghĩa!', 'error');
            return;
        }

        try {
            if (this.editingId) {
                // Edit mode
                this.vocabularyManager.editWord(this.editingId, word, meaning);
                Utils.showNotification('Cập nhật từ vựng thành công!', 'success');
                this.cancelEdit();
            } else {
                // Add mode
                this.vocabularyManager.addWord(word, meaning);
                Utils.showNotification('Thêm từ vựng thành công!', 'success');
            }

            // Clear form
            wordInput.value = '';
            meaningInput.value = '';
            wordInput.focus();

            // Re-render
            this.renderVocabulary();
            this.updateStats();

        } catch (error) {
            Utils.showNotification('Có lỗi xảy ra: ' + error.message, 'error');
        }
    }

    handleSearch(e) {
        const query = e.target.value.trim();
        if (query) {
            const results = this.vocabularyManager.searchWords(query);
            this.renderVocabularyList(results);
        } else {
            this.renderVocabulary();
        }
    }

    handleClearAll() {
        if (confirm('Bạn có chắc chắn muốn xóa tất cả từ vựng? Hành động này không thể hoàn tác!')) {
            // Clear all vocabulary
            this.vocabularyManager.vocabulary = [];
            this.vocabularyManager.saveVocabulary();
            this.vocabularyManager.clearSelection();
            
            Utils.showNotification('Đã xóa tất cả từ vựng!', 'success');
            this.renderVocabulary();
            this.updateStats();
        }
    }

    handleExport() {
        const data = this.vocabularyManager.getAllWords();
        const exportData = {
            vocabulary: data,
            exportDate: new Date().toISOString(),
            version: '1.0'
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

    handleImport(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                
                if (data.vocabulary && Array.isArray(data.vocabulary)) {
                    // Merge with existing data
                    let importCount = 0;
                    data.vocabulary.forEach(item => {
                        if (item.word && item.meaning) {
                            this.vocabularyManager.addWord(item.word, item.meaning);
                            importCount++;
                        }
                    });

                    Utils.showNotification(`Nhập thành công ${importCount} từ vựng!`, 'success');
                    this.renderVocabulary();
                    this.updateStats();
                } else {
                    Utils.showNotification('File không đúng định dạng!', 'error');
                }
            } catch (error) {
                Utils.showNotification('Lỗi khi đọc file: ' + error.message, 'error');
            }
        };
        
        reader.readAsText(file);
        e.target.value = ''; // Reset input
    }

    editWord(id) {
        const word = this.vocabularyManager.getWordById(id);
        if (word) {
            this.editingId = id;
            
            document.getElementById('wordInput').value = word.word;
            document.getElementById('meaningInput').value = word.meaning;
            
            // Update button text
            const submitBtn = document.querySelector('#addWordForm button[type="submit"]');
            if (submitBtn) {
                submitBtn.textContent = 'Cập nhật từ';
                submitBtn.className = submitBtn.className.replace('btn-primary', 'btn-success');
            }

            // Show cancel button
            this.showCancelButton();
            
            // Scroll to form
            document.getElementById('addWordForm').scrollIntoView({ behavior: 'smooth' });
        }
    }

    cancelEdit() {
        this.editingId = null;
        
        // Clear form
        document.getElementById('wordInput').value = '';
        document.getElementById('meaningInput').value = '';
        
        // Reset button
        const submitBtn = document.querySelector('#addWordForm button[type="submit"]');
        if (submitBtn) {
            submitBtn.textContent = 'Thêm từ';
            submitBtn.className = submitBtn.className.replace('btn-success', 'btn-primary');
        }

        this.hideCancelButton();
    }

    showCancelButton() {
        let cancelBtn = document.getElementById('cancelEditBtn');
        if (!cancelBtn) {
            cancelBtn = document.createElement('button');
            cancelBtn.id = 'cancelEditBtn';
            cancelBtn.type = 'button';
            cancelBtn.className = 'btn btn-secondary';
            cancelBtn.textContent = 'Hủy';
            cancelBtn.addEventListener('click', () => this.cancelEdit());
            
            const submitBtn = document.querySelector('#addWordForm button[type="submit"]');
            submitBtn.parentNode.insertBefore(cancelBtn, submitBtn.nextSibling);
        }
        cancelBtn.style.display = 'inline-block';
    }

    hideCancelButton() {
        const cancelBtn = document.getElementById('cancelEditBtn');
        if (cancelBtn) {
            cancelBtn.style.display = 'none';
        }
    }

    deleteWord(id) {
        const word = this.vocabularyManager.getWordById(id);
        if (word && confirm(`Bạn có chắc chắn muốn xóa từ "${word.word}"?`)) {
            this.vocabularyManager.deleteWord(id);
            Utils.showNotification('Đã xóa từ vựng!', 'success');
            this.renderVocabulary();
            this.updateStats();
        }
    }

    renderVocabulary() {
        const words = this.vocabularyManager.getAllWords();
        this.renderVocabularyList(words);
    }

    renderVocabularyList(words) {
        const container = document.getElementById('vocabularyList');
        if (!container) return;

        if (words.length === 0) {
            container.innerHTML = `
                <div class="text-center" style="padding: 60px 20px; color: #6c757d;">
                    <div style="font-size: 4rem; margin-bottom: 20px;">📝</div>
                    <h3>Chưa có từ vựng nào</h3>
                    <p>Hãy thêm từ vựng đầu tiên của bạn!</p>
                </div>
            `;
            return;
        }

        container.innerHTML = words.map(word => `
            <div class="vocab-item" data-id="${word.id}">
                <div style="flex: 1;">
                    <div class="vocab-word">${this.escapeHtml(word.word)}</div>
                    <div class="vocab-meaning">${this.escapeHtml(word.meaning)}</div>
                    <div style="font-size: 0.8rem; color: #999; margin-top: 5px;">
                        Đã học: ${word.studyCount} lần
                        ${word.lastStudied ? '| Lần cuối: ' + Utils.formatDate(word.lastStudied) : ''}
                    </div>
                </div>
                <div class="vocab-actions">
                    <button class="btn btn-secondary" style="padding: 8px 12px; font-size: 0.8rem;" onclick="createPage.editWord('${word.id}')">
                        ✏️ Sửa
                    </button>
                    <button class="btn btn-danger" style="padding: 8px 12px; font-size: 0.8rem;" onclick="createPage.deleteWord('${word.id}')">
                        🗑️ Xóa
                    </button>
                </div>
            </div>
        `).join('');
    }

    updateStats() {
        const stats = this.vocabularyManager.getStats();
        
        const totalElement = document.getElementById('totalWords');
        const studiedElement = document.getElementById('studiedWords');
        const displayCountElement = document.getElementById('displayCount');
        
        if (totalElement) {
            totalElement.textContent = stats.totalWords;
        }
        
        if (studiedElement) {
            studiedElement.textContent = stats.studiedWords;
        }
        
        if (displayCountElement) {
            displayCountElement.textContent = stats.totalWords;
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.createPage = new CreatePage();
});
