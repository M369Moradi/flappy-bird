var cvs = document.getElementById("game"); 
var ctx = cvs.getContext("2d");

var DEGREE = Math.PI / 180;

var frames = 0;

var sprite = new Image();
sprite.src = "images/Walk.png";

var pipeP = new Image();
pipeP.src = "images/pipe.png";

var bgImage = new Image();
bgImage.src = "images/1.png";

var state = {
    current: 0,
    getReady: 0,
    game: 1,
    over: 2
};

var SCORE = new Audio();
SCORE.src = "";

var SCORE = new Audio();
SCORE.src = "";

var SCORE = new Audio();
SCORE.src = "";

function clickHandler() {
    switch (state.current) {
        case state.getReady:
            state.current = state.game;
            break;
        case state.game:
            Bird.flap();
            break;
        default:
            bird.speed = 0;
            bird.rotation = 0;
            score.value = 0;
            pipes.position = [];
            state.current = state.getReady;
            break;
    }
}

document.addEventListener("click", clickHandler);

document.addEventListener("keydown", function(e) {
    if (e.which == 32) {
        clickHandler();
    }
});

bgImage.onload = function () {
    ctx.drawImage(bgImage, 0, 0, cvs.width, cvs.height);
};

var Bird = {
    sX: 0,
    sY: 14,
    w: 29,
    h: 17,
    x: 100,
    y: 150,
    speed: 0,
    gravity: 0.25,
    jump: -4.6,
    animationIndex: 0,
    rotation: 0,
    radius: 12,
    draw: function() {
        let bird = this.animation ? this.animation[this.animationIndex] : null;
        ctx.drawImage(sprite, this.sX, this.sY, this.w, this.h, this.x, this.y, this.w, this.h);
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.restore();
    },
    update: function() {
        this.animationIndex += frames % 5 == 0 ? 1 : 0;
        this.animationIndex = this.animationIndex % 4;
        if (state.current == state.getReady) {
            this.y = 150;
        } else {
            this.speed += this.gravity;
            this.y += this.speed;
            if (this.speed < this.jump) {
                this.rotation = -25 * DEGREE;
            } else {
                this.rotation = 90 * DEGREE;
            }
        }
        if (this.y + this.h / 2 >= cvs.height - fg.h) {
            this.y = cvs.height - fg.h - this.h / 2;
            this.animationIndex = 1;
            if (state.current == state.game) {
                state.current = state.over;
            }
        }
    },
    flap: function() {
        this.speed = this.jump;
    }
};

var bg = {
    sX: 0,
    sY: 0,
    w: 75,
    h: 226,
    x: 0,
    y: cvs.height - 226,
    draw: function() {
        ctx.drawImage(sprite, this.sX, this.sY, this.w, this.h, this.x, this.y, this.w, this.h);
        ctx.drawImage(sprite, this.sX, this.sY, this.w, this.h, this.x + this.y, this.y, this.w, this.h);
    }
};

var fg = {
    x: 0,
    dx: 2,
    w: 75,
    update: function() {
        if (state.current == state.game) {
            this.x = (this.x - this.dx) % (this.w / 2);
        }
    }
};

var pipes = {
    top: {
        sX: 0,
        sY: 0
    },
    bottom: {
        sX: 0,
        sY: 0
    },
    w: 270,
    h: 830,
    gap: 80,
    dx: 2,
    maxYpos: -300,
    position: [],
    draw: function() {
        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];
            let topYPos = p.y;
            let bottomYpos = p.y + this.h + this.gap;
            ctx.drawImage(pipeP, this.top.sX, this.top.sY, this.w, this.h, p.x, p.y, this.w, this.h);
        }
    },
    update: function() {
        if (state.current != state.game) return;
        if (frames % 100 == 0) {
            this.position.push({
                x: cvs.width,
                y: this.maxYpos * (Math.random() + 1)
            });
        }
        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];
            p.x -= this.dx;
            let bottomPipesPos = p.y + this.h + this.gap;
            if (bird.x + bird.radius > p.x && bird.x + bird.radius < p.x + this.w && bird.y + bird.radius > p.y && bird.y + bird.radius < p.y + this.h) {
                state.current = state.over;
            }
            if (bird.x + bird.radius > p.x && bird.x + bird.radius < p.x + this.w && bird.y + bird.radius > bottomPipesPos && bird.y + bird.radius < bottomPipesPos + this.h) {
                state.current = state.over;
            }
            if (p.x + this.w <= 0) {
                this.position.shift();
                score.value += 1;
                score.best = Math.max(score.value, score.best);
                localStorage.setItem("best", score.best);
            }
        }
    }
};

var score = {
    best: parseInt(localStorage.getItem("best")) || 0,
    value: 0,
    draw: function() {
        ctx.fillStyle = "white";
        ctx.strokeStyle = "black";
        if (state.current == state.game) {
            ctx.lineWidth = 2;
            ctx.font = "30px IMPACT";
            ctx.fillText(this.value, cvs.width / 2, 50);
            ctx.strokeText(this.value, cvs.width / 2, 50);
        } else if (state.current == state.over) {
            ctx.lineWidth = 2;
            ctx.font = "30px IMPACT";
            ctx.fillText(this.value, 50, 100);
            ctx.strokeText(this.value, 50, 100);
            ctx.fillText(this.best, 50, 140);
            ctx.strokeText(this.best, 50, 140);
        }
    }
};

function update() {
    bird.update();
    fg.update();
    pipes.update();
}

function draw() {
    ctx.fillRect(0, 0, cvs.width, cvs.height);
    ctx.fillStyle = "skyblue";
    bg.draw();
    pipes.draw();
    score.draw();
    ctx.drawImage(bgImage, 0, 0);
}

function animate() {
    update();
    draw();
    frames++;
    console.log(frames);
   requestAnimationFrame(animate);
}

animate();
