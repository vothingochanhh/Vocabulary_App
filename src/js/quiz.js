// Quiz Page JavaScript
class QuizPage {
    constructor() {
        this.vocabularyManager = new VocabularyManager();
        this.quizManager = new QuizManager(this.vocabularyManager);
        this.isQuizActive = false;
        this.selectedWordsForQuiz = new Set();
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderWordSelection();
        this.updateStats();
        this.showSetupScreen();
    }

    bindEvents() {
        // Quiz setup
        const startQuizBtn = document.getElementById('startQuizBtn');
        if (startQuizBtn) {
            startQuizBtn.addEventListener('click', () => this.startQuiz());
        }

        // Word selection
        const selectAllBtn = document.getElementById('selectAllWords');
        const clearAllBtn = document.getElementById('clearAllWords');
        
        if (selectAllBtn) {
            selectAllBtn.addEventListener('click', () => this.selectAllWords());
        }
        
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => this.clearAllWords());
        }

        // Quiz control
        const nextQuestionBtn = document.getElementById('nextQuestionBtn');
        const prevQuestionBtn = document.getElementById('prevQuestionBtn');
        const finishQuizBtn = document.getElementById('finishQuizBtn');
        
        if (nextQuestionBtn) {
            nextQuestionBtn.addEventListener('click', () => this.nextQuestion());
        }
        
        if (prevQuestionBtn) {
            prevQuestionBtn.addEventListener('click', () => this.previousQuestion());
        }
        
        if (finishQuizBtn) {
            finishQuizBtn.addEventListener('click', () => this.finishQuiz());
        }

        // Quiz results
        const newQuizBtn = document.getElementById('newQuizBtn');
        const reviewBtn = document.getElementById('reviewBtn');
        
        if (newQuizBtn) {
            newQuizBtn.addEventListener('click', () => this.showSetupScreen());
        }
        
        if (reviewBtn) {
            reviewBtn.addEventListener('click', () => this.showReview());
        }

        // Search
        const searchInput = document.getElementById('searchWords');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => this.handleSearch(e), 300));
        }

        // Quiz history
        const historyBtn = document.getElementById('viewHistoryBtn');
        if (historyBtn) {
            historyBtn.addEventListener('click', () => this.showHistory());
        }
    }

    showSetupScreen() {
        this.hideAllScreens();
        document.getElementById('quizSetup').style.display = 'block';
        this.isQuizActive = false;
        this.renderWordSelection();
    }

    showQuizScreen() {
        this.hideAllScreens();
        document.getElementById('quizActive').style.display = 'block';
        this.isQuizActive = true;
    }

    showResultScreen() {
        this.hideAllScreens();
        document.getElementById('quizResults').style.display = 'block';
        this.isQuizActive = false;
    }

    hideAllScreens() {
        document.getElementById('quizSetup').style.display = 'none';
        document.getElementById('quizActive').style.display = 'none';
        document.getElementById('quizResults').style.display = 'none';
    }

    startQuiz() {
        const selectedWords = Array.from(this.selectedWordsForQuiz)
            .map(id => this.vocabularyManager.getWordById(id))
            .filter(word => word !== null);

        if (selectedWords.length < 2) {
            Utils.showNotification('Vui lòng chọn ít nhất 2 từ để bắt đầu quiz!', 'error');
            return;
        }

        try {
            this.quizManager.createQuiz(selectedWords);
            this.showQuizScreen();
            this.updateQuizDisplay();
            Utils.showNotification(`Bắt đầu quiz với ${selectedWords.length} câu hỏi!`, 'success');
        } catch (error) {
            Utils.showNotification('Lỗi khi tạo quiz: ' + error.message, 'error');
        }
    }

    updateQuizDisplay() {
        const question = this.quizManager.getCurrentQuestion();
        if (!question) return;

        // Update question
        const questionElement = document.getElementById('currentQuestion');
        if (questionElement) {
            questionElement.textContent = question.question;
        }

        // Update progress
        const progress = this.quizManager.getProgress();
        const progressElement = document.getElementById('quizProgress');
        if (progressElement) {
            progressElement.textContent = `Câu ${progress.current} / ${progress.total}`;
        }

        // Update progress bar
        const progressBar = document.getElementById('progressBar');
        if (progressBar) {
            progressBar.style.width = progress.percentage + '%';
        }

        // Update options
        this.renderQuizOptions(question);

        // Update navigation buttons
        this.updateQuizNavigation();

        // Update score
        const scoreElement = document.getElementById('currentScore');
        if (scoreElement) {
            scoreElement.textContent = `Điểm: ${this.quizManager.score}/${this.quizManager.currentQuestionIndex}`;
        }
    }

    renderQuizOptions(question) {
        const container = document.getElementById('quizOptions');
        if (!container) return;

        container.innerHTML = question.options.map((option, index) => `
            <button class="quiz-option ${question.answered ? (option === question.correctAnswer ? 'correct' : (option === question.selectedAnswer && !question.isCorrect ? 'incorrect' : 'disabled')) : ''}" 
                    ${question.answered ? 'disabled' : ''} 
                    onclick="quizPage.selectAnswer('${option.replace(/'/g, "\\'")}')">
                ${String.fromCharCode(65 + index)}. ${this.escapeHtml(option)}
            </button>
        `).join('');
    }

    selectAnswer(selectedAnswer) {
        const question = this.quizManager.getCurrentQuestion();
        if (!question || question.answered) return;

        const isCorrect = this.quizManager.answerQuestion(selectedAnswer);
        
        // Update display
        this.updateQuizDisplay();

        // Show feedback
        if (isCorrect) {
            Utils.showNotification('Chính xác! 🎉', 'success');
        } else {
            Utils.showNotification(`Sai rồi! Đáp án đúng là: ${question.correctAnswer}`, 'error');
        }

        // Auto advance after 2 seconds
        setTimeout(() => {
            if (this.quizManager.currentQuestionIndex < this.quizManager.currentQuiz.totalQuestions - 1) {
                this.nextQuestion();
            } else {
                // Show finish button
                document.getElementById('nextQuestionBtn').style.display = 'none';
                document.getElementById('finishQuizBtn').style.display = 'inline-block';
            }
        }, 2000);
    }

    nextQuestion() {
        if (this.quizManager.nextQuestion()) {
            this.updateQuizDisplay();
        }
    }

    previousQuestion() {
        if (this.quizManager.previousQuestion()) {
            this.updateQuizDisplay();
        }
    }

    updateQuizNavigation() {
        const prevBtn = document.getElementById('prevQuestionBtn');
        const nextBtn = document.getElementById('nextQuestionBtn');
        const finishBtn = document.getElementById('finishQuizBtn');

        if (prevBtn) {
            prevBtn.disabled = this.quizManager.currentQuestionIndex === 0;
        }

        const currentQuestion = this.quizManager.getCurrentQuestion();
        if (nextBtn && finishBtn) {
            if (this.quizManager.currentQuestionIndex === this.quizManager.currentQuiz.totalQuestions - 1) {
                nextBtn.style.display = 'none';
                finishBtn.style.display = currentQuestion?.answered ? 'inline-block' : 'none';
            } else {
                nextBtn.style.display = 'inline-block';
                finishBtn.style.display = 'none';
                nextBtn.disabled = !currentQuestion?.answered;
            }
        }
    }

    finishQuiz() {
        const results = this.quizManager.finishQuiz();
        if (results) {
            this.showResultScreen();
            this.displayResults(results);
        }
    }

    displayResults(results) {
        // Score
        const scoreElement = document.getElementById('finalScore');
        if (scoreElement) {
            scoreElement.textContent = `${results.score}/${results.totalQuestions}`;
        }

        // Percentage
        const percentageElement = document.getElementById('scorePercentage');
        if (percentageElement) {
            percentageElement.textContent = `${results.percentage}%`;
        }

        // Time
        const timeElement = document.getElementById('quizTime');
        if (timeElement) {
            timeElement.textContent = Utils.formatTime(results.duration);
        }

        // Grade
        const gradeElement = document.getElementById('scoreGrade');
        if (gradeElement) {
            let grade, color;
            if (results.percentage >= 90) {
                grade = 'Xuất sắc!';
                color = '#28a745';
            } else if (results.percentage >= 80) {
                grade = 'Tốt!';
                color = '#17a2b8';
            } else if (results.percentage >= 70) {
                grade = 'Khá';
                color = '#ffc107';
            } else if (results.percentage >= 60) {
                grade = 'Trung bình';
                color = '#fd7e14';
            } else {
                grade = 'Cần cố gắng thêm';
                color = '#dc3545';
            }
            
            gradeElement.textContent = grade;
            gradeElement.style.color = color;
        }

        // Detailed answers
        this.displayDetailedAnswers(results.answers);
    }

    displayDetailedAnswers(answers) {
        const container = document.getElementById('detailedAnswers');
        if (!container) return;

        container.innerHTML = answers.map((answer, index) => `
            <div class="card" style="margin-bottom: 15px;">
                <div class="card-header">
                    <strong>Câu ${index + 1}: ${this.escapeHtml(answer.question)}</strong>
                </div>
                <div style="padding: 15px;">
                    <div style="margin-bottom: 10px;">
                        <strong>Bạn chọn:</strong> 
                        <span style="color: ${answer.isCorrect ? '#28a745' : '#dc3545'};">
                            ${this.escapeHtml(answer.selectedAnswer)}
                        </span>
                    </div>
                    ${!answer.isCorrect ? `
                        <div>
                            <strong>Đáp án đúng:</strong> 
                            <span style="color: #28a745;">${this.escapeHtml(answer.correctAnswer)}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `).join('');
    }

    showReview() {
        const container = document.getElementById('detailedAnswers');
        if (container.style.display === 'none') {
            container.style.display = 'block';
            document.getElementById('reviewBtn').textContent = 'Ẩn chi tiết';
        } else {
            container.style.display = 'none';
            document.getElementById('reviewBtn').textContent = 'Xem chi tiết';
        }
    }

    showHistory() {
        const history = this.quizManager.getQuizHistory();
        const modal = this.createHistoryModal(history);
        document.body.appendChild(modal);
        modal.classList.add('show');
    }

    createHistoryModal(history) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px;">
                <span class="close" onclick="this.parentElement.parentElement.remove()">&times;</span>
                <h3>Lịch sử Quiz</h3>
                <div style="max-height: 400px; overflow-y: auto; margin-top: 20px;">
                    ${history.length === 0 ? 
                        '<p>Chưa có lịch sử quiz nào.</p>' :
                        history.reverse().map((result, index) => `
                            <div class="card" style="margin-bottom: 15px;">
                                <div style="padding: 15px;">
                                    <div style="display: flex; justify-content: space-between; align-items: center;">
                                        <div>
                                            <strong>Quiz #${history.length - index}</strong>
                                            <div style="font-size: 0.9rem; color: #666;">
                                                ${Utils.formatDate(result.completedAt)}
                                            </div>
                                        </div>
                                        <div style="text-align: right;">
                                            <div style="font-size: 1.2rem; font-weight: bold; color: ${result.percentage >= 70 ? '#28a745' : '#dc3545'};">
                                                ${result.score}/${result.totalQuestions} (${result.percentage}%)
                                            </div>
                                            <div style="font-size: 0.9rem; color: #666;">
                                                ${Utils.formatTime(result.duration)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        `).join('')
                    }
                </div>
            </div>
        `;
        
        return modal;
    }

    toggleWordSelection(id) {
        if (this.selectedWordsForQuiz.has(id)) {
            this.selectedWordsForQuiz.delete(id);
        } else {
            this.selectedWordsForQuiz.add(id);
        }
        this.updateStartButton();
    }

    selectAllWords() {
        const allWords = this.vocabularyManager.getAllWords();
        allWords.forEach(word => this.selectedWordsForQuiz.add(word.id));
        this.renderWordSelection();
        this.updateStartButton();
        Utils.showNotification('Đã chọn tất cả từ vựng!', 'success');
    }

    clearAllWords() {
        this.selectedWordsForQuiz.clear();
        this.renderWordSelection();
        this.updateStartButton();
        Utils.showNotification('Đã bỏ chọn tất cả!', 'success');
    }

    updateStartButton() {
        const startBtn = document.getElementById('startQuizBtn');
        const countElement = document.getElementById('selectedCount');
        
        if (startBtn && countElement) {
            const count = this.selectedWordsForQuiz.size;
            countElement.textContent = count;
            
            if (count < 2) {
                startBtn.disabled = true;
                startBtn.textContent = 'Chọn ít nhất 2 từ';
            } else {
                startBtn.disabled = false;
                startBtn.textContent = `Bắt đầu Quiz (${count} từ)`;
            }
        }
    }

    handleSearch(e) {
        const query = e.target.value.trim();
        if (query) {
            const results = this.vocabularyManager.searchWords(query);
            this.renderWordSelection(results);
        } else {
            this.renderWordSelection();
        }
    }

    renderWordSelection(words = null) {
        const container = document.getElementById('wordSelectionList');
        if (!container) return;

        const wordsToRender = words || this.vocabularyManager.getAllWords();

        if (wordsToRender.length === 0) {
            container.innerHTML = `
                <div class="text-center" style="padding: 40px 20px; color: #6c757d;">
                    <div style="font-size: 3rem; margin-bottom: 15px;">📝</div>
                    <p>Không có từ vựng nào để tạo quiz</p>
                    <p><a href="create.html">Thêm từ vựng mới</a></p>
                </div>
            `;
            return;
        }

        container.innerHTML = wordsToRender.map(word => {
            const isSelected = this.selectedWordsForQuiz.has(word.id);
            return `
                <div class="vocab-item ${isSelected ? 'selected' : ''}" data-id="${word.id}">
                    <input type="checkbox" class="vocab-checkbox" 
                           ${isSelected ? 'checked' : ''} 
                           onchange="quizPage.toggleWordSelection('${word.id}')">
                    <div style="flex: 1;">
                        <div class="vocab-word">${this.escapeHtml(word.word)}</div>
                        <div class="vocab-meaning">${this.escapeHtml(word.meaning)}</div>
                        <div style="font-size: 0.8rem; color: #999; margin-top: 3px;">
                            Đã học: ${word.studyCount} lần
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        this.updateStartButton();
    }

    updateStats() {
        const stats = this.vocabularyManager.getStats();
        const history = this.quizManager.getQuizHistory();
        
        document.getElementById('totalWordsCount').textContent = stats.totalWords;
        document.getElementById('quizHistoryCount').textContent = history.length;
        
        if (history.length > 0) {
            const averageScore = Math.round(
                history.reduce((sum, result) => sum + result.percentage, 0) / history.length
            );
            document.getElementById('averageScore').textContent = averageScore + '%';
        } else {
            document.getElementById('averageScore').textContent = '0%';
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
    window.quizPage = new QuizPage();
});
