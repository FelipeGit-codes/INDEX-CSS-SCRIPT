window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const bloodOverlay = document.getElementById('bloodOverlay');
    
    // Elementos do Style Meter
    const styleRank = document.getElementById('styleRank');
    const styleTitle = document.getElementById('styleTitle');
    const styleBar = document.getElementById('styleBar');
    const lastAction = document.getElementById('lastAction');

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let particles = [];
    let coins = [];
    let ricochetLines = [];
    let bloodSplashes = [];

    // Sistema de Pontuação de Estilo
    let stylePoints = 0;
    const maxPoints = 700; // Limite para atingir o Rank P

    const ranks = [
        { name: 'D', title: 'DESTRUCTIVE', min: 0, class: 'rank-D' },
        { name: 'C', title: 'CHAOTIC', min: 100, class: 'rank-C' },
        { name: 'B', title: 'BRUTAL', min: 220, class: 'rank-B' },
        { name: 'A', title: 'ANARCHIC', min: 350, class: 'rank-A' },
        { name: 'S', title: 'SUPREME', min: 480, class: 'rank-S' },
        { name: 'SS', title: 'SSADISTIC', min: 580, class: 'rank-SS' },
        { name: 'SSS', title: 'SSSHITSTORM', min: 650, class: 'rank-SSS' },
        { name: 'U', title: 'ULTRAKILL', min: 700, class: 'rank-U' }
    ];

    function updateStyleMeter(pointsGained, actionText) {
        stylePoints = Math.min(Math.max(stylePoints + pointsGained, 0), maxPoints);
        
        // Encontra o Rank atual baseado nos pontos acumulados
        let currentRank = ranks[0];
        for (let i = ranks.length - 1; i >= 0; i--) {
            if (stylePoints >= ranks[i].min) {
                currentRank = ranks[i];
                break;
            }
        }

        // Atualiza elementos HTML
        styleRank.innerText = currentRank.name;
        styleTitle.innerText = currentRank.title;
        
        // Reseta classes antigas de cor e bota a nova
        styleRank.className = 'style-rank ' + currentRank.class;
        styleTitle.className = 'style-title ' + currentRank.class;

        // Calcula preenchimento da barra de progresso dentro do nível atual
        let percentage = (stylePoints / maxPoints) * 100;
        styleBar.style.width = `${percentage}%`;
        styleBar.style.background = window.getComputedStyle(styleRank).color; // Barra assume a cor do rank

        if(actionText) {
            lastAction.innerText = actionText;
        }
    }

    // Estrutura das faíscas
    class Spark {
        constructor(x, y, isExplosion = false) {
            this.x = x;
            this.y = y;
            this.speedX = isExplosion ? (Math.random() - 0.5) * 16 : (Math.random() - 0.5) * 3;
            this.speedY = isExplosion ? (Math.random() - 0.5) * 16 : -Math.random() * 3 - 1;
            this.size = Math.random() * 4 + 2;
            this.life = 1;
            this.decay = Math.random() * 0.03 + 0.02;
            const colors = ['#ffffff', '#ffcc00', '#ff6600', '#ff3300'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            this.life -= this.decay;
        }
        draw() {
            ctx.fillStyle = this.color;
            ctx.fillRect(this.x, this.y, this.size, this.size * 2);
        }
    }

    // Moedas douradas
    class Coin {
        constructor() {
            this.x = Math.random() * (canvas.width - 100) + 50;
            this.y = -40;
            this.speedY = Math.random() * 4 + 3;
            this.speedX = (Math.random() - 0.5) * 2;
            this.size = 18;
            this.angle = Math.random() * Math.PI;
            this.spinSpeed = Math.random() * 0.1 + 0.15;
        }
        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            this.angle += this.spinSpeed;
        }
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.scale(Math.sin(this.angle), 1);
            ctx.fillStyle = '#ffcc00';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }
    }

    // Gotas de sangue
    class BloodDrop {
        constructor(x, y) {
            this.x = x + (Math.random() - 0.5) * 30;
            this.y = y + (Math.random() - 0.5) * 30;
            this.radius = Math.random() * 12 + 6;
            this.speedY = Math.random() * 4 + 2; 
            this.speedX = (Math.random() - 0.5) * 4;
            this.alpha = 1;
        }
        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            this.alpha -= 0.02;
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.fillStyle = '#b30000';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    // Detecção de cliques para Tiro e Ricochete
    document.addEventListener('mousedown', (e) => {
        bloodOverlay.classList.remove('splatter');
        void bloodOverlay.offsetWidth;
        bloodOverlay.classList.add('splatter');

        let currentX = e.clientX;
        let currentY = e.clientY;

        for(let i=0; i<15; i++) bloodSplashes.push(new BloodDrop(currentX, currentY));
        for (let i = 0; i < 20; i++) particles.push(new Spark(currentX, currentY, true));

        if (coins.length > 0) {
            let hitCount = coins.length;
            let targets = [...coins];
            
            // Atribui pontos massivos multiplicados pelo número de moedas limpas de uma só vez
            let pointsAwarded = hitCount * 20;
            updateStyleMeter(pointsAwarded, `+ RICOSHOT x${hitCount} [++${pointsAwarded} PTS]`);

            targets.forEach(coin => {
                ricochetLines.push({ startX: currentX, startY: currentY, endX: coin.x, endY: coin.y, alpha: 1 });
                for(let i=0; i<12; i++) bloodSplashes.push(new BloodDrop(coin.x, coin.y));
                for (let i = 0; i < 15; i++) particles.push(new Spark(coin.x, coin.y, true));
                
                currentX = coin.x;
                currentY = coin.y;
            });
            coins = [];
        } else {
            // Se atirar no vazio perde um pouco de pontos de estilo por falta de precisão
            updateStyleMeter(-20, "+ DISPARO NO VAZIO [-20 PTS]");
        }
    });

    // Loop gráfico contínuo
    function animate() {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Chuva constante de alvos metálicos
        if (Math.random() < 0.15 && coins.length < 25) {
            coins.push(new Coin());
        }

        // DRENO CONTÍNUO DE ESTILO: Reduz passivamente a barra de estilo ao longo do tempo (Simula o jogo)
        if(stylePoints > 0) {
            updateStyleMeter(-0.6, null);
        }

        // Desenha Linhas de Projétil
        for (let i = ricochetLines.length - 1; i >= 0; i--) {
            let line = ricochetLines[i];
            ctx.save();
            ctx.strokeStyle = `rgba(0, 255, 255, ${line.alpha})`;
            ctx.lineWidth = 4 * line.alpha;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00ffff';
            ctx.beginPath();
            ctx.moveTo(line.startX, line.startY);
            ctx.lineTo(line.endX, line.endY);
            ctx.stroke();
            ctx.restore();
            
            line.alpha -= 0.06;
            if (line.alpha <= 0) ricochetLines.splice(i, 1);
        }

        // Desenha Sangue
        for (let i = bloodSplashes.length - 1; i >= 0; i--) {
            bloodSplashes[i].update();
            if (bloodSplashes[i].alpha <= 0) {
                bloodSplashes.splice(i, 1);
            } else {
                bloodSplashes[i].draw();
            }
        }

        // Desenha Moedas
        for (let i = coins.length - 1; i >= 0; i--) {
            coins[i].update();
            if (coins[i].y > canvas.height + 40) {
                coins.splice(i, 1);
            } else {
                coins[i].draw();
            }
        }

        // Faíscas de Ambiente
        if (particles.length < 50) {
            particles.push(new Spark(Math.random() * canvas.width, canvas.height + 10, false));
        }
        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update();
            if (particles[i].life <= 0) {
                particles.splice(i, 1);
            } else {
                particles[i].draw();
            }
        }

        requestAnimationFrame(animate);
    }

    animate();
});