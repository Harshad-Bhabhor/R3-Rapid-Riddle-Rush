const CATEGORIES = {
    animals: {
        easy: ['cat', 'dog', 'lion', 'bear', 'frog', 'whale', 'shark', 'zebra'],
        medium: ['tiger', 'monkey', 'rabbit', 'panda', 'dolphin', 'penguin', 'giraffe', 'octopus'],
        hard: ['elephant', 'kangaroo', 'alligator', 'butterfly', 'crocodile', 'porcupine', 'chameleon', 'armadillo']
    },
    tech: {
        easy: ['code', 'chip', 'data', 'node', 'cloud', 'logic', 'drive', 'patch'],
        medium: ['server', 'browser', 'mobile', 'virtual', 'network', 'script', 'matrix', 'pixel'],
        hard: ['database', 'algorithm', 'interface', 'firewall', 'processor', 'encryption', 'hardware', 'javascript']
    },
    colors: {
        easy: ['red', 'blue', 'pink', 'gold', 'cyan', 'teal', 'gray', 'lime'],
        medium: ['orange', 'violet', 'indigo', 'maroon', 'silver', 'bronze', 'aqua', 'beige'],
        hard: ['turquoise', 'emerald', 'scarlet', 'cerulean', 'lavender', 'magenta', 'sapphire', 'periwinkle']
    },
    fruits: {
        easy: ['pear', 'plum', 'kiwi', 'lime', 'fig', 'date', 'guava', 'melon'],
        medium: ['mango', 'papaya', 'orange', 'banana', 'apricot', 'avocado', 'coconut', 'grapes'],
        hard: ['pomegranate', 'persimmon', 'starfruit', 'dragonfruit', 'blackberry', 'blueberry', 'cranberry', 'elderberry']
    },
    countries: {
        easy: ['peru', 'mali', 'oman', 'laos', 'chad', 'fiji', 'iran', 'iraq'],
        medium: ['spain', 'italy', 'greece', 'canada', 'poland', 'sweden', 'belgium', 'norway'],
        hard: ['switzerland', 'luxembourg', 'czechia', 'slovenia', 'madagascar', 'kazakhstan', 'azerbaijan', 'philippines']
    },
    cars: {
        easy: ['mini', 'fiat', 'tesla', 'ford', 'jeep', 'bmw', 'audi', 'kias'],
        medium: ['toyota', 'honda', 'hyundai', 'nissan', 'subaru', 'mazda', 'volvo', 'mazdas'],
        hard: ['lamborghini', 'ferrari', 'mercedes', 'bugatti', 'porsche', 'maserati', 'rollsroyce', 'astonmartin']
    }
};

const MAX_LEVEL = 9;
const START_TIME = 30;
const BONUS_TRY_POINTS = 5;
const BONUS_TIME_POINTS = 2;
const STORAGE_KEYS = {
    bestScore: 'word-scramble-best-score',
    bestStreak: 'word-scramble-best-streak'
};

let currentCategory = 'animals';
let currentLevel = 1;
let currentWord = '';
let scrambledWord = '';
let guessedLetters = [];
let incorrectLetters = [];
let revealedLetters = [];
let tries = 3;
let lastEndReason = null;
let currentGameScore = 0;
let totalScore = 0;
let currentStreak = 0;
let bestScore = 0;
let bestStreak = 0;
let timeRemaining = START_TIME;
let timerInterval = null;
let gameOver = false;
let powerups = {
    hint: 1,
    remove: 1,
    shuffle: 1
};

const scrambledWordEl = document.getElementById('scrambledWord');
const scoreEl = document.getElementById('score');
const bestScoreEl = document.getElementById('bestScore');
const streakEl = document.getElementById('streak');
const levelNumberEl = document.getElementById('levelNumber');
const levelStageEl = document.getElementById('levelStage');
const progressLabelEl = document.getElementById('progressLabel');
const progressFillEl = document.getElementById('progressFill');
const timerEl = document.getElementById('timer');
const clueBoxEl = document.getElementById('clueBox');
const randomBtnEl = document.getElementById('randomBtn');
const resetBtnEl = document.getElementById('resetBtn');
const submitWordBtnEl = document.getElementById('submitWordBtn');
const wordGuessInputEl = document.getElementById('wordGuessInput');
const categorySelectEl = document.getElementById('categorySelect');
const resultMessageEl = document.getElementById('resultMessage');
const hintTextEl = document.getElementById('hintText');
const hintBtnEl = document.getElementById('hintBtn');
const removeBtnEl = document.getElementById('removeBtn');
const shuffleBtnEl = document.getElementById('shuffleBtn');
const gameCardEl = document.getElementById('gameCard');

