// --- NAVEGAÇÃO DOS MENUS ---
function openTab(tabId) {
    document.getElementById('main-menu').classList.add('hidden');
    document.querySelectorAll('.content-section').forEach(sec => sec.classList.add('hidden'));
    document.getElementById(`sec-${tabId}`).classList.remove('hidden');
}

function backToMenu() {
    document.querySelectorAll('.content-section').forEach(sec => sec.classList.add('hidden'));
    document.getElementById('main-menu').classList.remove('hidden');
}

const loreData = {
    v1: "PROJETO V1: Chassi experimental supremo de combate móvel. Ele não possui blindagem pesada secundária porque se repara em tempo real absorvendo o sangue que espirra diretamente de suas vítimas.",
    humanidade: "EXTINÇÃO TOTAL: A humanidade evaporou em guerras climáticas e cibernéticas. O inferno, faminto por almas e entretenimento, abriu suas portas para receber os robôs de guerra automatizados.",
    inferno: "HELL IS ALIVE: O inferno altera labirintos, ressuscita mortos e teleporta inimigos apenas para prolongar o espetáculo sangrento fornecido pelas máquinas de aço."
};

const weaponData = {
    piercer: "REVOLVER [PIERCER]: Disparador de alta frequência. Seu tiro interage com moedas metálicas lançadas no ar, criando trajetórias ricocheteantes com mira automática teleporporcional.",
    core: "CORE SHOTGUN: Dispara balotes estilhaçantes de plasma pesado. Causa dano massivo à queima-roupa e espalha projéteis destrutivos em cone.",
    nailgun: "ATTRACTOR NAILGUN: Metralhadora giratória pneumática de pregos superaquecidos. Dispara rajadas massivas em altíssima velocidade para cravar e rasgar blindagens.",
    rpg: "FREEZEFRAME BAZOOKA: Lançador de foguetes pesados anti-matéria. Dispara mísseis maciços que causam detonações térmicas devastadoras de grande área.",
    saw: "SAWBLADE LAUNCHER: Dispara lâminas de serra circulares magnéticas que ganham velocidade cortante linear contínua, triturando alvos orgânicos."
};

const beastData = {
    filth: "FILTH (HUSK): Criatura rastejante sem cérebro, movida apenas pela fome pura de rasgar fios e carne mecânica.",
    v2: "PROJETO V2: Irmão gêmeo do V1, mas construído com blindagem reforçada tradicional em vez de absorção de sangue por contato. Muito ágil e usa as mesmas armas que você.",
    gabriel: "GABRIEL: O Apóstolo Supremo do Ódio. Anjo guerreiro de asas neon puras encarregado de caçar e decapitar máquinas pecadoras nas camadas inferiores.",
    eyes: "FLYING EYES: Manifestações demoníacas oculares flutuantes que vigiam as câmaras do Inferno. Alvos perfeitos para ricochetes baseados em moedas. Vulneráveis a explosões puras de sangue."
};

function showLore(key) { document.getElementById('lore-text').innerText = loreData[key]; }
function showWeaponInfo(key) { document.getElementById('weapon-text').innerText = weaponData[key]; }
function showBeastInfo(key) { document.getElementById('beast-text').innerText = beastData[key]; }


// --- MOTOR REFORMULADO V3 (SAWBLADE, INIMIGOS E DECAIMENTO) ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const flashScreen = document.getElementById('flash-screen');
const decayWarning = document.getElementById('decay-warning');

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

let coins = [];
let bullets = [];
let particles = [];
let enemies = []; // Olhos Voadores
let currentWeapon = 'revolver';
let stylePoints = 0;
let isAutoCoin = false;
let autoCoinInterval = null;

// Controle de tempo do Ranking de Estilo
let lastHitTime = Date.now();
const DECAY_DELAY = 5000; // 5 segundos sem pontuar para cair

const weaponConfig = {
    revolver: { color: '#00ffff', speed: 38, width: 3, length: 45, style: 150 },
    shotgun: { color: '#ff3700', speed: 25, width: 2, length: 15, style: 80 },
    nailgun: { color: '#00ff66', speed: 28, width: 2, length: 20, style: 40 },
    rpg: { color: '#ffb700', speed: 15, width: 8, length: 30, style: 300 },
    saw: { color: '#0088ff', speed: 18, width: 6, length: 25, style: 180 }
};

