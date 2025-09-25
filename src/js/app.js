// Data Manager - Quản lý dữ liệu từ vựng
class VocabularyManager {
    constructor() {
        this.vocabulary = this.loadVocabulary();
        this.selectedWords = new Set();
    }

    // Load dữ liệu từ localStorage
    loadVocabulary() {
        const saved = localStorage.getItem('vocabulary_data');
        return saved ? JSON.parse(saved) : [];
    }

    // Save dữ liệu vào localStorage
    saveVocabulary() {
        localStorage.setItem('vocabulary_data', JSON.stringify(this.vocabulary));
    }

    // Thêm từ mới
    addWord(word, meaning) {
        const newWord = {
            id: Date.now().toString(),
            word: word.trim(),
            meaning: meaning.trim(),
            createdAt: new Date().toISOString(),
            studyCount: 0,
            lastStudied: null
        };
        
        this.vocabulary.push(newWord);
        this.saveVocabulary();
        return newWord;
    }

    // Sửa từ
    editWord(id, word, meaning) {
        const wordObj = this.vocabulary.find(w => w.id === id);
        if (wordObj) {
            wordObj.word = word.trim();
            wordObj.meaning = meaning.trim();
            this.saveVocabulary();
            return wordObj;
        }
        return null;
    }

    // Xóa từ
    deleteWord(id) {
        const index = this.vocabulary.findIndex(w => w.id === id);
        if (index !== -1) {
            this.vocabulary.splice(index, 1);
            this.selectedWords.delete(id);
            this.saveVocabulary();
            return true;
        }
        return false;
    }

    // Lấy tất cả từ vựng
    getAllWords() {
        return [...this.vocabulary];
    }

    // Lấy từ theo ID
    getWordById(id) {
        return this.vocabulary.find(w => w.id === id);
    }

    // Chọn/bỏ chọn từ cho quiz
    toggleWordSelection(id) {
        if (this.selectedWords.has(id)) {
            this.selectedWords.delete(id);
        } else {
            this.selectedWords.add(id);
        }
    }

    // Lấy các từ đã chọn
    getSelectedWords() {
        return this.vocabulary.filter(w => this.selectedWords.has(w.id));
    }

    // Xóa tất cả lựa chọn
    clearSelection() {
        this.selectedWords.clear();
    }

    // Chọn tất cả
    selectAll() {
        this.vocabulary.forEach(w => this.selectedWords.add(w.id));
    }

    // Cập nhật số lần học
    updateStudyCount(id) {
        const word = this.vocabulary.find(w => w.id === id);
        if (word) {
            word.studyCount++;
            word.lastStudied = new Date().toISOString();
            this.saveVocabulary();
        }
    }

    // Tìm kiếm từ
    searchWords(query) {
        const lowerQuery = query.toLowerCase();
        return this.vocabulary.filter(w => 
            w.word.toLowerCase().includes(lowerQuery) || 
            w.meaning.toLowerCase().includes(lowerQuery)
        );
    }

    // Thống kê
    getStats() {
        return {
            totalWords: this.vocabulary.length,
            selectedWords: this.selectedWords.size,
            studiedWords: this.vocabulary.filter(w => w.studyCount > 0).length
        };
    }
}

// Quiz Manager - Quản lý quiz
class QuizManager {
    constructor(vocabularyManager) {
        this.vocabularyManager = vocabularyManager;
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.answers = [];
    }

    // Tạo quiz từ các từ đã chọn
    createQuiz(selectedWords) {
        if (selectedWords.length < 2) {
            throw new Error('Cần ít nhất 2 từ để tạo quiz');
        }

        const questions = selectedWords.map(word => {
            // Tạo các đáp án sai
            const wrongAnswers = this.getRandomWrongAnswers(word.meaning, selectedWords, 3);
            const allOptions = [word.meaning, ...wrongAnswers];
            
            // Trộn đáp án
            this.shuffleArray(allOptions);

            return {
                id: word.id,
                question: word.word,
                correctAnswer: word.meaning,
                options: allOptions,
                answered: false,
                selectedAnswer: null,
                isCorrect: false
            };
        });

        // Trộn câu hỏi
        this.shuffleArray(questions);

        this.currentQuiz = {
            questions: questions,
            startTime: new Date(),
            endTime: null,
            totalQuestions: questions.length
        };

        this.currentQuestionIndex = 0;
        this.score = 0;
        this.answers = [];

        return this.currentQuiz;
    }

