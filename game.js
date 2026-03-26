const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
canvas.width = 1000;
canvas.height = 500;

const tileSize = 40;
const gravity = 1.0;
const friction = 0.85;
let scrollOffset = 0;
let scrollYOffset = 0;
let gameActive = false;
let gameStarted = false;
let currentLevel = 0;

let unlockedLevel = parseInt(localStorage.getItem("unlockedLevel")) || 0;
let correctInARow = 0;
let currentBullets = 20;

const menuBg = new Image();
menuBg.src = "background.png";
const levelBg = new Image();
levelBg.src = "level_background.png";
const groundImg = new Image();
groundImg.src = "ground.png";
const ground1Img = new Image();
ground1Img.src = "ground1.png";
const urnaImg = new Image();
urnaImg.src = "urna.png";
const skamiImg = new Image();
skamiImg.src = "skami.png";
const img1 = new Image();
img1.src = "player1.png";
const img2 = new Image();
img2.src = "player2.png";
const enemyImg = new Image();
enemyImg.src = "motor.png";
const walk1 = new Image();
walk1.src = "walker1.png";
const walk2 = new Image();
walk2.src = "walker2.png";
const kaci1 = new Image();
kaci1.src = "კაცი1.png";
const kaci2 = new Image();
kaci2.src = "კაცი2.png";
const qali1 = new Image();
qali1.src = "ქალი1.png";
const qali2 = new Image();
qali2.src = "ქალი2.png";
const qalbatoni1 = new Image();
qalbatoni1.src = "ქალბატონი1.png";
const qalbatoni2 = new Image();
qalbatoni2.src = "ქალბატონი2.png";

// რესურსები
const giorgiImg = new Image();
giorgiImg.src = "giorgi.png";
const posterImg = new Image();
posterImg.src = "poster.png";
const giviImg = new Image(); // ახალი Y ბლოკისთვის
giviImg.src = "givi.png";

// ახალი ბოსის რესურსი
const propelerImg = new Image();
propelerImg.src = "propelebi.png";

const verticalEnemyImg = new Image();
verticalEnemyImg.src = "vertical_enemy.png";
verticalEnemyImg.onerror = function () {
  this.src = "motor.png";
};

let frameCount = 0;
let facingLeft = false;

let player = {
  x: 100,
  y: 100,
  width: 50,
  height: 70,
  x_vel: 0,
  y_vel: 0,
  jumping: false,
  speed: 1.2,
  jump_force: 18.8,
  onSafeBlock: false,
  lives: 3,
  invincible: false,
  visible: true,
};

let bullets = [];
let enemyBullets = [];

let textBlocks = [];
const textMessages = [
  "hi im your future lecturer, you are in secret mission, so be carefull",
  "good job, great progress!!! i have big hopes on you",
  "verry good, be carefull at final exams, after that we will sent to the secret mission",
  "in next round i will sent you to the first mission, in city Gori one wind power plant become uncontrolled, and as a secret programis agent you have to shut it down"
];

function shoot() {
  if (currentBullets <= 0) return;
  bullets.push({
    x: facingLeft ? player.x : player.x + player.width,
    startX: facingLeft ? player.x : player.x + player.width,
    y: player.y + player.height / 2,
    width: 15,
    height: 5,
    speed: facingLeft ? -10 : 10,
    isEnemy: false,
  });
  currentBullets--;
}

function enemyShoot(enemy) {
  enemyBullets.push({
    x: enemy.x + enemy.width / 2 - 5,
    y: enemy.y + enemy.height / 2,
    width: 10,
    height: 10,
    speedX: (Math.random() - 0.5) * 6,
    speedY: 5,
    isEnemy: true,
  });
}

const levels = [
  [
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "--XXXXXXXXX-----------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "-----------------------------------------------------------------------------------------------------------------------------X",
    "-----------H------------TTTT------B---K-----------TTTT---------K---------TTTT-------KK------TTTT-----------------------------X",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAX",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAX",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAX",
  ],
  [
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------TTTT---------H---B----TTTT------------------TTTT------K--------TTTT-----------------------------------------------X",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAX",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAAX",

  ],
  [ "-------------------------------------------------------------------------------------------------------------------------MMMMMMMMMMMMMMMMMMMMMMMMMMMMPPMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMX",
    "-------------------------------------------------------------------------------------------------------------------------MMMMMMMMMMMMMMMMMMMMMMMMMMMMPPMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMX",
    "--------------------------------------------------------------------------------------------------------------------------PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPMMMPPPPPPPPPX",
    "-------------------------------------------------------------------------------------------------------------------------MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMPPMMMMMMMMMMMX",
    "-------------------------------------------------------------------------------------------------------------------------MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMPPMMMMMMMMMX",
    "-------------------------------------------------------------------------------------------------------------------------MMMMMMMMMMMMMMMMMMMMMDMMMMMMMMMMMMMMMMMMMMMMMMMDMMMMMMMMMMMMMMMMMMMPPMMMMMMMX",
    "-------------------------------------------------------------------------------------------------------------------------MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMPPMMMMMMMMX",
    "-------------------------------------------------------------------------------------------------------------------------PPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPMMMPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPX",
    "-------------------------------------------------------------------------------------------------------------------------MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMPPMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMX",
    "-------------------------------------------------------------------------------------------------------------------------MMMMMMMMMMMMFMMMMMMMMMMMMMMMMMMMMMPPMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMX",
    "-------------------------------------------------------------------------------------------------------------------------MMMMMMDMMMMMMMMMMMMMMMMMMMMMMMMMPPMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDMMMMMX",
    "----------TTTT---------H---B----TTTT------------------TTTT------K--------TTTT--------------------------------------------MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMPPMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMX",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
     "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAX",
  ],
  [
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------TTTT---------B--------TTTT---------H--------TTTT------K--------TTTT-----------------------------------------Q-----X",
    "GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
  ],
  [
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------TTTT---------B--------TTTT------------------TTTT------K---H----TTTT----------------------------------------------X",
    "GGGGGGGGGGGGGGGGGGGGGDGGGGGGGGGGGGGGGGGGGGGGMGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGMGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAX",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAX",
  ],
  [
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------TTTT---------B--------TTTT------------------TTTT------K--------TTTT-------H-------------------------------------X",
    "GGGGGGGGGGGGGGGGGGGGGDGGGGGGGGGGGGGGGGGGGGGGMGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGMGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAX",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAFAAAAAAAX",
  ],
  [
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------------------------------------------------------------------------------------------------------------------------X",
    "----------TTTT---------B--------TTTT-------H----------TTTT------K--------TTTT----------------------------------------------X",
    "GGGGGGGGGGGGGGGGGGGGGDGGGGGGGGGGGGGGGGGGGGGGMGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGMGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG",
  ],
];