function selectWeapon(type) {
    currentWeapon = type;
    document.querySelectorAll('.hud-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(`w-${type}`).classList.add('active');
}

window.addEventListener('keydown', (e) => {
    if (e.key === '1') selectWeapon('revolver');
    if (e.key === '2') selectWeapon('shotgun');
    if (e.key === '3') selectWeapon('nailgun');
    if (e.key === '4') selectWeapon('rpg');
    if (e.key === '5') selectWeapon('saw');
    if (e.key.toLowerCase() === 'f') spawnCoin();
});

function toggleAutoCoin() {
    isAutoCoin = !isAutoCoin;
    const btn = document.getElementById('btn-auto-coin');
    if (isAutoCoin) {
        btn.innerText = "> CHUVA AUTO: ATIVADA";
        btn.style.color = "#ffb700";
        btn.style.borderColor = "#ffb700";
        autoCoinInterval = setInterval(spawnCoin, 100);
    } else {
        btn.innerText = "> CHUVA AUTO: DESATIVADA";
        btn.style.color = "#00ff66";
        btn.style.borderColor = "#00ff66";
        clearInterval(autoCoinInterval);
    }
}

function spawnCoin() {
    coins.push({
        x: window.innerWidth * 0.25 + Math.random() * window.innerWidth * 0.4,
        y: window.innerHeight,
        vx: (Math.random() - 0.5) * 8,
        vy: -Math.random() * 6 - 16,
        radius: 10,
        gravity: 0.40,
        angle3d: Math.random() * 5,
        spinSpeed: 0.2 + Math.random() * 0.1
    });
}

// Invocador automático de Olhos Inimigos
function spawnEnemy() {
    if (enemies.length < 10) { // Limita máximo de 5 simultâneos na tela
        enemies.push({
            x: Math.random() * (window.innerWidth * 0.6) + window.innerWidth * 0.2,
            y: Math.random() * (window.innerHeight * 0.4) + 80,
            radius: 18,
            pulse: 0,
            speedY: (Math.random() - 0.5) * 1.5
        });
    }
}
setInterval(spawnEnemy, 1000); // Tenta sumonar um olho a cada 2 segundos

// Clique do mouse para atirar
window.addEventListener('mousedown', (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.closest('#weapon-select-hud') || e.target.closest('.menu-container')) return;

    const startX = window.innerWidth * 0.88;
    const startY = window.innerHeight * 0.88;
    const angle = Math.atan2(e.clientY - startY, e.clientX - startX);

    flashScreen.style.opacity = currentWeapon === 'shotgun' || currentWeapon === 'rpg' ? '0.3' : '0.1';
    setTimeout(() => flashScreen.style.opacity = '0', 45);

    if (currentWeapon === 'shotgun') {
        for (let i = 0; i < 8; i++) {
            let spread = angle + (Math.random() - 0.5) * 0.4;
            fireBullet(startX, startY, spread, weaponConfig.shotgun.speed * (0.8 + Math.random() * 0.4));
        }
    } else if (currentWeapon === 'nailgun') {
        let delay = 0;
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                fireBullet(startX, startY, angle + (Math.random() - 0.5) * 0.05, weaponConfig.nailgun.speed);
            }, delay);
            delay += 60;
        }
    } else {
        fireBullet(startX, startY, angle, weaponConfig[currentWeapon].speed);
    }
});

function fireBullet(x, y, angle, speed) {
    const config = weaponConfig[currentWeapon];
    bullets.push({
        x: x, y: y, prevX: x, prevY: y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        color: config.color, width: config.width, length: config.length,
        type: currentWeapon, bounces: 0
    });
}

// Criação de Partículas (Sangue ou Fagulhas)
function createBurst(x, y, color, count = 12, isBlood = false) {
    for (let i = 0; i < count; i++) {
        let pAngle = Math.random() * Math.PI * 2;
        let pSpeed = isBlood ? (Math.random() * 6 + 4) : (Math.random() * 7 + 2);
        particles.push({
            x: x, y: y,
            vx: Math.cos(pAngle) * pSpeed,
            vy: Math.sin(pAngle) * pSpeed + (isBlood ? -2 : 0), // Sangue jorra levemente para cima antes de cair
            color: color, alpha: 1,
            decay: Math.random() * 0.02 + 0.015,
            size: isBlood ? (Math.random() * 4 + 2) : (Math.random() * 3 + 1),
            isBlood: isBlood
        });
    }
}

