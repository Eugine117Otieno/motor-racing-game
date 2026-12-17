
const canvas = document.getElementById("gameCanvas");

if (canvas) {
    const ctx = canvas.getContext("2d");

    const scoreDisplay = document.getElementById("score");
    const coinsDisplay = document.getElementById("coins");
    const speedDisplay = document.getElementById("speed");
    const bestDisplay = document.getElementById("best");
    const message = document.getElementById("message");

    const startBtn = document.getElementById("startBtn");
    const restartBtn = document.getElementById("restartBtn");
    const leftBtn = document.getElementById("leftBtn");
    const rightBtn = document.getElementById("rightBtn");

    const roadLeft = 50;
    const roadRight = 350;
    const laneWidth = 100;

    let player;
    let enemies;
    let coins;
    let score;
    let coinCount;
    let speed;
    let running = false;
    let gameOver = false;
    let roadLines = 0;
    let animationId;
    let spawnTimer = 0;
    let coinTimer = 0;

    let bestScore = Number(localStorage.getItem("racingBest")) || 0;

    bestDisplay.textContent = bestScore;

    function resetGame() {
        player = {
            x: 185,
            y: 500,
            width: 30,
            height: 60
        };

        enemies = [];
        coins = [];
        score = 0;
        coinCount = 0;
        speed = 4;
        roadLines = 0;
        spawnTimer = 0;
        coinTimer = 0;

        scoreDisplay.textContent = score;
        coinsDisplay.textContent = coinCount;
        speedDisplay.textContent = 1;

        gameOver = false;
    }

    function drawRoad() {
        ctx.fillStyle = "#16803c";
        ctx.fillRect(0, 0, 400, 600);

        ctx.fillStyle = "#444";
        ctx.fillRect(roadLeft, 0, 300, 600);

        ctx.fillStyle = "white";
        ctx.fillRect(roadLeft, 0, 5, 600);
        ctx.fillRect(roadRight - 5, 0, 5, 600);

        ctx.fillStyle = "#ffcc00";

        for (let i = 0; i < 6; i++) {
            let y = (i * 120 + roadLines) % 720;

            ctx.fillRect(147, y, 6, 60);
            ctx.fillRect(247, y, 6, 60);
        }

        roadLines += speed;
    }

    function drawCar(x, y, color) {
        // Car body
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 30, 60);

        // Windows
        ctx.fillStyle = "#a7f3ff";
        ctx.fillRect(x + 5, y + 10, 20, 12);
        ctx.fillRect(x + 5, y + 35, 20, 10);

        // Wheels
        ctx.fillStyle = "black";
        ctx.fillRect(x - 4, y + 8, 5, 15);
        ctx.fillRect(x + 29, y + 8, 5, 15);
        ctx.fillRect(x - 4, y + 38, 5, 15);
        ctx.fillRect(x + 29, y + 38, 5, 15);

        // Lights
        ctx.fillStyle = "#ff0000";
        ctx.fillRect(x + 3, y + 55, 6, 4);
        ctx.fillRect(x + 21, y + 55, 6, 4);
    }

    function drawCoin(coin) {
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, 12, 0, Math.PI * 2);

        ctx.fillStyle = "#ffcc00";
        ctx.fill();

        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#8b5a00";
        ctx.font = "bold 14px Arial";
        ctx.fillText("$", coin.x - 4, coin.y + 5);
    }

    function spawnEnemy() {
        const lanes = [85, 185, 285];

        const lane = lanes[Math.floor(Math.random() * lanes.length)];

        enemies.push({
            x: lane,
            y: -70,
            width: 30,
            height: 60,
            color: ["blue", "orange", "purple", "white"][
                Math.floor(Math.random() * 4)
            ]
        });
    }

    function spawnCoin() {
        const lanes = [100, 200, 300];

        coins.push({
            x: lanes[Math.floor(Math.random() * lanes.length)],
            y: -20,
            radius: 12
        });
    }

    function collision(a, b) {
        return (
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y
        );
    }

    function update() {
        if (!running) return;

        drawRoad();

        drawCar(player.x, player.y, "#ff0000");

        spawnTimer++;

        if (spawnTimer > Math.max(35, 90 - speed * 5)) {
            spawnEnemy();
            spawnTimer = 0;
        }

        coinTimer++;

        if (coinTimer > 100) {
            spawnCoin();
            coinTimer = 0;
        }

        // Update enemies
        enemies.forEach((enemy, index) => {
            enemy.y += speed;

            drawCar(enemy.x, enemy.y, enemy.color);

            if (collision(player, enemy)) {
                endGame();
            }

            if (enemy.y > 600) {
                enemies.splice(index, 1);
                score += 10;
            }
        });

        // Update coins
        coins.forEach((coin, index) => {
            coin.y += speed;

            drawCoin(coin);

            const coinBox = {
                x: coin.x - 12,
                y: coin.y - 12,
                width: 24,
                height: 24
            };

            if (collision(player, coinBox)) {
                coins.splice(index, 1);
                coinCount++;
                score += 25;

                coinsDisplay.textContent = coinCount;
            }

            if (coin.y > 600) {
                coins.splice(index, 1);
            }
        });

        score += 1;

        speed = Math.min(10, 4 + score / 500);

        scoreDisplay.textContent = score;
        speedDisplay.textContent = Math.floor(speed / 4);

        animationId = requestAnimationFrame(update);
    }

    function startGame() {
        if (running) return;

        resetGame();

        running = true;
        message.textContent = "Race in progress! Avoid enemy cars!";

        startBtn.disabled = true;

        update();
    }

    function endGame() {
        running = false;
        gameOver = true;

        cancelAnimationFrame(animationId);

        message.textContent = "💥 GAME OVER! Your score: " + score;

        startBtn.disabled = false;
        startBtn.textContent = "PLAY AGAIN";

        if (score > bestScore) {
            bestScore = score;

            localStorage.setItem("racingBest", bestScore);

            bestDisplay.textContent = bestScore;

            message.textContent += " 🏆 NEW HIGH SCORE!";
        }
    }

    function moveLeft() {
        if (running && player.x > roadLeft + 10) {
            player.x -= 100;
        }
    }

    function moveRight() {
        if (running && player.x < roadRight - 40) {
            player.x += 100;
        }
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft" || event.key === "a") {
            moveLeft();
        }

        if (event.key === "ArrowRight" || event.key === "d") {
            moveRight();
        }
    });

    leftBtn.addEventListener("click", moveLeft);
    rightBtn.addEventListener("click", moveRight);

    startBtn.addEventListener("click", startGame);

    restartBtn.addEventListener("click", function () {
        running = false;
        cancelAnimationFrame(animationId);

        resetGame();

        startBtn.disabled = false;
        startBtn.textContent = "START RACE";

        message.textContent = "Press START RACE to begin!";

        drawRoad();
        drawCar(player.x, player.y, "#ff0000");
    });

    resetGame();

    drawRoad();
    drawCar(player.x, player.y, "#ff0000");
}