function loadStorage() {
    bestScore = parseInt(localStorage.getItem(STORAGE_KEYS.bestScore), 10) || 0;
    bestStreak = parseInt(localStorage.getItem(STORAGE_KEYS.bestStreak), 10) || 0;
}

function saveStorage() {
    localStorage.setItem(STORAGE_KEYS.bestScore, bestScore);
    localStorage.setItem(STORAGE_KEYS.bestStreak, bestStreak);
}

function getStageName(level) {
    if (level <= 3) return 'Easy';
    if (level <= 6) return 'Medium';
    return 'Hard';
}

function getDifficulty(level) {
    if (level <= 3) return 'easy';
    if (level <= 6) return 'medium';
    return 'hard';
}

function chooseWord() {
    const difficulty = getDifficulty(currentLevel);
    const words = CATEGORIES[currentCategory][difficulty];
    let word = words[Math.floor(Math.random() * words.length)];
    if (word === currentWord) {
        const alternate = words.filter(w => w !== currentWord);
        if (alternate.length > 0) {
            word = alternate[Math.floor(Math.random() * alternate.length)];
        }
    }
    return word.toLowerCase();
}

function scrambleWord(word) {
    if (word.length <= 1) return word;
    const letters = word.split('');
    let scrambled = letters.slice();
    do {
        for (let i = scrambled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [scrambled[i], scrambled[j]] = [scrambled[j], scrambled[i]];
        }
    } while (scrambled.join('') === word && word.length > 1);
    return scrambled.join('');
}

function updateDisplay() {
    scrambledWordEl.textContent = scrambledWord.toUpperCase();
    scoreEl.textContent = totalScore;
    bestScoreEl.textContent = bestScore;
    streakEl.textContent = currentStreak;
    levelNumberEl.textContent = currentLevel;
    levelStageEl.textContent = getStageName(currentLevel);
    progressLabelEl.textContent = `${currentLevel} / ${MAX_LEVEL}`;
    progressFillEl.style.width = `${((currentLevel - 1) / (MAX_LEVEL - 1)) * 100}%`;
    timerEl.textContent = timeRemaining;
    hintBtnEl.textContent = `Hint (${powerups.hint})`;
    removeBtnEl.textContent = `Remove (${powerups.remove})`;
    shuffleBtnEl.textContent = `Shuffle (${powerups.shuffle})`;
    hintBtnEl.disabled = powerups.hint <= 0 || gameOver;
    removeBtnEl.disabled = powerups.remove <= 0 || gameOver;
    shuffleBtnEl.disabled = powerups.shuffle <= 0 || gameOver;
    const revealedText = revealedLetters.length ? revealedLetters.join(', ').toUpperCase() : 'none';
    clueBoxEl.textContent = `Category: ${currentCategory} | Length: ${currentWord.length} letters | Revealed: ${revealedText}`;
}

