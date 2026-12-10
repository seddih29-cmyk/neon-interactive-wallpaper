const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
let ripples = [];
let mode = 0; // 0: Network, 1: Vortex, 2: Pulse

const colors = ['#00ff41', '#008f11', '#39ff14', '#adff2f'];
const mouse = { x: null, y: null, radius: 160 };

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// تتبع حركة الماوس
window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});

window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

// التفاعل عند الضغط بالماوس (تغيير نمط الحركة وإطلاق موجة)
window.addEventListener('mousedown', (e) => {
    mode = (mode + 1) % 3;
    ripples.push({
        x: e.x,
        y: e.y,
        radius: 0,
        maxRadius: 350,
        alpha: 1
    });

    // دفع الجزيئات القريبة بقوة عند النقر
    particles.forEach(p => {
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 250 && dist > 0) {
            const force = (250 - dist) / 250;
            p.vx += (dx / dist) * force * 12;
            p.vy += (dy / dist) * force * 12;
        }
    });
});

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 1.5;
        this.vy = (Math.random() - 0.5) * 1.5;
        this.size = Math.random() * 2.5 + 1;
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.angle = Math.random() * Math.PI * 2;
    }

    update() {
        // سلوكيات الحركة حسب الوضع الحالي
        if (mode === 0) {
            // الوضع 0: حركة انسيابية حرة
            this.x += this.vx;
            this.y += this.vy;
            this.vx *= 0.99;
            this.vy *= 0.99;
            if (Math.abs(this.vx) < 0.3) this.vx += (Math.random() - 0.5) * 0.2;
            if (Math.abs(this.vy) < 0.3) this.vy += (Math.random() - 0.5) * 0.2;
        } else if (mode === 1) {
            // الوضع 1: حركة دوامية حول المركز أو الماوس
            const targetX = mouse.x || width / 2;
            const targetY = mouse.y || height / 2;
            const dx = this.x - targetX;
            const dy = this.y - targetY;
            const dist = Math.hypot(dx, dy) || 1;
            this.x += (-dy / dist) * 2 + this.vx * 0.5;
            this.y += (dx / dist) * 2 + this.vy * 0.5;
            this.vx *= 0.95;
            this.vy *= 0.95;
        } else if (mode === 2) {
            // الوضع 2: حركة موجية متذبذبة
            this.angle += 0.04;
            this.x += Math.cos(this.angle) * 2 + this.vx;
            this.y += Math.sin(this.angle) * 2 + this.vy;
            this.vx *= 0.95;
            this.vy *= 0.95;
        }

        // التفاعل مع قرب الماوس (جذب خفيف وتوهج)
        if (mouse.x !== null && mouse.y !== null) {
            const dx = mouse.x - this.x;
            const dy = mouse.y - this.y;
            const dist = Math.hypot(dx, dy);
            if (dist < mouse.radius) {
                const force = (mouse.radius - dist) / mouse.radius;
                this.x += (dx / dist) * force * 2.5;
                this.y += (dy / dist) * force * 2.5;
            }
        }

        // إبقاء الجزيئات داخل الشاشة
        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#00ff41';
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}

function init() {
    particles = [];
    const count = Math.min(Math.floor((width * height) / 9000), 160);
    for (let i = 0; i < count; i++) {
        particles.push(new Particle());
    }
}
init();

function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.hypot(dx, dy);

            if (dist < 120) {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(0, 255, 65, ${(1 - dist / 120) * 0.45})`;
                ctx.lineWidth = 1;
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.stroke();
            }
        }
    }
}

function drawRipples() {
    for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += 8;
        r.alpha -= 0.025;

        if (r.alpha <= 0) {
            ripples.splice(i, 1);
            continue;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(57, 255, 20, ${r.alpha})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();
    }
}

function animate() {
    // تأثير ذيل خفيف للحركة
    ctx.fillStyle = 'rgba(2, 5, 2, 0.22)';
    ctx.fillRect(0, 0, width, height);

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    if (mode !== 2) drawConnections();
    drawRipples();

    requestAnimationFrame(animate);
}
animate();
