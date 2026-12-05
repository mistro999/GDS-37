const mouse = {
    x: 400,
    y: 250
};

let onShootCallback = null;
let onRestartCallback = null;

function initControls(canvas, shootFn, restartFn) {
    onShootCallback = shootFn;
    onRestartCallback = restartFn;

    canvas.addEventListener("mousemove", (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
    });

    canvas.addEventListener("mousedown", (e) => {
        if (e.button === 0 && onShootCallback) {
            onShootCallback(mouse.x, mouse.y);
        }
    });

    window.addEventListener("keydown", (e) => {
        if (e.key.toLowerCase() === "r" && onRestartCallback) {
            onRestartCallback();
        }
    });
}