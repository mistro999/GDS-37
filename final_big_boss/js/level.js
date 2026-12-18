if (typeof canvas === "undefined") {
    var canvas = document.getElementById("gameCanvas");
    var ctx = canvas.getContext("2d");
}
if (typeof states === "undefined") {
    var states = [];
    var currentState = 0;
}

// World & Scrolling Camera Dimensions
var WORLD_WIDTH = 2700;
var WORLD_HEIGHT = 1600;
var camera = { x: 0, y: 0 };

// Entities & Environment
var player;
var monster;
var walls = [];
var hidingSpots = [];
var notes = [];
var items = [];
var bullets = [];
var shadowTrail = [];

// Player & Weapon State
var isHidden = false;
var stamina = 100;
var gunParts = 0;
var gunAssembled = false;
var magAmmo = 0;
var maxMag = 6;
var reserveAmmo = 0;
var reloading = false;
var reloadTimer = 0;

// Narrative & Horror Effects
var activeNoteText = "";
var statusBanner = "";
var statusTimer = 0;
var monsterHP = 6;
var jumpscareTimer = 0;
var screenShake = 0;
var ePressedLast = false;
var rPressedLast = false;

function showBanner(msg) {
    statusBanner = msg;
    statusTimer = 180;
}

function initGame() {
    player = new GameObject({
        x: 200,
        y: 800,
        width: 28,
        height: 28,
        color: "#4da6ff",
        speed: 3.4
    });

    monster = new GameObject({
        x: 2200,
        y: 400,
        width: 48,
        height: 48,
        color: "#050000",
        speed: 2.55,
        patrolTargetX: 1350,
        patrolTargetY: 800,
        alerted: false
    });

    isHidden = false;
    stamina = 100;
    gunParts = 0;
    gunAssembled = false;
    magAmmo = 0;
    reserveAmmo = 0;
    reloading = false;
    reloadTimer = 0;
    activeNoteText = "";
    monsterHP = 6;
    jumpscareTimer = 0;
    bullets = [];
    shadowTrail = [];

    // Walls across the 3 Locations
    walls = [
        new GameObject({ x: WORLD_WIDTH / 2, y: 15, width: WORLD_WIDTH, height: 30, color: "#1c1c1c" }),
        new GameObject({ x: WORLD_WIDTH / 2, y: WORLD_HEIGHT - 15, width: WORLD_WIDTH, height: 30, color: "#1c1c1c" }),
        new GameObject({ x: 15, y: WORLD_HEIGHT / 2, width: 30, height: WORLD_HEIGHT, color: "#1c1c1c" }),
        new GameObject({ x: WORLD_WIDTH - 15, y: WORLD_HEIGHT / 2, width: 30, height: WORLD_HEIGHT, color: "#1c1c1c" }),

        new GameObject({ x: 900, y: 480, width: 35, height: 560, color: "#242424" }),
        new GameObject({ x: 900, y: 1220, width: 35, height: 480, color: "#242424" }),

        new GameObject({ x: 1800, y: 340, width: 35, height: 640, color: "#242424" }),
        new GameObject({ x: 1800, y: 1260, width: 35, height: 640, color: "#242424" }),

        new GameObject({ x: 450, y: 450, width: 220, height: 28, color: "#242424" }),
        new GameObject({ x: 1350, y: 500, width: 28, height: 280, color: "#242424" }),
        new GameObject({ x: 1350, y: 1120, width: 28, height: 280, color: "#242424" }),
        new GameObject({ x: 2250, y: 800, width: 240, height: 28, color: "#242424" })
    ];

    // Hiding Spots (Tables, Crates, Closets)
    hidingSpots = [
        new GameObject({ x: 320, y: 300, width: 130, height: 55, color: "#5c381c", type: "DINING TABLE" }),
        new GameObject({ x: 650, y: 1150, width: 130, height: 55, color: "#5c381c", type: "DINING TABLE" }),
        new GameObject({ x: 260, y: 1320, width: 110, height: 50, color: "#5c381c", type: "SIDE TABLE" }),

        new GameObject({ x: 1120, y: 320, width: 75, height: 75, color: "#4a3b2c", type: "CARGO CRATE" }),
        new GameObject({ x: 1580, y: 800, width: 85, height: 85, color: "#4a3b2c", type: "SUPPLY STACK" }),
        new GameObject({ x: 1150, y: 1300, width: 75, height: 75, color: "#4a3b2c", type: "CARGO CRATE" }),

        new GameObject({ x: 2050, y: 240, width: 90, height: 55, color: "#3d2314", type: "OAK CLOSET" }),
        new GameObject({ x: 2520, y: 1320, width: 90, height: 55, color: "#3d2314", type: "WARDROBE CLOSET" }),
        new GameObject({ x: 2350, y: 480, width: 120, height: 80, color: "#4d1919", type: "KING BED" })
    ];

    // 3 Clue Notes
    notes = [
        new GameObject({
            x: 360,
            y: 780,
            width: 24,
            height: 28,
            color: "#e6e2c3",
            type: "NOTE 1",
            text: "NOTE 1: 'I hid the REVOLVER BARREL in the far corner of the Dining Hall behind the southern table...'"
        }),
        new GameObject({
            x: 1080,
            y: 800,
            width: 24,
            height: 28,
            color: "#e6e2c3",
            type: "NOTE 2",
            text: "NOTE 2: 'The REVOLVER FRAME was dropped near the eastern Cargo Crates in the Storage Wing. Stay quiet.'"
        }),
        new GameObject({
            x: 1960,
            y: 800,
            width: 24,
            height: 28,
            color: "#e6e2c3",
            type: "NOTE 3",
            text: "NOTE 3: 'The TRIGGER ASSEMBLY is locked beside the Wardrobe in the Master Bedroom. Put it together and shoot!'"
        })
    ];

    // 3 Gun Parts & Reserve Ammo Boxes
    items = [
        new GameObject({ x: 160, y: 1450, width: 28, height: 12, color: "#ffd700", type: "GUN PART: BARREL" }),
        new GameObject({ x: 1680, y: 260, width: 24, height: 20, color: "#ffd700", type: "GUN PART: FRAME" }),
        new GameObject({ x: 2560, y: 1450, width: 22, height: 22, color: "#ffd700", type: "GUN PART: TRIGGER" }),

        new GameObject({ x: 740, y: 240, width: 18, height: 18, color: "#ff7700", type: "AMMO" }),
        new GameObject({ x: 520, y: 1420, width: 18, height: 18, color: "#ff7700", type: "AMMO" }),
        new GameObject({ x: 1050, y: 1450, width: 18, height: 18, color: "#ff7700", type: "AMMO" }),
        new GameObject({ x: 1650, y: 1380, width: 18, height: 18, color: "#ff7700", type: "AMMO" }),
        new GameObject({ x: 2020, y: 1420, width: 18, height: 18, color: "#ff7700", type: "AMMO" }),
        new GameObject({ x: 2540, y: 220, width: 18, height: 18, color: "#ff7700", type: "AMMO" })
    ];

    showBanner("EXPLORE THE 3 LOCATIONS. READ NOTES [E] TO FIND ALL 3 GUN PARTS.");
}