    // Lấy đáp án sai ngẫu nhiên
    getRandomWrongAnswers(correctAnswer, wordsList, count) {
        const wrongAnswers = wordsList
            .map(w => w.meaning)
            .filter(meaning => meaning !== correctAnswer);
        
        this.shuffleArray(wrongAnswers);
        
        // Nếu không đủ đáp án sai, tạo thêm đáp án giả
        while (wrongAnswers.length < count) {
            wrongAnswers.push(`Đáp án ${wrongAnswers.length + 1}`);
        }
        
        return wrongAnswers.slice(0, count);
    }

    // Trộn mảng
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    // Lấy câu hỏi hiện tại
    getCurrentQuestion() {
        if (!this.currentQuiz || this.currentQuestionIndex >= this.currentQuiz.questions.length) {
            return null;
        }
        return this.currentQuiz.questions[this.currentQuestionIndex];
    }

    // Trả lời câu hỏi
    answerQuestion(selectedAnswer) {
        const question = this.getCurrentQuestion();
        if (!question || question.answered) {
            return false;
        }

        question.answered = true;
        question.selectedAnswer = selectedAnswer;
        question.isCorrect = selectedAnswer === question.correctAnswer;

        if (question.isCorrect) {
            this.score++;
            // Cập nhật số lần học
            this.vocabularyManager.updateStudyCount(question.id);
        }

        this.answers.push({
            questionIndex: this.currentQuestionIndex,
            question: question.question,
            selectedAnswer: selectedAnswer,
            correctAnswer: question.correctAnswer,
            isCorrect: question.isCorrect,
            timestamp: new Date()
        });

        return question.isCorrect;
    }

    // Chuyển câu tiếp theo
    nextQuestion() {
        if (this.currentQuestionIndex < this.currentQuiz.questions.length - 1) {
            this.currentQuestionIndex++;
            return true;
        }
        return false;
    }

    // Câu trước
    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            return true;
        }
        return false;
    }

    // Kết thúc quiz
    finishQuiz() {
        if (this.currentQuiz) {
            this.currentQuiz.endTime = new Date();
            const duration = this.currentQuiz.endTime - this.currentQuiz.startTime;
            
            const results = {
                score: this.score,
                totalQuestions: this.currentQuiz.totalQuestions,
                percentage: Math.round((this.score / this.currentQuiz.totalQuestions) * 100),
                duration: duration,
                answers: [...this.answers],
                completedAt: new Date().toISOString()
            };

            // Lưu kết quả
            this.saveQuizResult(results);
            
            return results;
        }
        return null;
    }

    // Lưu kết quả quiz
    saveQuizResult(results) {
        const saved = JSON.parse(localStorage.getItem('quiz_history') || '[]');
        saved.push(results);
        
        // Chỉ giữ 50 kết quả gần nhất
        if (saved.length > 50) {
            saved.splice(0, saved.length - 50);
        }
        
        localStorage.setItem('quiz_history', JSON.stringify(saved));
    }

    // Lấy lịch sử quiz
    getQuizHistory() {
        return JSON.parse(localStorage.getItem('quiz_history') || '[]');
    }

    // Lấy tiến độ hiện tại
    getProgress() {
        if (!this.currentQuiz) {
            return { current: 0, total: 0, percentage: 0 };
        }

        return {
            current: this.currentQuestionIndex + 1,
            total: this.currentQuiz.totalQuestions,
            percentage: Math.round(((this.currentQuestionIndex + 1) / this.currentQuiz.totalQuestions) * 100)
        };
    }

    // Reset quiz
    resetQuiz() {
        this.currentQuiz = null;
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.answers = [];
    }
}

// Utility functions
class Utils {
    // Format thời gian
    static formatTime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        
        if (minutes > 0) {
            return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
        }
        return `${remainingSeconds}s`;
    }

    // Format ngày
    static formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('vi-VN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Debounce function
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Show notification
    static showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 10px;
            color: white;
            font-weight: 600;
            z-index: 9999;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;

        switch(type) {
            case 'success':
                notification.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
                break;
            case 'error':
                notification.style.background = 'linear-gradient(135deg, #dc3545, #fd7e14)';
                break;
            case 'warning':
                notification.style.background = 'linear-gradient(135deg, #ffc107, #fd7e14)';
                break;
            default:
                notification.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
        }

        document.body.appendChild(notification);

        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Auto remove
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// Export để sử dụng trong các file khác
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { VocabularyManager, QuizManager, Utils };
} else {
    window.VocabularyManager = VocabularyManager;
    window.QuizManager = QuizManager;
    window.Utils = Utils;
}