const levelQuizzes = [
  [
    {
      q: "What should you do before getting on the bus?",
      options: [
        "Check your pockets",
        "Check if it's really 309 or 345",
        "Drink water",
        "Pray",
      ],
      correct: 1,
    },
    {
      q: "What do we do if there's crowding?",
      options: [
        "try to fit in",
        "Wait for others",
        "Throw everyone out",
        "Call a taxi",
      ],
      correct: 0,
    },
    {
      q: "Where are you going?",
      options: [
        "To Javakhishvili",
        "To Khashuri",
        "To Ilia University",
        "I'll follow fate",
      ],
      correct: 2,
    },
  ],
  [
    {
      q: "Why Ilia University?",
      options: [
        "I couldn't get in elsewhere",
        "It's the best university",
        "It's cheap",
        "I like Chavchavadze",
      ],
      correct: 1,
    },
    {
      q: "What is your goal?",
      options: [
        "Career advancement",
        "Become a businessman",
        "Be an educated patriot",
        "Marry a rich person",
      ],
      correct: 2,
    },
    {
      q: "what does penguin means in iliauni",
      options: [
        "the animal",
        "the person who walking like him",
        "the amateur",
        "silly",
      ],
      correct: 2,
    },
  ],
  [
    {
      q: "why is the WHY more important than the question WHAT",
      options: ["because WHY is shorter", "because what looks silly", "because why exposes logic and trying to guess", "3rd question is not correct"],
      correct: 2,
    },
    {
      q: "how does newton make us suffer",
      options: ["he discovered some sharp tools", "he was first one to give students homework", "with apple", "with apple "],
      correct: 2,
    },
    {
      q: "why people have hard time to admit mistakes",
      options: ["because they are selfish", "everyone thinks that theirself is smartest", "there is no correct ones"],
      correct: 1,
    },
  ],
  [
    {
      q: "what is the burj khalifa",
      options: ["the biggest building in the world", "the deepest laboratory in london", "the funniest watterslide for kids", "none of those"],
      correct: 0,
    },
    {
      q: "who is eminem",
      options: ["the  classic rapper", "the coolest guy in the USA", "shermadin", "the candy"],
      correct: 1,
    },
    {
      q: "why iliauni is interesting",
      options: ["its so fancy", "it has lot of rooms for hangout", "have kind lecturers", "it is located in vake"],
      correct: 2,
    },
  ],
  [
    {
      q: "napoleon is",
      options: ["the cake", "the cake and th emperor", "the short guy", "the emperor"],
      correct: 1,
    },
    {
      q: "which one is not georgian",
      options: ["aleko iashvili", "givi tutaberidze", "lasha papasqiri", "kala mamedovi"],
      correct: 3,
    },
    {
      q: "how many times the chad akhalaia going abroud",
      options: ["1", "5", "no one can count that", "12%"],
      correct: 2,
    },
  ],
  [
    {
      q: "napoleon is",
      options: ["the cake", "the cake and th emperor", "the short guy", "the emperor"],
      correct: 1,
    },
    {
      q: "which one is not georgian",
      options: ["aleko iashvili", "givi tutaberidze", "lasha papasqiri", "kala mamedovi"],
      correct: 3,
    },
    {
      q: "how many times the chad akhalaia going abroud",
      options: ["1", "5", "no one can count that", "12%"],
      correct: 2,
    },
  ],
];

let platforms = [],
  walkingEnemies = [],
  crow = [];
let blueGuards = [],
  greenGuards = [],
  yellowGuards = [];
let verticalShooters = [];
let boss = null;
let levelWidth = 0;

class VerticalShooter {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 60;
    this.height = 60;
    this.speed = 1.5;
    this.direction = Math.random() > 0.5 ? 1 : -1;
    this.health = 2;
    this.shootTimer = 0;
    this.shootInterval = 60 + Math.random() * 120;
    this.moveRange = 200;
    this.startY = y;
  }

  update() {
    this.y += this.speed * this.direction;

    if (this.y > this.startY + this.moveRange) {
      this.direction = -1;
      this.y = this.startY + this.moveRange;
    } else if (this.y < this.startY - this.moveRange) {
      this.direction = 1;
      this.y = this.startY - this.moveRange;
    }

    this.shootTimer++;
    if (this.shootTimer >= this.shootInterval) {
      this.shootTimer = 0;
      this.shootInterval = 60 + Math.random() * 120;
      return true;
    }
    return false;
  }

  shoot() {
    enemyShoot(this);
  }

  takeDamage() {
    this.health--;
    return this.health <= 0;
  }

  draw(ctx) {
    if (verticalEnemyImg.complete) {
      ctx.drawImage(verticalEnemyImg, this.x, this.y, this.width, this.height);
    } else {
      ctx.fillStyle = "#8B0000";
      ctx.fillRect(this.x, this.y, this.width, this.height);

      ctx.fillStyle = "#FFD700";
      ctx.fillRect(this.x + this.width / 2 - 5, this.y, 10, this.height);
      ctx.fillRect(this.x, this.y + this.height / 2 - 5, this.width, 10);

      ctx.fillStyle = "#FF0000";
      ctx.fillRect(this.x, this.y - 10, this.width, 5);
      ctx.fillStyle = "#00FF00";
      ctx.fillRect(this.x, this.y - 10, (this.width * this.health) / 2, 5);
    }
  }
}

