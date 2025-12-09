// Récupération des éléments du DOM
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d'); // Contexte de dessin 2D
const player1ScoreDisplay = document.getElementById('player1Score');
const player2ScoreDisplay = document.getElementById('player2Score');
const startButton = document.getElementById('startButton');

// Variables du jeu
const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 100;
const BALL_SIZE = 10;
const INITIAL_BALL_SPEED = 5; // Vitesse initiale de la balle
const MAX_BALL_SPEED = 10; // Vitesse maximale de la balle
const GAME_SPEED = 1000 / 60; // Environ 60 images par seconde

let player1Score = 0;
let player2Score = 0;
let gameRunning = false; // État du jeu

// Raquettes
let player1 = {
    x: 0,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    color: '#00F',
    dy: 0 // Vitesse de déplacement (pour les touches)
};

let player2 = {
    x: canvas.width - PADDLE_WIDTH,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    color: '#F00',
    dy: 0 // Vitesse de déplacement (pour les touches)
};

// Balle
let ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    size: BALL_SIZE,
    color: '#FFF',
    dx: INITIAL_BALL_SPEED, // Vitesse horizontale
    dy: INITIAL_BALL_SPEED // Vitesse verticale
};

// --- Fonctions de dessin ---

function drawRect(x, y, width, height, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

function drawCircle(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2, false);
    ctx.fill();
}

function drawGame() {
    // Nettoyer le canvas
    drawRect(0, 0, canvas.width, canvas.height, '#000'); // Fond noir

    // Dessiner les raquettes
    drawRect(player1.x, player1.y, player1.width, player1.height, player1.color);
    drawRect(player2.x, player2.y, player2.width, player2.height, player2.color);

    // Dessiner la balle
    drawCircle(ball.x, ball.y, ball.size / 2, ball.color);

    // Dessiner la ligne médiane
    for (let i = 0; i < canvas.height; i += 20) {
        drawRect(canvas.width / 2 - 1, i, 2, 10, '#AAA');
    }
}

// --- Fonctions de mise à jour de la logique du jeu ---

function updatePaddlePosition(paddle) {
    paddle.y += paddle.dy; // Applique la vitesse de déplacement
    // Empêcher la raquette de sortir de l'écran
    if (paddle.y < 0) {
        paddle.y = 0;
    }
    if (paddle.y + paddle.height > canvas.height) {
        paddle.y = canvas.height - paddle.height;
    }
}

function updateBallPosition() {
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Collision avec les bords supérieurs et inférieurs
    if (ball.y + ball.size / 2 > canvas.height || ball.y - ball.size / 2 < 0) {
        ball.dy *= -1; // Inverse la direction verticale
    }

    // Collision avec la raquette du joueur 1
    if (ball.x - ball.size / 2 < player1.x + player1.width &&
        ball.y + ball.size / 2 > player1.y &&
        ball.y - ball.size / 2 < player1.y + player1.height) {
        
        // S'assurer que la balle ne reste pas bloquée
        if (ball.dx < 0) { // Si la balle va vers la raquette 1
            ball.dx *= -1; // Inverse la direction horizontale
            // Augmenter la vitesse de la balle
            ball.dx = Math.min(ball.dx * 1.1, MAX_BALL_SPEED); 
            ball.dy = Math.min(ball.dy * 1.1, MAX_BALL_SPEED);
            // Ajuster l'angle en fonction de l'endroit où elle touche la raquette
            let collidePoint = ball.y - (player1.y + PADDLE_HEIGHT / 2);
            collidePoint = collidePoint / (PADDLE_HEIGHT / 2);
            ball.dy = collidePoint * INITIAL_BALL_SPEED; // Ajuste l'angle
        }
    }

    // Collision avec la raquette du joueur 2
    if (ball.x + ball.size / 2 > player2.x &&
        ball.y + ball.size / 2 > player2.y &&
        ball.y - ball.size / 2 < player2.y + player2.height) {

        // S'assurer que la balle ne reste pas bloquée
        if (ball.dx > 0) { // Si la balle va vers la raquette 2
            ball.dx *= -1; // Inverse la direction horizontale
            // Augmenter la vitesse de la balle
            ball.dx = Math.max(ball.dx * 1.1, -MAX_BALL_SPEED); // dx peut être négatif
            ball.dy = Math.max(ball.dy * 1.1, -MAX_BALL_SPEED);
            // Ajuster l'angle en fonction de l'endroit où elle touche la raquette
            let collidePoint = ball.y - (player2.y + PADDLE_HEIGHT / 2);
            collidePoint = collidePoint / (PADDLE_HEIGHT / 2);
            ball.dy = collidePoint * INITIAL_BALL_SPEED; // Ajuste l'angle
        }
    }

    // Si la balle sort de l'écran (point marqué)
    if (ball.x < 0) {
        player2Score++;
        player2ScoreDisplay.textContent = player2Score;
        resetBall();
    } else if (ball.x > canvas.width) {
        player1Score++;
        player1ScoreDisplay.textContent = player1Score;
        resetBall();
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * INITIAL_BALL_SPEED; // Direction aléatoire horizontale
    ball.dy = (Math.random() > 0.5 ? 1 : -1) * INITIAL_BALL_SPEED; // Direction aléatoire verticale
}

// Boucle de jeu principale
function gameLoop() {
    if (gameRunning) {
        updatePaddlePosition(player1);
        updatePaddlePosition(player2);
        updateBallPosition();
        drawGame();
        requestAnimationFrame(gameLoop); // Optimisation pour les animations
    }
}

// --- Gestion des entrées utilisateur (clavier) ---

// Vérifie quelles touches sont pressées
const pressedKeys = {};

document.addEventListener('keydown', (e) => {
    pressedKeys[e.key] = true;
    handlePaddleMovement();
});

document.addEventListener('keyup', (e) => {
    delete pressedKeys[e.key];
    handlePaddleMovement();
});

function handlePaddleMovement() {
    player1.dy = 0;
    player2.dy = 0;
    const PADDLE_SPEED = 7; // Vitesse de déplacement des raquettes

    // Joueur 1 (Z et S)
    if (pressedKeys['z'] || pressedKeys['Z']) {
        player1.dy = -PADDLE_SPEED;
    } else if (pressedKeys['s'] || pressedKeys['S']) {
        player1.dy = PADDLE_SPEED;
    }

    // Joueur 2 (Flèche Haut et Flèche Bas)
    if (pressedKeys['ArrowUp']) {
        player2.dy = -PADDLE_SPEED;
    } else if (pressedKeys['ArrowDown']) {
        player2.dy = PADDLE_SPEED;
    }
}


// --- Démarrage du jeu ---

startButton.addEventListener('click', () => {
    if (!gameRunning) {
        gameRunning = true;
        startButton.textContent = "Reprendre le jeu";
        startButton.style.backgroundColor = "#FFC107"; // Couleur jaune pour "pause"
        startButton.style.color = "#333";
        // Réinitialiser les scores et la balle si c'est un nouveau jeu
        if (player1Score === 0 && player2Score === 0) {
            resetBall(); 
        }
        gameLoop();
    } else {
        // Pause/Reprise
        gameRunning = false;
        startButton.textContent = "Commencer le jeu";
        startButton.style.backgroundColor = "#4CAF50";
        startButton.style.color = "white";
    }
});

// Initialiser le dessin une première fois
drawGame();

// Afficher un message de démarrage
ctx.fillStyle = "#FFF";
ctx.font = "30px Arial";
ctx.textAlign = "center";
ctx.fillText("Cliquez sur 'Commencer le jeu'", canvas.width / 2, canvas.height / 2);