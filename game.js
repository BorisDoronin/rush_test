// --- Инициализация Telegram Web App ---
Telegram.WebApp.ready();
Telegram.WebApp.expand(); // Разворачиваем приложение на весь экран

// --- Инициализация Canvas ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = 320; 
canvas.height = 480;

// --- Переменные игры ---
let score = 0;
let gameOver = false;
const laneWidth = canvas.width / 3;

// Объект игрока (машины)
const player = {
    width: 30,
    height: 50,
    x: canvas.width / 2 - 15,
    y: canvas.height - 70,
    lane: 1 // 0=left, 1=center, 2=right
};

// --- Функции рисования ---
function drawRoad() {
    ctx.fillStyle = '#666';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Рисуем линии разметки
    ctx.fillStyle = '#fff';
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.fillRect(laneWidth - 2, i, 4, 20);
        ctx.fillRect(laneWidth * 2 - 2, i, 4, 20);
    }
}

function drawPlayer() {
    ctx.fillStyle = 'blue';
    ctx.fillRect(player.x, player.y, player.width, player.height);
}

function drawScore() {
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';
    ctx.fillText('Счет: ' + score, 10, 30);
}

// --- Управление (тап по экрану) ---
canvas.addEventListener('click', (event) => {
    if (gameOver) return;

    // Определяем, какую полосу выбрал пользователь
    const clickX = event.clientX - canvas.getBoundingClientRect().left;

    if (clickX < laneWidth && player.lane > 0) {
        player.lane--; // Едем влево
    } else if (clickX > laneWidth * 2 && player.lane < 2) {
        player.lane++; // Едем вправо
    }
    
    // Обновляем позицию X на основе полосы
    player.x = player.lane * laneWidth + laneWidth / 2 - player.width / 2;
});

// --- Основной игровой цикл ---
function updateGame() {
    if (gameOver) return;

    score += 1; // Увеличиваем счет с каждым кадром

    drawRoad();
    drawPlayer();
    drawScore();

    // В реальной игре здесь была бы логика препятствий и столкновений.

    requestAnimationFrame(updateGame);
}

// --- Интеграция с Telegram API ---

// Эта функция вызывается, когда игра заканчивается (например, по таймеру или при столкновении)
function triggerGameOver() {
    gameOver = true;
    // Показываем оверлей окончания игры
    document.getElementById('finalScore').textContent = score;
    document.getElementById('game-overlay').style.display = 'flex';
}

// Эта функция вызывается при нажатии кнопки "Отправить счет"
function sendScoreToTelegram() {
    if (Telegram.WebApp.initDataUnsafe.user) {
        // Отправляем данные обратно боту в формате JSON
        Telegram.WebApp.sendData(JSON.stringify({
            command: "gameOver", // Имя команды, которую ждет ваш бот (см. bot.py)
            score: score
        }));
        
        // Опционально: закрываем Mini App после отправки
        // Telegram.WebApp.close(); 
    } else {
        alert("Запустите игру через приложение Telegram, чтобы отправить счет.");
    }
}

// Запуск игры
updateGame();

// Пример: Имитация конца игры через 30 секунд для демонстрации
setTimeout(triggerGameOver, 30000); 