class Boss {
  constructor(x, y, isFinal = false) {
    this.x = x;
    this.y = y;
    this.width = isFinal ? 250 : 200;
    this.height = isFinal ? 250 : 200;
    this.health = isFinal ? 20 : 15;
    this.shootTimer = 0;
    this.shootInterval = isFinal ? 100 : 80;
    this.bulletSpeed = 4;
    this.active = true;
    this.isFinal = isFinal;
  }

  update() {
    if (!this.active) return false;

    // მეშვიდე ლეველის ბოსის სპეციალური ეფექტი: პერსონაჟის უკან გაწევა
    if (this.isFinal) {
      const dist = Math.abs(this.x - player.x);
      if (dist < 600) {
        // რაც უფრო ვუახლოვდებით, მით უფრო ძლიერდება უკან მიწოლა
        const pushForce = (600 - dist) / 120;
        player.x -= pushForce;
      }
    }

    this.shootTimer++;
    if (this.shootTimer >= this.shootInterval) {
      this.shootTimer = 0;
      return true;
    }
    return false;
  }

  shoot() {
    const dx = player.x + player.width / 2 - (this.x + this.width / 2);
    const dy = player.y + player.height / 2 - (this.y + this.height / 2);
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0) {
      const speed = this.bulletSpeed;
      enemyBullets.push({
        x: this.x + this.width / 2 - 5,
        y: this.y + this.height / 2 - 5,
        width: 15,
        height: 15,
        speedX: (dx / distance) * speed,
        speedY: (dy / distance) * speed,
        isEnemy: true,
      });

      const angle1 = Math.atan2(dy, dx) - 0.2;
      enemyBullets.push({
        x: this.x + this.width / 2 - 5,
        y: this.y + this.height / 2 - 5,
        width: 15,
        height: 15,
        speedX: Math.cos(angle1) * speed,
        speedY: Math.sin(angle1) * speed,
        isEnemy: true,
      });

      const angle2 = Math.atan2(dy, dx) + 0.2;
      enemyBullets.push({
        x: this.x + this.width / 2 - 5,
        y: this.y + this.height / 2 - 5,
        width: 15,
        height: 15,
        speedX: Math.cos(angle2) * speed,
        speedY: Math.sin(angle2) * speed,
        isEnemy: true,
      });
    }
  }

  takeDamage() {
    this.health--;
    if (this.health <= 0) {
      this.active = false;
      return true;
    }
    return false;
  }

  draw(ctx) {
    if (!this.active) return;

    if (this.isFinal && propelerImg.complete) {
        ctx.drawImage(propelerImg, this.x, this.y, this.width, this.height);
    } else {
        ctx.fillStyle = "#8B0000";
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.fillStyle = "#FF0000";
        ctx.fillRect(this.x + 50, this.y + 50, 100, 100);

        ctx.fillStyle = "#FFFF00";
        ctx.beginPath();
        ctx.arc(this.x + 100, this.y + 100, 30, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(this.x + 90, this.y + 95, 5, 5);
        ctx.fillRect(this.x + 105, this.y + 95, 5, 5);
    }

    ctx.fillStyle = "#FF0000";
    ctx.fillRect(this.x, this.y - 20, this.width, 15);
    ctx.fillStyle = "#00FF00";
    const maxHp = this.isFinal ? 20 : 15;
    ctx.fillRect(this.x, this.y - 20, (this.width * this.health) / maxHp, 15);

    ctx.fillStyle = "white";
    ctx.font = "bold 16px Arial";
    ctx.fillText(this.isFinal ? "FINAL BOSS" : "BOSS", this.x + 80, this.y - 25);
  }
}

function showModal(title, text) {
  const modal = document.createElement("div");
  modal.style =
    "position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.95);padding:30px;border-radius:15px;border:3px solid white;color:white;z-index:3000;width:400px;text-align:center;box-shadow: 0 0 20px rgba(0,0,0,0.5);";
  modal.innerHTML = `<h2 style='margin-bottom:15px; color:#f1c40f;'>${title}</h2><p style='line-height:1.6; font-size:16px;'>${text}</p>`;
  const closeBtn = document.createElement("button");
  closeBtn.innerText = "OK";
  closeBtn.style =
    "margin-top:20px;padding:10px 25px;cursor:pointer;background:#e74c3c;color:white;border:none;border-radius:5px;font-weight:bold;";
  closeBtn.onclick = () => document.body.removeChild(modal);
  modal.appendChild(closeBtn);
  document.body.appendChild(modal);
}

