// 遊戲狀態
let board = ['', '', '', '', '', '', '', '', ''];
let currentPlayer = 'X';
let gameActive = true;
let gameMode = ''; // 'pvp' 或 'pvai'
let isComputerTurn = false;

// 獲取元素
const cells = document.querySelectorAll('.cell');
const statusDisplay = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const modeSelection = document.getElementById('modeSelection');
const pvpBtn = document.getElementById('pvpBtn');
const pvaiBtn = document.getElementById('pvaiBtn');

// 獲勝組合
const winningConditions = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// 初始化遊戲
function initGame() {
    cells.forEach(cell => {
        cell.addEventListener('click', handleCellClick);
    });
    resetBtn.addEventListener('click', resetGame);
    pvpBtn.addEventListener('click', () => startGame('pvp'));
    pvaiBtn.addEventListener('click', () => startGame('pvai'));
}

// 開始遊戲
function startGame(mode) {
    gameMode = mode;
    modeSelection.style.display = 'none';
    resetGame();
}

// 處理格子點擊
function handleCellClick(e) {
    const clickedCell = e.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    // 如果格子已被佔用或遊戲結束或電腦回合，則不執行
    if (board[clickedCellIndex] !== '' || !gameActive || isComputerTurn) {
        return;
    }

    // 更新格子
    updateCell(clickedCell, clickedCellIndex);
    // 檢查結果
    checkResult();
}

// 更新格子
function updateCell(cell, index) {
    board[index] = currentPlayer;
    cell.textContent = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase());
    cell.classList.add('disabled');
}

// 檢查遊戲結果
function checkResult() {
    let roundWon = false;

    // 檢查是否有玩家獲勝
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (board[a] === '' || board[b] === '' || board[c] === '') {
            continue;
        }
        if (board[a] === board[b] && board[b] === board[c]) {
            roundWon = true;
            // 高亮獲勝格子
            cells[a].classList.add('winner');
            cells[b].classList.add('winner');
            cells[c].classList.add('winner');
            break;
        }
    }

    if (roundWon) {
        statusDisplay.textContent = `玩家 ${currentPlayer} 獲勝！🎉`;
        gameActive = false;
        return;
    }

    // 檢查是否平局
    const roundDraw = !board.includes('');
    if (roundDraw) {
        statusDisplay.textContent = '平局！';
        gameActive = false;
        return;
    }

    // 切換玩家
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    statusDisplay.textContent = `玩家 ${currentPlayer} 的回合`;

    // 如果是對戰電腦模式且輪到 O (電腦)
    if (gameMode === 'pvai' && currentPlayer === 'O' && gameActive) {
        isComputerTurn = true;
        statusDisplay.textContent = '電腦思考中...';
        setTimeout(makeComputerMove, 500);
    }
}

// 電腦下棋
function makeComputerMove() {
    const bestMove = getBestMove();
    const cell = cells[bestMove];

    updateCell(cell, bestMove);
    isComputerTurn = false;
    checkResult();
}

// 獲取最佳移動 (使用 Minimax 演算法)
function getBestMove() {
    let bestScore = -Infinity;
    let bestMove = 0;

    for (let i = 0; i < 9; i++) {
        if (board[i] === '') {
            board[i] = 'O';
            let score = minimax(board, 0, false);
            board[i] = '';

            if (score > bestScore) {
                bestScore = score;
                bestMove = i;
            }
        }
    }
    return bestMove;
}

// Minimax 演算法
function minimax(board, depth, isMaximizing) {
    const result = checkWinner();

    if (result !== null) {
        if (result === 'O') return 10 - depth;
        if (result === 'X') return depth - 10;
        if (result === 'draw') return 0;
    }

    if (isMaximizing) {
        let bestScore = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'O';
                let score = minimax(board, depth + 1, false);
                board[i] = '';
                bestScore = Math.max(score, bestScore);
            }
        }
        return bestScore;
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < 9; i++) {
            if (board[i] === '') {
                board[i] = 'X';
                let score = minimax(board, depth + 1, true);
                board[i] = '';
                bestScore = Math.min(score, bestScore);
            }
        }
        return bestScore;
    }
}

// 檢查勝者 (用於 minimax)
function checkWinner() {
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (board[a] !== '' && board[a] === board[b] && board[b] === board[c]) {
            return board[a];
        }
    }

    if (!board.includes('')) {
        return 'draw';
    }

    return null;
}

// 重置遊戲
function resetGame() {
    board = ['', '', '', '', '', '', '', '', ''];
    currentPlayer = 'X';
    gameActive = true;
    isComputerTurn = false;
    statusDisplay.textContent = `玩家 ${currentPlayer} 的回合`;

    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o', 'disabled', 'winner');
    });

    // 如果沒有選擇模式，顯示模式選擇
    if (gameMode === '') {
        modeSelection.style.display = 'block';
    }
}

// 啟動遊戲
initGame();