// EXECUTA O RICOCHETE QUE CAÇA DIRETAMENTE OS OLHOS INIMIGOS
function triggerChainRicochet(firstCoin) {
    lastHitTime = Date.now(); // Reseta timer de decaimento ao acertar moeda
    let currentX = firstCoin.x;
    let currentY = firstCoin.y;
    
    let remainingCoins = coins.filter(c => c !== firstCoin);
    let chainCount = 1;

    createBurst(currentX, currentY, '#ffffff', 15);
    createBurst(currentX, currentY, '#ffb700', 15);

    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff';
    ctx.shadowBlur = 20;
    ctx.shadowColor = '#00ffff';

    // Ricocheteia por outras moedas que estiverem na tela primeiro
    while (remainingCoins.length > 0) {
        let nextCoinIndex = 0;
        let minDist = Math.hypot(remainingCoins[0].x - currentX, remainingCoins[0].y - currentY);

        for (let i = 1; i < remainingCoins.length; i++) {
            let d = Math.hypot(remainingCoins[i].x - currentX, remainingCoins[i].y - currentY);
            if (d < minDist) { minDist = d; nextCoinIndex = i; }
        }

        let nextCoin = remainingCoins[nextCoinIndex];
        ctx.beginPath();
        ctx.moveTo(currentX, currentY);
        ctx.lineTo(nextCoin.x, nextCoin.y);
        ctx.stroke();

        currentX = nextCoin.x;
        currentY = nextCoin.y;
        chainCount++;

        createBurst(currentX, currentY, '#00ffff', 10);
        addStyle(200 * chainCount);
        remainingCoins.splice(nextCoinIndex, 1);
    }

    // DESTINO FINAL DO RICOCHETE: Caçar e aniquilar os Olhos na tela!
    if (enemies.length > 0) {
        // O raio atinge TODOS os inimigos ativos sequencialmente num golpe crítico de ricochete
        for (let k = enemies.length - 1; k >= 0; k--) {
            let enemy = enemies[k];
            ctx.beginPath();
            ctx.moveTo(currentX, currentY);
            ctx.lineTo(enemy.x, enemy.y);
            ctx.stroke();

            currentX = enemy.x;
            currentY = enemy.y;

            // O olho explode em partículas massivas de SANGUE
            createBurst(enemy.x, enemy.y, '#990000', 25, true);
            createBurst(enemy.x, enemy.y, '#ff0033', 20, true);
            
            addStyle(800 * chainCount); // Bônus gigante por abate de sangue
            enemies.splice(k, 1); // Remove olho destruído
        }
    } else {
        // Se não houver olhos, apenas joga o raio final pro teto
        ctx.beginPath();
        ctx.moveTo(currentX, currentY);
        ctx.lineTo(currentX + (Math.random() - 0.5) * 200, -100);
        ctx.stroke();
    }
    
    ctx.shadowBlur = 0;
    coins = []; // Limpa moedas explodidas
}

function addStyle(amount) {
    stylePoints += amount;
    updateRankDisplay();
}

function updateRankDisplay() {
    const rankText = document.getElementById('rank-text');
    document.getElementById('style-pts').innerText = `${String(Math.floor(stylePoints)).padStart(6, '0')} PTS`;

    if (stylePoints > 60000) { rankText.innerText = 'ULTRAKILL'; rankText.style.color = '#ff003c'; }
    else if (stylePoints > 35000) { rankText.innerText = 'SSShitstorm'; rankText.style.color = '#ff4500'; }
    else if (stylePoints > 20000) { rankText.innerText = 'Supreme'; rankText.style.color = '#ffb700'; }
    else if (stylePoints > 15000) { rankText.innerText = 'Anarchic'; rankText.style.color = '#cc00ff'; }
    else if (stylePoints > 8000) { rankText.innerText = 'Brutal'; rankText.style.color = '#00ffff'; }
    else if (stylePoints > 4000) { rankText.innerText = 'Chaotic'; rankText.style.color = '#00ff95ff'; }
    else if (stylePoints > 0) { rankText.innerText = 'Destructive'; rankText.style.color = '#0026ffff'; }
    else { rankText.innerText = 'D'; rankText.style.color = '#888'; }
}

