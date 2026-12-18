var canvas = document.getElementById("gameCanvas");
var ctx = canvas.getContext("2d");

// State Machine: 0 = MENU, 1 = INSTRUCTIONS, 2 = PLAYING, 3 = JUMPSCARE, 4 = WIN, 5 = LOSE
var currentState = 0;
var states = [];

// Canvas Menu Buttons (Trigonometry circular collision)
var startBtn = new GameObject({ x: canvas.width / 2, y: 340, radius: 65, color: "#8a0303" });
var instBtn = new GameObject({ x: canvas.width / 2, y: 485, radius: 55, color: "#2b2b2b" });
var backBtn = new GameObject({ x: 100, y: 530, radius: 45, color: "#8a0303" });

function handleMenuClick() {
    if (currentState === 0) {
        if (startBtn.distanceTo(mouse.x, mouse.y) <= startBtn.radius) {
            initGame();
            currentState = 2;
        }
        if (instBtn.distanceTo(mouse.x, mouse.y) <= instBtn.radius) {
            currentState = 1;
        }
    } else if (currentState === 1) {
        if (backBtn.distanceTo(mouse.x, mouse.y) <= backBtn.radius) {
            currentState = 0;
        }
    }
}

// ==========================================
// STATE 0: MAIN MENU (100% Canvas + Trig)
// ==========================================
states[0] = function() {
    ctx.fillStyle = "#060000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let pulse = Math.sin(Date.now() * 0.005) * 18;
    ctx.fillStyle = "rgba(150, 0, 0, 0.16)";
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 160, 150 + pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = "center";
    ctx.fillStyle = "#cc0000";
    ctx.font = "bold 52px 'Courier New'";
    ctx.fillText("THE PALE STALKER", canvas.width / 2, 135);

    ctx.fillStyle = "#bbbbbb";
    ctx.font = "20px 'Courier New'";
    ctx.fillText("Created by: Neil Pranami", canvas.width / 2, 185);
    ctx.fillText("FINAL BOSS - SCROLLING HORROR PROTOTYPE", canvas.width / 2, 215);

    startBtn.color = (startBtn.distanceTo(mouse.x, mouse.y) <= startBtn.radius) ? "#cc0000" : "#7a0000";
    instBtn.color = (instBtn.distanceTo(mouse.x, mouse.y) <= instBtn.radius) ? "#555555" : "#262626";

    startBtn.drawCircle(ctx);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px 'Courier New'";
    ctx.fillText("START", startBtn.x, startBtn.y + 7);

    instBtn.drawCircle(ctx);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 15px 'Courier New'";
    ctx.fillText("HOW TO", instBtn.x, instBtn.y - 3);
    ctx.fillText("PLAY", instBtn.x, instBtn.y + 15);
};

// ==========================================
// STATE 1: INSTRUCTIONS SCREEN
// ==========================================
states[1] = function() {
    ctx.fillStyle = "#090909";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.textAlign = "center";
    ctx.fillStyle = "#cc0000";
    ctx.font = "bold 38px 'Courier New'";
    ctx.fillText("SURVIVAL INSTRUCTIONS", canvas.width / 2, 65);

    ctx.textAlign = "left";
    ctx.fillStyle = "#e0e0e0";
    ctx.font = "17px 'Courier New'";
    let lines = [
        "• WALK / SPRINT: W, A, S, D to move | Hold SHIFT to Sprint",
        "• HIDE & READ: Press E near Tables, Closets, Crates, or Notes",
        "• 3 LOCATIONS: Explore Dining Hall, Storage Wing, & Master Bedroom",
        "• BUILD THE GUN: Uncover Notes to find all 3 Gun Pieces",
        "• SHOOT & RELOAD: Left-Click Mouse to shoot | Press R to Reload",
        "• SURVIVE: Shoot the Stalker 6 times once your gun is assembled",
        "• DANGER: If it catches you outside a hiding spot... JUMPSCARE!"
    ];

    for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], 85, 135 + i * 45);
    }

    backBtn.color = (backBtn.distanceTo(mouse.x, mouse.y) <= backBtn.radius) ? "#cc0000" : "#7a0000";
    backBtn.drawCircle(ctx);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px 'Courier New'";
    ctx.fillText("BACK", backBtn.x, backBtn.y + 6);
};