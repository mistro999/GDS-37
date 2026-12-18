var keys = {
    w: false,
    a: false,
    s: false,
    d: false,
    shift: false,
    e: false,
    r: false
};

var mouse = {
    x: 0,
    y: 0,
    clicked: false
};

window.addEventListener("keydown", function(e) {
    let key = e.key.toLowerCase();
    if (key === "w" || e.key === "ArrowUp") keys.w = true;
    if (key === "a" || e.key === "ArrowLeft") keys.a = true;
    if (key === "s" || e.key === "ArrowDown") keys.s = true;
    if (key === "d" || e.key === "ArrowRight") keys.d = true;
    if (e.key === "Shift") keys.shift = true;
    if (key === "e") keys.e = true;
    if (key === "r") keys.r = true;
});

window.addEventListener("keyup", function(e) {
    let key = e.key.toLowerCase();
    if (key === "w" || e.key === "ArrowUp") keys.w = false;
    if (key === "a" || e.key === "ArrowLeft") keys.a = false;
    if (key === "s" || e.key === "ArrowDown") keys.s = false;
    if (key === "d" || e.key === "ArrowRight") keys.d = false;
    if (e.key === "Shift") keys.shift = false;
    if (key === "e") keys.e = false;
    if (key === "r") keys.r = false;
});

window.addEventListener("mousemove", function(e) {
    let c = document.getElementById("gameCanvas");
    if (!c) return;
    let rect = c.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
});

window.addEventListener("mousedown", function(e) {
    if (e.button === 0) {
        let c = document.getElementById("gameCanvas");
        if (!c) return;
        let rect = c.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.clicked = true;
        if (typeof handleCanvasClick === "function") {
            handleCanvasClick();
        }
    }
});

window.addEventListener("mouseup", function(e) {
    if (e.button === 0) {
        mouse.clicked = false;
    }
});