// ENGINE DE PROCESSAMENTO GRÁFICO E FÍSICO
function update() {
    ctx.fillStyle = 'rgba(2, 2, 2, 0.28)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // CONTROLADOR DE DECAIMENTO DO RANK (5 SEGUNDOS)
    let timeSinceLastHit = Date.now() - lastHitTime;
    if (timeSinceLastHit > DECAY_DELAY && stylePoints > 0) {
        stylePoints -= 250; // Cai dinamicamente 500 pontos por frame
        if (stylePoints < 0) stylePoints = 0;
        decayWarning.style.display = 'block'; // Mostra o aviso na tela
        updateRankDisplay();
    } else {
        decayWarning.style.display = 'none';
    }

    // 1. ATUALIZAR INIMIGOS (Olhos Voadores Demoníacos)
    for (let i = 0; i < enemies.length; i++) {
        let en = enemies[i];
        en.pulse += 0.08;
        en.y += en.speedY;

        // Limita o movimento vertical dos olhos para flutuarem suavemente
        if (en.y < 50 || en.y > window.innerHeight * 0.5) en.speedY *= -1;

        // Desenhar a esclera externa (Branca/Cinza)
        ctx.fillStyle = '#111';
        ctx.strokeStyle = '#660011';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(en.x, en.y, en.radius, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();

        // Desenhar a pupila reativa de energia pulsante (Neon Vermelho/Laranja)
        let dynamicRadius = en.radius * 0.4 + Math.sin(en.pulse) * 2;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#ff003c';
        ctx.fillStyle = '#ff003c';
        ctx.beginPath();
        ctx.arc(en.x, en.y, dynamicRadius, 0, Math.PI * 2);
        ctx.fill();

        // Reflexo de luz na pupila do olho
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(en.x - 3, en.y - 3, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    // 2. ATUALIZAR MOEDAS
    for (let i = coins.length - 1; i >= 0; i--) {
        let c = coins[i];
        c.x += c.vx; c.y += c.vy; c.vy += c.gravity;
        c.angle3d += c.spinSpeed;

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(Math.abs(Math.sin(c.angle3d)), 1);
        ctx.shadowBlur = 20; ctx.shadowColor = '#ffb700';
        ctx.fillStyle = '#ffd700'; ctx.strokeStyle = '#ff7700'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.restore(); ctx.shadowBlur = 0;

        if (c.y > canvas.height + 50) coins.splice(i, 1);
    }

    // 3. ATUALIZAR PROJÉTEIS (INCLUINDO SAWBLADE)
    for (let i = bullets.length - 1; i >= 0; i--) {
        let b = bullets[i];
        b.prevX = b.x; b.prevY = b.y;
        b.x += b.vx; b.y += b.vy;

        if (b.type === 'saw') {
            // Sawblade Launcher Visual: Desenha uma serra rotativa azul neon brilhante
            b.bounces += 0.3; // usado aqui como ângulo de rotação visual
            ctx.save();
            ctx.translate(b.x, b.y);
            ctx.rotate(b.bounces);
            ctx.strokeStyle = b.color;
            ctx.lineWidth = 3;
            ctx.shadowBlur = 12; ctx.shadowColor = b.color;
            
            // Corpo da serra circular
            ctx.beginPath();
            ctx.arc(0, 0, b.width * 2, 0, Math.PI * 2);
            ctx.stroke();
            // Dentes da serra
            for(let d=0; d<6; d++) {
                ctx.rotate(Math.PI / 3);
                ctx.beginPath();
                ctx.moveTo(b.width * 2, 0);
                ctx.lineTo(b.width * 3.5, b.width);
                ctx.stroke();
            }
            ctx.restore();
            ctx.shadowBlur = 0;
        } else if (b.type === 'rpg') {
            ctx.strokeStyle = b.color; ctx.lineWidth = b.width;
            ctx.beginPath(); ctx.moveTo(b.x, b.y);
            ctx.lineTo(b.x - b.vx * 1.2, b.y - b.vy * 1.2);
            ctx.stroke();
            createBurst(b.x - b.vx, b.y - b.vy, '#ff4500', 1);
        } else {
            ctx.strokeStyle = b.color; ctx.lineWidth = b.width;
            ctx.shadowBlur = b.type === 'nailgun' ? 5 : 10; ctx.shadowColor = b.color;
            ctx.beginPath();
            let dx = b.x - b.prevX; let dy = b.y - b.prevY;
            ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - dx * 1.6, b.y - dy * 1.6);
            ctx.stroke();
            ctx.shadowBlur = 0;
        }

        // COLISÃO COM MOEDAS -> DESPERTA O RICOCHETE QUE PERSEGUE OS OLHOS
        for (let j = coins.length - 1; j >= 0; j--) {
            let c = coins[j];
            let dist = Math.hypot(b.x - c.x, b.y - c.y);

            if (dist < c.radius + b.width + 15) {
                if (b.type === 'rpg') {
                    createBurst(c.x, c.y, '#ff003c', 40);
                    createBurst(c.x, c.y, '#ffb700', 30);
                    addStyle(500);
                    coins.splice(j, 1);
                    lastHitTime = Date.now();
                } else {
                    let initialCoin = coins[j];
                    triggerChainRicochet(initialCoin); // Inicia rastreamento letal automático
                }
                bullets.splice(i, 1);
                break;
            }
        }

        // Remover projéteis fora do mapa
        if (b.x < -100 || b.x > canvas.width + 100 || b.y < -100 || b.y > canvas.height + 100) {
            if (bullets[i] && b.type === 'rpg') createBurst(b.x, b.y, '#ff6600', 30);
            bullets.splice(i, 1);
        }
    }

    // 4. SISTEMA DE EXPLOSÕES E PARTÍCULAS DE SANGUE FISICALIZADAS
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.x += p.vx; p.y += p.vy;
        
        if (p.isBlood) {
            p.vy += 0.22; // Gravidade atuando diretamente nos pedaços e gotas de sangue
        }
        
        p.alpha -= p.decay;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(p.x, p.y, p.size, p.size); // Formato pixelado retrô
        ctx.globalAlpha = 1.0;

        if (p.alpha <= 0) particles.splice(i, 1);
    }

    requestAnimationFrame(update);
}

// Inicializa o Renderizador
update();