function wrapText(context, text, x, y, maxWidth, lineHeight) {
    let words = text.split(" ");
    let line = "";
    for (let n = 0; n < words.length; n++) {
        let testLine = line + words[n] + " ";
        if (context.measureText(testLine).width > maxWidth && n > 0) {
            context.fillText(line, x, y);
            line = words[n] + " ";
            y += lineHeight;
        } else {
            line = testLine;
        }
    }
    context.fillText(line, x, y);
}

// ==========================================
// STATE 3: NIGHTMARE JUMPSCARE
// ==========================================
states[3] = function() {
    jumpscareTimer--;

    ctx.fillStyle = (jumpscareTimer % 3 === 0) ? "#cc0000" : "#000000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let jx = canvas.width / 2 + randomRange(-38, 38);
    let jy = canvas.height / 2 + randomRange(-38, 38);

    ctx.strokeStyle = "#080000";
    ctx.lineWidth = 18;
    for (let i = 0; i < 12; i++) {
        let ang = (i * Math.PI / 6) + randomRange(-0.2, 0.2);
        ctx.beginPath();
        ctx.moveTo(jx, jy);
        ctx.lineTo(jx + Math.cos(ang) * 520, jy + Math.sin(ang) * 520);
        ctx.stroke();
    }

    ctx.fillStyle = "#0a0000";
    ctx.beginPath();
    ctx.ellipse(jx, jy, 210, 270, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(jx - 80, jy - 60, 52, 0, Math.PI * 2);
    ctx.arc(jx + 80, jy - 60, 52, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff0000";
    ctx.beginPath();
    ctx.arc(jx - 80 + randomRange(-6, 6), jy - 60 + randomRange(-6, 6), 12, 0, Math.PI * 2);
    ctx.arc(jx + 80 + randomRange(-6, 6), jy - 60 + randomRange(-6, 6), 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#000000";
    ctx.beginPath();
    ctx.ellipse(jx, jy + 100, 95, 135, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#dddddd";
    for (let t = -70; t <= 70; t += 20) {
        ctx.beginPath();
        ctx.moveTo(jx + t - 8, jy - 25);
        ctx.lineTo(jx + t + 8, jy - 25);
        ctx.lineTo(jx + t, jy + 15);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(jx + t - 8, jy + 225);
        ctx.lineTo(jx + t + 8, jy + 225);
        ctx.lineTo(jx + t, jy + 185);
        ctx.fill();
    }

    if (jumpscareTimer <= 0) {
        currentState = 5;
    }
};

// ==========================================
// STATE 4: WIN SCREEN
// ==========================================
states[4] = function() {
    ctx.fillStyle = "#041207";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = "#00ff66";
    ctx.font = "bold 50px 'Courier New'";
    ctx.fillText("THE STALKER IS DEAD", canvas.width / 2, 240);

    ctx.fillStyle = "#cccccc";
    ctx.font = "22px 'Courier New'";
    ctx.fillText("You assembled the revolver and survived all 3 wings.", canvas.width / 2, 300);
    ctx.fillText("Click anywhere to return to the Main Menu.", canvas.width / 2, 370);
};

// ==========================================
// STATE 5: LOSE SCREEN
// ==========================================
states[5] = function() {
    ctx.fillStyle = "#120000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = "#ff0000";
    ctx.font = "bold 56px 'Courier New'";
    ctx.fillText("YOU WERE TAKEN", canvas.width / 2, 240);

    ctx.fillStyle = "#cccccc";
    ctx.font = "22px 'Courier New'";
    ctx.fillText("It dragged you into the shadows.", canvas.width / 2, 300);
    ctx.fillText("Click anywhere to return to the Main Menu.", canvas.width / 2, 370);
};