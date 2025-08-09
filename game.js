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

function clickHandler() {
    switch (state.current) {
        case state.getReady:
            state.current = state.game;
            break;
        case state.game:
            Bird.flap();
            break;
        default:
            Bird.speed = 0;
            Bird.rotation = 0;
            score.value = 0;
            pipes.position = [];
            state.current = state.getReady;
            break;
    }
}

document.addEventListener("click", clickHandler);
document.addEventListener("keydown", function (e) {
    if (e.keyCode === 32) {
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
    framesX: [0,30,60,90],
    draw: function () {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        let framesX = this.framesX[this.animationIndex]
        ctx.drawImage(sprite, framesX, this.sY, this.w, this.h, -this.w / 2, -this.h / 2, this.w, this.h);
        ctx.restore();
    },
    update: function () {
        this.animationIndex += frames % 5 == 0 ? 1 : 0;
        this.animationIndex = this.animationIndex % 4;

        if (state.current == state.getReady) {
            this.y = 150;
        } else {
            this.speed += this.gravity;
            this.y += this.speed;


        }

        if (this.y + this.h / 2 >= cvs.height) {
            this.y = cvs.height - this.h / 2;
            this.animationIndex = 1;
            if (state.current == state.game) {
                state.current = state.over;
            }
        }
    },
    flap: function () {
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
    draw: function () {
        ctx.drawImage(sprite, this.sX, this.sY, this.w, this.h, this.x, this.y, this.w, this.h);
        ctx.drawImage(sprite, this.sX, this.sY, this.w, this.h, this.x + this.w, this.y, this.w, this.h);
    }
};

var fg = {
    dx: 2,
    x: 0,
    w: 75,
    update: function () {
        if (state.current == state.game) {
            this.x = (this.x - this.dx) % (this.w / 2);
        }
    }
};

var pipes = {
    top: { sX: 550, sY: 0 },
    bottom: { sX: 500, sY: 0 },
    w: 60,
    h: 400,
    dx: 2,
    gap: 100,
    maxYpos: -150,
    position: [],
    draw: function () {
        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];
            let bottomYpos = p.y + this.h + this.gap;

            ctx.drawImage(pipeP, 0, 0, 270, 830, p.x, p.y, this.w, this.h);
            ctx.drawImage(pipeP, 0, 0, 270, 830, p.x, bottomYpos, this.w, this.h);
        }
    },
    update: function () {
        if (state.current != state.game) return;

        if (frames % 100 === 0) {
            this.position.push({
                x: cvs.width,
                y: this.maxYpos * (Math.random() + 1)
            });
        }

        for (let i = 0; i < this.position.length; i++) {
            let p = this.position[i];
            p.x -= this.dx;

            let bottomPipesPos = p.y + this.h + this.gap;

            if (
                Bird.x + Bird.radius > p.x &&
                Bird.x - Bird.radius < p.x + this.w &&
                (Bird.y - Bird.radius < p.y + this.h ||
                    Bird.y + Bird.radius > bottomPipesPos)
            ) {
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
    draw: function () {
        ctx.fillStyle = "black";
        ctx.strokeStyle = "white";
        ctx.lineWidth = 2;
        ctx.font = "40px IMPACT";

        if (state.current == state.game) {
            ctx.fillText(this.value, cvs.width / 2, 50);
            ctx.strokeText(this.value, cvs.width / 2, 50);
        } else if (state.current == state.over) {
            ctx.fillText("SCORE: " + this.value, 50, 100);
            ctx.strokeText("SCORE: " + this.value, 50, 100);
            ctx.fillText("BEST: " + this.best, 50, 140);
            ctx.strokeText("BEST: " + this.best, 50, 140);
        }
    }
};

function update() {
    Bird.update();
    fg.update();
    pipes.update();
}

function draw() {
    ctx.fillStyle = "skyblue";
    ctx.fillRect(0, 0, cvs.width, cvs.height);
    ctx.drawImage(bgImage, 0, 0, cvs.width, cvs.height);
    pipes.draw();
    score.draw();
    Bird.draw();
}

function animate() {
    update();
    draw();
    frames++;
    requestAnimationFrame(animate);
}

animate();