function showLevelMenu() {
  const existingMenu = document.getElementById("level-menu");
  if (existingMenu) return;
  const menu = document.createElement("div");
  menu.id = "level-menu";
  menu.style =
    "position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(44,62,80,0.95);padding:30px;border-radius:15px;border:4px solid #ecf0f1;display:flex;flex-direction:column;align-items:center;z-index:2000;color:white; min-width:350px;";
  menu.innerHTML = "<h2 style='margin-bottom:20px;'>Select Level</h2>";
  const grid = document.createElement("div");
  grid.style =
    "display:grid;grid-template-columns:repeat(3,1fr);gap:15px;margin-bottom:25px;";
  levels.forEach((_, idx) => {
    const btn = document.createElement("button");
    btn.innerText = "Level " + (idx + 1);
    if (idx > unlockedLevel) {
      btn.style =
        "padding:15px 20px;cursor:not-allowed;font-weight:bold;background:#7f8c8d;color:white;border:none;border-radius:8px;opacity:0.6;";
      btn.disabled = true;
    } else {
      btn.style =
        "padding:15px 20px;cursor:pointer;font-weight:bold;background:#3498db;color:white;border:none;border-radius:8px;";
      btn.onclick = () => {
        currentLevel = idx;
        player.lives = 3;
        initLevel(idx);
        document.body.removeChild(menu);
        gameStarted = true;
        gameActive = true;
        document.getElementById("start-overlay").style.display = "none";
      };
    }
    grid.appendChild(btn);
  });
  menu.appendChild(grid);
  const footerBtns = document.createElement("div");
  footerBtns.style =
    "display:flex; flex-direction:column; gap:10px; width:100%; border-top: 1px solid rgba(255,255,255,0.2); padding-top:15px;";
  const instructionBtn = document.createElement("button");
  instructionBtn.innerText = "Instructions";
  instructionBtn.style =
    "padding:10px; cursor:pointer; background:#2ecc71; color:white; border:none; border-radius:5px; font-weight:bold;";
  instructionBtn.onclick = () =>
    showModal(
      "Instructions",
      "Movement: Arrow keys (left, right, up)<br>Shoot: F key (you have 20 bullets per level)<br>Goal: Reach the end block and answer the quiz.<br>Red small blocks (H) give you 1 extra life.<br>Blue blocks (B) give you 10 extra bullets.<br><br>New enemy (level 4): Vertical shooter, needs 2 bullets to defeat.<br>Boss (level 4): Large, doesn't move, shoots 3 bullets at the player, needs 15 bullets to defeat.",
    );
  const aboutBtn = document.createElement("button");
  aboutBtn.innerText = "About Us";
  aboutBtn.style =
    "padding:10px; cursor:pointer; background:#9b59b6; color:white; border:none; border-radius:5px; font-weight:bold;";
  aboutBtn.onclick = () =>
    showModal(
      "About Us",
      "This game is designed specifically for Iliauni students, combining an engaging platformer experience with educational quizzes to make learning interactive and fun.Iliauni Universe was created by Anano, Keti, and Giorgi. Giorgi was responsible for all aspects of JavaScript development, while Keti and Anano focused on designing the characters and creating diverse tasks, shaping the creative and educational side of the game.",
    );
  footerBtns.appendChild(instructionBtn);
  footerBtns.appendChild(aboutBtn);
  menu.appendChild(footerBtns);
  document.body.appendChild(menu);
}

function handleDeath() {
  if (player.invincible) return;
  player.lives--;
  if (player.lives > 0) {
    player.invincible = true;
    let blinkCount = 0;
    let blinkInterval = setInterval(() => {
      player.visible = !player.visible;
      blinkCount++;
      if (blinkCount >= 20) {
        clearInterval(blinkInterval);
        player.invincible = false;
        player.visible = true;
      }
    }, 100);
  } else {
    showGameOver();
  }
}

function showGameOver() {
  gameActive = false;
  const goMenu = document.createElement("div");
  goMenu.id = "game-over-menu";
  goMenu.style =
    "position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(192,57,43,0.95);padding:40px;border-radius:15px;border:4px solid white;display:flex;flex-direction:column;align-items:center;z-index:3000;color:white;";
  goMenu.innerHTML = "<h2 style='margin-bottom:20px;'>Game Over!</h2>";
  const btn = document.createElement("button");
  btn.innerText = "Restart";
  btn.style =
    "padding:15px 30px;cursor:pointer;font-weight:bold;background:white;color:#c0392b;border:none;border-radius:8px;font-size:18px;";
  btn.onclick = () => {
    document.body.removeChild(goMenu);
    player.lives = 3;
    initLevel(currentLevel);
    gameActive = true;
  };
  goMenu.appendChild(btn);
  document.body.appendChild(goMenu);
}

function startGame() {
  showLevelMenu();
}

function createTextBlocks() {
  textBlocks = [];

  for (let i = 0; i < 3; i++) {
    let xPos =
      Math.floor(Math.random() * (levelWidth - tileSize * 3)) + tileSize;

    let groundBlocks = platforms.filter((p) => p.type === "G");
    if (groundBlocks.length > 0) {
      let randomGround =
        groundBlocks[Math.floor(Math.random() * groundBlocks.length)];
      let yPos = randomGround.y - tileSize;

      let overlapping = false;
      for (let block of platforms) {
        if (
          Math.abs(block.x - xPos) < tileSize * 2 &&
          Math.abs(block.y - yPos) < tileSize * 2
        ) {
          overlapping = true;
          break;
        }
      }

      if (!overlapping) {
        let randomText =
          textMessages[Math.floor(Math.random() * textMessages.length)];

        textBlocks.push({
          x: xPos,
          y: yPos,
          width: tileSize,
          height: tileSize,
          text: randomText,
          collected: false,
          showTime: 0,
        });
      }
    }
  }
}