function startTimer() {
    stopTimer();
    timeRemaining = START_TIME;
    timerEl.textContent = timeRemaining;
    timerInterval = setInterval(() => {
        if (gameOver) return;
        timeRemaining -= 1;
        if (timeRemaining <= 0) {
            timeRemaining = 0;
            updateDisplay();
            endGame(false, 'timeout');
            return;
        }
        timerEl.textContent = timeRemaining;
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
}

function openResult(message, type) {
    resultMessageEl.textContent = message;
    resultMessageEl.className = `result-message show ${type}`;
}

function isWordComplete() {
    return currentWord.split('').every(letter => guessedLetters.includes(letter));
}

function guessWord() {
    const guess = wordGuessInputEl.value.trim().toLowerCase();
    if (!guess || gameOver) return;

    if (guess === currentWord) {
        endGame(true);
    } else {
        tries -= 1;
        currentGameScore = Math.max(0, currentGameScore - 8);
        wordGuessInputEl.value = '';
        gameCardEl.classList.add('shake');
        setTimeout(() => gameCardEl.classList.remove('shake'), 350);
        hintTextEl.textContent = 'That was not the word. Try again or use a power-up.';
        if (tries <= 0) {
            endGame(false);
        }
        updateDisplay();
    }
}

function awardPowerup() {
    const types = ['hint', 'remove', 'shuffle'];
    const available = types.filter(type => powerups[type] < 3);
    if (!available.length) return;
    const award = available[Math.floor(Math.random() * available.length)];
    powerups[award] += 1;
    hintTextEl.textContent = `Win bonus: +1 ${award} power-up!`;
}

function endGame(won, reason = 'guess') {
    lastEndReason = reason;
    gameOver = true;
    stopTimer();
    if (won) {
        const bonus = tries * BONUS_TRY_POINTS + timeRemaining * BONUS_TIME_POINTS;
        currentGameScore += bonus;
        totalScore += currentGameScore;
        currentStreak += 1;
        if (totalScore > bestScore) bestScore = totalScore;
        if (currentStreak > bestStreak) bestStreak = currentStreak;
        awardPowerup();
        if (currentLevel < MAX_LEVEL) currentLevel += 1;
        openResult(`🎉 You Won! Word: ${currentWord.toUpperCase()} | +${bonus} bonus`, 'success');
    } else {
        currentStreak = 0;
        if (reason === 'timeout') {
            openResult('⏱️ Time is up! Try the next word without looking back.', 'game-over');
        } else {
            openResult(`😢 Game Over! Word: ${currentWord.toUpperCase()} | Score: ${currentGameScore}`, 'game-over');
        }
    }
    saveStorage();
    updateDisplay();
}

function resetGame() {
    // Prevent using Reset to reshuffle or extend the timer/tries.
    // If the round has ended, ask the player to use Random for a new word.
    if (gameOver) {
        hintTextEl.textContent = 'Round ended. Click Random to start a new word.';
        return;
    }

    // During an active round Reset only clears the input and minor UI hints.
    // It does NOT reshuffle the scramble, reset the timer, or restore tries.
    wordGuessInputEl.value = '';
    hintTextEl.textContent = 'Input cleared. The scramble, tries, and timer remain unchanged.';
    resultMessageEl.className = 'result-message';
    updateDisplay();
}

function newWord() {
    currentWord = chooseWord();
    scrambledWord = scrambleWord(currentWord);
    revealedLetters = [];
    tries = 3;
    currentGameScore = 0;
    gameOver = false;
    wordGuessInputEl.value = '';
    resultMessageEl.className = 'result-message';
    hintTextEl.textContent = 'Use the clue and guess the full word.';
    updateDisplay();
    startTimer();
}

function revealHint() {
    if (gameOver || powerups.hint <= 0) return;
    const hidden = [...new Set(currentWord.split(''))].filter(letter => !revealedLetters.includes(letter));
    if (!hidden.length) return;
    const letter = hidden[Math.floor(Math.random() * hidden.length)];
    revealedLetters.push(letter);
    powerups.hint -= 1;
    hintTextEl.textContent = `Hint: one letter is ${letter.toUpperCase()}.`;
    updateDisplay();
}

function removeWrongExtra() {
    if (gameOver || powerups.remove <= 0) return;
    powerups.remove -= 1;
    tries += 1;
    hintTextEl.textContent = 'Extra try unlocked. Stay calm and solve it.';
    updateDisplay();
}

function shuffleButtons() {
    if (gameOver || powerups.shuffle <= 0) return;
    powerups.shuffle -= 1;
    scrambledWord = scrambleWord(currentWord);
    hintTextEl.textContent = 'The scramble was refreshed. Try again.';
    updateDisplay();
}

function handleCategoryChange() {
    currentCategory = categorySelectEl.value;
    currentLevel = 1;
    currentStreak = 0;
    powerups = { hint: 1, remove: 1, shuffle: 1 };
    newWord();
}

function initGame() {
    loadStorage();
    currentCategory = categorySelectEl.value;
    currentLevel = 1;
    currentStreak = 0;
    totalScore = 0;
    powerups = { hint: 1, remove: 1, shuffle: 1 };
    currentWord = chooseWord();
    scrambledWord = scrambleWord(currentWord);
    guessedLetters = [];
    incorrectLetters = [];
    revealedLetters = [];
    tries = 3;
    currentGameScore = 0;
    gameOver = false;
    resultMessageEl.className = 'result-message';
    hintTextEl.textContent = 'Use the clue and guess the full word.';
    updateDisplay();
    startTimer();
}

randomBtnEl.addEventListener('click', newWord);
resetBtnEl.addEventListener('click', resetGame);
submitWordBtnEl.addEventListener('click', guessWord);
wordGuessInputEl.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        guessWord();
    }
});
categorySelectEl.addEventListener('change', handleCategoryChange);
hintBtnEl.addEventListener('click', revealHint);
removeBtnEl.addEventListener('click', removeWrongExtra);
shuffleBtnEl.addEventListener('click', shuffleButtons);

initGame();