function initLevel(index) {
  platforms = [];
  walkingEnemies = [];
  crow = [];
  blueGuards = [];
  greenGuards = [];
  yellowGuards = [];
  bullets = [];
  enemyBullets = [];
  verticalShooters = [];
  boss = null;
  textBlocks = [];

  currentBullets = 20;
  const design = levels[index];
  levelWidth = design[0].length * tileSize;
  design.forEach((row, rIdx) => {
    [...row].forEach((char, cIdx) => {
      if (char !== "-") {
        let w = tileSize;
        let h = char === "Y" ? 70 : tileSize;
        let y = char === "K" ? rIdx * tileSize - 20 : rIdx * tileSize;
        
        if (char === "F" || char === "Y") {
            y -= 120; 
        }

        platforms.push({
          x: cIdx * tileSize,
          y: y,
          width: w,
          height: h,
          type: char,
        });
      }
    });
  });

  for (let i = 0; i < 6; i++) {
    let dir = i % 2 === 0 ? 1 : -1;
    let groundBlocks = platforms.filter((p) => p.type === "G");
    if (groundBlocks.length > 0) {
      let randomGround =
        groundBlocks[Math.floor(Math.random() * groundBlocks.length)];
      blueGuards.push({
        x: randomGround.x + 10,
        y: randomGround.y - 70,
        width: 50,
        height: 70,
        speed: 2.0,
        dir: dir,
      });
    }
  }

  for (let i = 0; i < 6; i++) {
    let dir = i % 2 === 0 ? 1 : -1;
    let groundBlocks = platforms.filter((p) => p.type === "G");
    if (groundBlocks.length > 0) {
      let randomGround =
        groundBlocks[Math.floor(Math.random() * groundBlocks.length)];
      greenGuards.push({
        x: randomGround.x + 20,
        y: randomGround.y - 70,
        width: 40,
        height: 70,
        speed: 1.2,
        dir: dir,
      });
    }
  }

  for (let i = 0; i < 6; i++) {
    let dir = i % 2 === 0 ? 1 : -1;
    let groundBlocks = platforms.filter((p) => p.type === "G");
    if (groundBlocks.length > 0) {
      let randomGround =
        groundBlocks[Math.floor(Math.random() * groundBlocks.length)];
      yellowGuards.push({
        x: randomGround.x + 30,
        y: randomGround.y - 70,
        width: 25,
        height: 70,
        speed: 2.4,
        dir: -dir,
      });
    }
  }

  for (let i = 0; i < 3; i++) {
    let dir = i % 2 === 0 ? 1 : -1;
    let groundBlocks = platforms.filter((p) => p.type === "G");
    if (groundBlocks.length > 0) {
      let randomGround =
        groundBlocks[Math.floor(Math.random() * groundBlocks.length)];
      walkingEnemies.push({
        x: randomGround.x + i * 200,
        y: randomGround.y - 80,
        width: 110,
        height: 80,
        speed: 8 * dir,
        direction: dir,
      });
    }
  }

  if (index !== 3) {
    for (let i = 0; i < 10; i++) {
      let groundBlocks = platforms.filter((p) => p.type === "G");
      if (groundBlocks.length > 0) {
        let randomGround =
          groundBlocks[Math.floor(Math.random() * groundBlocks.length)];
        crow.push({
          x: randomGround.x + i * 50,
          y: randomGround.y - 80,
          width: 30,
          height: 80,
          x_vel: (Math.random() * 1.2 + 0.8) * (i % 2 === 0 ? 1 : -1),
        });
      }
    }
  } else {
    for (let i = 0; i < 10; i++) {
      let groundBlocks = platforms.filter((p) => p.type === "G");
      if (groundBlocks.length > 0) {
        let randomGround =
          groundBlocks[Math.floor(Math.random() * groundBlocks.length)];
        crow.push({
          x: randomGround.x + i * 50,
          y: randomGround.y - 80,
          width: 30,
          height: 80,
          x_vel: 0,
        });
      }
    }
  }

 
  if (index === 3) {
      verticalShooters.push(new VerticalShooter(800, 200));
      verticalShooters.push(new VerticalShooter(1500, 300));
      verticalShooters.push(new VerticalShooter(2200, 250));

      const bossX = levelWidth - 300;
      const bossY = 100;
      boss = new Boss(bossX, bossY);
  }

  // მეშვიდე ლეველის ბოსის ინიციალიზაცია (Propeler)
  if (index === 6) {
      boss = new Boss(levelWidth - 400, 100, true);
  }

  createTextBlocks();
  resetPlayer();
}

function resetPlayer() {
  player.x = 100;
  player.y = 100;
  player.x_vel = 0;
  player.y_vel = 0;
  scrollOffset = 0;
  scrollYOffset = 0;
  player.onSafeBlock = false;
  player.invincible = false;
  player.visible = true;
}

function startQuiz() {
  gameActive = false;
  correctInARow = 0;
  showNextQuestion();
}

function showNextQuestion() {
  const questions = levelQuizzes[currentLevel];
  const currentQuiz = questions[correctInARow];
  document.getElementById("quiz-overlay").style.display = "flex";
  document.querySelector("#quiz-overlay h2").innerText =
    `Question ${correctInARow + 1}/3: ${currentQuiz.q}`;
  const container = document.getElementById("options-container");
  container.innerHTML = "";
  currentQuiz.options.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.innerText = opt;
    btn.onclick = () => {
      if (idx === currentQuiz.correct) {
        correctInARow++;
        if (correctInARow === 3) {
          alert("Excellent!");
          document.getElementById("quiz-overlay").style.display = "none";
          gameActive = true;
          if (currentLevel < levels.length - 1) {
            currentLevel++;
            if (currentLevel > unlockedLevel) {
              unlockedLevel = currentLevel;
              localStorage.setItem("unlockedLevel", unlockedLevel);
            }
            initLevel(currentLevel);
          } else {
            alert("Congratulations, you completed all levels!");
            gameStarted = false;
            document.getElementById("start-overlay").style.display = "flex";
          }
        } else {
          showNextQuestion();
        }
      } else {
        alert("Incorrect!");
        document.getElementById("quiz-overlay").style.display = "none";
        gameActive = true;
        handleDeath();
      }
    };
    container.appendChild(btn);
  });
}

function isOnGround(character) {
  let characterBottomY = character.y + character.height;

  for (let block of platforms) {
    if (["A", "S", "J", "L", "O", "P"].includes(block.type)) continue;

    if (
      character.x < block.x + block.width &&
      character.x + character.width > block.x &&
      characterBottomY >= block.y - 10 &&
      characterBottomY <= block.y + 10
    ) {
      return true;
    }
  }
  return false;
}

function update() {
  if (!gameStarted || !gameActive) return;
  if (keys["ArrowRight"]) player.x_vel += player.speed;
  if (keys["ArrowLeft"]) player.x_vel -= player.speed;
  if ((keys["Space"] || keys["ArrowUp"]) && !player.jumping) {
    player.y_vel = -player.jump_force;
    player.jumping = true;
  }
  if (keys["KeyF"]) {
    shoot();
    keys["KeyF"] = false;
  }

  player.y_vel += gravity;
  player.x += player.x_vel;
  player.y += player.y_vel;
  player.x_vel *= friction;

  if (player.x > canvas.width / 2) scrollOffset = player.x - canvas.width / 2;
  if (player.y < 80) scrollYOffset = 80 - player.y;
  else scrollYOffset = 0;

  let grounded = false;
  player.onSafeBlock = false;

  for (let i = platforms.length - 1; i >= 0; i--) {
    let p = platforms[i];
    if (
      ["A", "S", "H", "J", "L", "O", "M", "D", "P", "B"].includes(p.type) &&
      p.type !== "H" &&
      p.type !== "P" &&
      p.type !== "B"
    )
      continue;

    if (
      player.x + player.width > p.x &&
      player.x < p.x + p.width &&
      player.y + player.height > p.y &&
      player.y < p.y + p.height
    ) {
      if (p.type === "H") {
        if (player.lives < 5) player.lives++;
        platforms.splice(i, 1);
        continue;
      }
      if (p.type === "B") {
        currentBullets += 10;
        platforms.splice(i, 1);
        continue;
      }
      if (p.type === "F" || p.type === "Q") {
        startQuiz();
        return;
      }
      
      // Y ბლოკი იქცევა როგორც ტექსტბლოკი
      if (p.type === "Y") {
        if (!p.triggered) {
          p.triggered = true;
          textBlocks.push({
            x: p.x,
            y: p.y,
            width: p.width,
            height: p.height,
            text: textMessages[Math.floor(Math.random() * textMessages.length)],
            collected: true,
            showTime: 180
          });
        }
        continue;
      }

      if (p.type === "P") {
        if (
          player.y_vel > 0 &&
          player.y + player.height <= p.y + player.y_vel + 5
        ) {
          player.y = p.y - player.height;
          player.y_vel = 0;
          grounded = true;
        }
        continue;
      }

      if (p.type === "D" || p.type === "X") {
        let ox = Math.min(
          player.x + player.width - p.x,
          p.x + p.width - player.x,
        );
        let oy = Math.min(
          player.y + player.height - p.y,
          p.y + p.height - player.y,
        );
        if (ox < oy) {
          if (player.x + player.width / 2 < p.x + p.width / 2)
            player.x = p.x - player.width;
          else player.x = p.x + p.width;
          player.x_vel = 0;
        } else {
          if (player.y + player.height / 2 < p.y + p.height / 2) {
            if (player.y_vel > 0) {
              player.y = p.y - player.height;
              player.y_vel = 0;
              grounded = true;
            }
          } else if (player.y_vel < 0) {
            player.y = p.y + p.height;
            player.y_vel = 0;
          }
        }
      } else if (
        player.y_vel > 0 &&
        player.y + player.height < p.y + player.y_vel + 10
      ) {
        player.y_vel = 0;
        player.y = p.y - player.height;
        grounded = true;
        if (p.type === "T" || p.type === "K") player.onSafeBlock = true;
      }
    }
  }
  player.jumping = !grounded;

  for (let i = textBlocks.length - 1; i >= 0; i--) {
    let tb = textBlocks[i];
    if (
      !tb.collected &&
      player.x + player.width > tb.x &&
      player.x < tb.x + tb.width &&
      player.y + player.height > tb.y &&
      player.y < tb.y + tb.height
    ) {
      tb.collected = true;
      tb.showTime = 180;
    }

    if (tb.collected && tb.showTime > 0) {
      tb.showTime--;
    }
  }

  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    b.x += b.speed;

    if (Math.abs(b.x - b.startX) > canvas.width / 2) {
      bullets.splice(i, 1);
      continue;
    }

    walkingEnemies.forEach((en, j) => {
      if (
        b.x < en.x + en.width &&
        b.x + b.width > en.x &&
        b.y < en.y + en.height &&
        b.y + b.height > en.y
      ) {
        walkingEnemies.splice(j, 1);
        bullets.splice(i, 1);
      }
    });

    verticalShooters.forEach((vs, j) => {
      if (
        b.x < vs.x + vs.width &&
        b.x + b.width > vs.x &&
        b.y < vs.y + vs.height &&
        b.y + b.height > vs.y
      ) {
        if (vs.takeDamage()) {
          verticalShooters.splice(j, 1);
        }
        bullets.splice(i, 1);
      }
    });

    if (boss && boss.active) {
      if (
        b.x < boss.x + boss.width &&
        b.x + b.width > boss.x &&
        b.y < boss.y + boss.height &&
        b.y + b.height > boss.y
      ) {
        if (boss.takeDamage()) {
          alert("You defeated the boss! Congratulations!");
          boss = null;
        }
        bullets.splice(i, 1);
      }
    }
  }

  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    let eb = enemyBullets[i];
    eb.x += eb.speedX;
    eb.y += eb.speedY;

    if (eb.y > canvas.height + 100 || eb.x < -100 || eb.x > levelWidth + 100) {
      enemyBullets.splice(i, 1);
      continue;
    }

    if (
      eb.x < player.x + player.width &&
      eb.x + eb.width > player.x &&
      eb.y < player.y + player.height &&
      eb.y + eb.height > player.y &&
      !player.invincible
    ) {
      handleDeath();
      enemyBullets.splice(i, 1);
    }
  }

  const moveOnGround = (g) => {
    g.x += g.speed * g.dir;
    if (g.x > levelWidth - 50 || g.x < 0) g.dir *= -1;

    if (g.y + g.height < canvas.height - 100) {
      g.y += 5;
    }
  };

  [blueGuards, greenGuards, yellowGuards].forEach((group) =>
    group.forEach(moveOnGround),
  );

  if (currentLevel !== 3) {
    crow.forEach((n) => {
      if (isOnGround(n)) {
        n.x += n.x_vel;
        if (n.x > levelWidth - 30 || n.x < 0) n.x_vel *= -1;
      } else {
        n.y += 5;
      }
    });
  } else {
    crow.forEach((n) => {
      if (!isOnGround(n)) {
        n.y += 5;
      }
    });
  }

  walkingEnemies.forEach((en) => {
    if (isOnGround(en)) {
      en.x += en.speed;
      if (en.x > levelWidth - 110 || en.x < 0) en.speed *= -1;
    } else {
      en.y += 5;
    }

    if (
      !player.onSafeBlock &&
      !player.invincible &&
      player.x < en.x + en.width &&
      player.x + player.width > en.x &&
      player.y < en.y + en.height &&
      player.y + player.height > en.y
    ) {
      handleDeath();
    }
  });

  verticalShooters.forEach((vs) => {
    if (vs.update()) {
      vs.shoot();
    }

    if (
      !player.onSafeBlock &&
      !player.invincible &&
      player.x < vs.x + vs.width &&
      player.x + player.width > vs.x &&
      player.y < vs.y + vs.height &&
      player.y + player.height > vs.y
    ) {
      handleDeath();
    }
  });

  if (boss && boss.active) {
    if (boss.update()) {
      boss.shoot();
    }

    if (
      !player.onSafeBlock &&
      !player.invincible &&
      player.x < boss.x + boss.width &&
      player.x + player.width > boss.x &&
      player.y < boss.y + boss.height &&
      player.y + player.height > boss.y
    ) {
      handleDeath();
    }
  }

  if (player.y > canvas.height + 600) {
    handleDeath();
    if (player.lives > 0) resetPlayer();
  }
}

function draw() {
  if (!gameStarted) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (menuBg.complete)
      ctx.drawImage(menuBg, 0, 0, canvas.width, canvas.height);
    return;
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#87CEEB";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(-scrollOffset, scrollYOffset);

  if (levelBg.complete) ctx.drawImage(levelBg, 0, 0, levelWidth, 9 * tileSize);

  platforms.forEach((p) => {
    if (["L", "P"].includes(p.type)) {
      if (p.type === "P") {
        ctx.fillStyle = "cyan";
        ctx.fillRect(p.x, p.y, p.width, p.height);
      }
      return;
    }
    if (p.type === "G") {
      if (groundImg.complete)
        ctx.drawImage(groundImg, p.x, p.y, p.width, p.height);
      else {
        ctx.fillStyle = "#2ecc71";
        ctx.fillRect(p.x, p.y, p.width, p.height);
      }
    } else if (p.type === "A") {
      if (ground1Img.complete)
        ctx.drawImage(ground1Img, p.x, p.y, p.width, p.height);
      else {
        ctx.fillStyle = "rgba(150, 150, 150, 0.3)";
        ctx.fillRect(p.x, p.y, p.width, p.height);
      }
    } else if (p.type === "K") {
      if (urnaImg.complete) ctx.drawImage(urnaImg, p.x, p.y, p.width, p.height);
      else {
        ctx.fillStyle = "#4169E1";
        ctx.fillRect(p.x, p.y, p.width, p.height);
      }
    } else if (p.type === "T") {
      if (skamiImg.complete)
        ctx.drawImage(skamiImg, p.x, p.y, p.width, p.height);
      else {
        ctx.fillStyle = "#843c0d";
        ctx.fillRect(p.x, p.y, p.width, p.height);
      }
    } else {
      if (p.type === "X") ctx.fillStyle = "#e67e22";
      else if (p.type === "F" || p.type === "Q") {
        if (p.type === "F" && giorgiImg.complete) {
            ctx.drawImage(giorgiImg, p.x, p.y - (70 - p.height), p.width, 70);
            return; 
        }
        ctx.fillStyle = "#f1c40f";
      }
      else if (p.type === "Y") {
        if (giviImg.complete) {
            ctx.drawImage(giviImg, p.x, p.y, p.width, p.height);
            return;
        }
        ctx.fillStyle = "#f1c40f";
      }
      else if (p.type === "D") {
        if (posterImg.complete) {
            ctx.drawImage(posterImg, p.x, p.y, p.width, p.height);
            return;
        }
        ctx.fillStyle = "#a80a0a";
      }
      else if (p.type === "M") ctx.fillStyle = "#ffffff";
      else if (p.type === "H") ctx.fillStyle = "#ff4757";
      else if (p.type === "B") ctx.fillStyle = "#2d2d2d";
      else if (["S", "J", "O"].includes(p.type))
        ctx.fillStyle = "rgba(150, 150, 150, 0.3)";
      else ctx.fillStyle = "#333";

      if (p.type === "H" || p.type === "B") {
        ctx.fillRect(p.x + 10, p.y + 10, p.width - 20, p.height - 20);
        if (p.type === "B") {
          ctx.fillStyle = "white";
          ctx.font = "10px Arial";
          ctx.fillText("AMMO", p.x + 5, p.y + 25);
        }
      } else ctx.fillRect(p.x, p.y, p.width, p.height);
    }
  });

  textBlocks.forEach((tb) => {
    if (!tb.collected) {
      ctx.fillStyle = "#9B59B6";
      ctx.fillRect(tb.x, tb.y, tb.width, tb.height);
      ctx.fillStyle = "white";
      ctx.font = "bold 16px Arial";
      ctx.fillText("?", tb.x + 12, tb.y + 25);
    }
  });

  ctx.fillStyle = "yellow";
  bullets.forEach((b) => ctx.fillRect(b.x, b.y, b.width, b.height));

  ctx.fillStyle = "#FF4500";
  enemyBullets.forEach((eb) => ctx.fillRect(eb.x, eb.y, eb.width, eb.height));

  blueGuards.forEach((bg) => {
    let pic = Math.floor(frameCount / 12) % 2 === 0 ? walk1 : walk2;
    ctx.save();
    if (bg.dir === 1) {
      ctx.translate(bg.x + bg.width, bg.y);
      ctx.scale(-1, 1);
      ctx.drawImage(pic, 0, 0, bg.width, bg.height);
    } else ctx.drawImage(pic, bg.x, bg.y, bg.width, bg.height);
    ctx.restore();
  });

  greenGuards.forEach((gg) => {
    let qP = Math.floor(frameCount / 25) % 2 === 0 ? qalbatoni1 : qalbatoni2;
    ctx.save();
    if (gg.dir === -1) {
      ctx.translate(gg.x + gg.width, gg.y);
      ctx.scale(-1, 1);
      ctx.drawImage(qP, 0, 0, gg.width, gg.height);
    } else ctx.drawImage(qP, gg.x, gg.y, gg.width, gg.height);
    ctx.restore();
  });

  yellowGuards.forEach((yg) => {
    let qaliP = Math.floor(frameCount / 20) % 2 === 0 ? qali1 : qali2;
    ctx.save();
    if (yg.dir === -1) {
      ctx.translate(yg.x + yg.width, yg.y);
      ctx.scale(-1, 1);
      ctx.drawImage(qaliP, 0, 0, yg.width, yg.height);
    } else ctx.drawImage(qaliP, yg.x, yg.y, yg.width, yg.height);
    ctx.restore();
  });

  crow.forEach((n) => {
    let kP = Math.floor(frameCount / 20) % 2 === 0 ? kaci1 : kaci2;
    ctx.save();
    if (n.x_vel < 0) {
      ctx.translate(n.x + n.width, n.y);
      ctx.scale(-1, 1);
      ctx.drawImage(kP, 0, 0, n.width, n.height);
    } else ctx.drawImage(kP, n.x, n.y, n.width, n.height);
    ctx.restore();
  });

  verticalShooters.forEach((vs) => {
    vs.draw(ctx);
  });

  if (boss) {
    boss.draw(ctx);
  }

  if (player.visible) {
    let pP =
      Math.abs(player.x_vel) > 0.2 && Math.floor(frameCount / 8) % 2 === 0
        ? img2
        : img1;
    ctx.save();
    if (facingLeft) {
      ctx.translate(player.x + player.width, player.y);
      ctx.scale(-1, 1);
      ctx.drawImage(pP, 0, 0, player.width, player.height);
    } else ctx.drawImage(pP, player.x, player.y, player.width, player.height);
    ctx.restore();
  }

  platforms.forEach((p) => {
    if (p.type === "L") {
      if (ground1Img.complete) {
        ctx.save();
        ctx.globalAlpha = 0.8;
        ctx.drawImage(ground1Img, p.x, p.y - 40, p.width, p.height + 40);
        ctx.restore();
      } else {
        ctx.fillStyle = "rgba(100, 100, 100, 0.7)";
        ctx.fillRect(p.x, p.y - 40, p.width, p.height + 40);
      }
    }
  });

  walkingEnemies.forEach((en) => {
    ctx.save();
    if (en.speed > 0) {
      ctx.translate(en.x + en.width, en.y);
      ctx.scale(-1, 1);
      ctx.drawImage(enemyImg, 0, 0, en.width, en.height);
    } else ctx.drawImage(enemyImg, en.x, en.y, en.width, en.height);
    ctx.restore();
  });
  ctx.restore();

  textBlocks.forEach((tb) => {
    if (tb.collected && tb.showTime > 0) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
      ctx.fillRect(canvas.width / 2 - 200, 100, 400, 80);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 18px Arial";
      ctx.textAlign = "center";
      let words = tb.text.split(" ");
      let line = "";
      let lineHeight = 25;
      let y = 130;
      for (let i = 0; i < words.length; i++) {
        let testLine = line + words[i] + " ";
        let metrics = ctx.measureText(testLine);
        let testWidth = metrics.width;
        if (testWidth > 380 && i > 0) {
          ctx.fillText(line, canvas.width / 2, y);
          line = words[i] + " ";
          y += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, canvas.width / 2, y);
      ctx.textAlign = "left";
    }
  });

  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.fillRect(10, 10, 180, 80);
  ctx.fillStyle = "white";
  ctx.font = "bold 24px Arial";
  ctx.fillText("❤️ Lives: " + player.lives, 20, 40);
  ctx.fillText("🔫 Bullets: " + currentBullets, 20, 75);

  if (currentLevel === 3) {
    ctx.fillStyle = "rgba(139, 0, 0, 0.7)";
    ctx.fillRect(canvas.width - 250, 10, 240, 80);
    ctx.fillStyle = "white";
    ctx.font = "bold 16px Arial";
    if (verticalShooters.length > 0) {
      ctx.fillText("Vertical Enemies: " + verticalShooters.length, canvas.width - 240, 35);
      ctx.fillText("(Health: 2 bullets each)", canvas.width - 240, 55);
    }
    if (boss && boss.active) {
      ctx.fillText("Boss: " + boss.health + "/15 bullets", canvas.width - 240, 75);
    }
  }

  // მეშვიდე ლეველის UI ბოსისთვის
  if (currentLevel === 6 && boss && boss.active) {
    ctx.fillStyle = "rgba(139, 0, 0, 0.7)";
    ctx.fillRect(canvas.width - 250, 10, 240, 60);
    ctx.fillStyle = "white";
    ctx.font = "bold 16px Arial";
    ctx.fillText("Final Boss: " + boss.health + "/20 HP", canvas.width - 240, 45);
  }

  frameCount++;
}

let keys = {};
window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "ArrowLeft") facingLeft = true;
  if (e.code === "ArrowRight") facingLeft = false;
});
window.addEventListener("keyup", (e) => (keys[e.code] = false));

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}
initLevel(0);
gameLoop();