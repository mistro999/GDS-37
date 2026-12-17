var w = false;
var a = false;
var s = false;
var d = false;
var r = false;

document.addEventListener("keydown", function(e) {
    var key = e.key.toLowerCase();
    if (key === "w" || e.key === "ArrowUp") w = true;
    if (key === "a" || e.key === "ArrowLeft") a = true;
    if (key === "s" || e.key === "ArrowDown") s = true;
    if (key === "d" || e.key === "ArrowRight") d = true;
    if (key === "r") r = true;
});

document.addEventListener("keyup", function(e) {
    var key = e.key.toLowerCase();
    if (key === "w" || e.key === "ArrowUp") w = false;
    if (key === "a" || e.key === "ArrowLeft") a = false;
    if (key === "s" || e.key === "ArrowDown") s = false;
    if (key === "d" || e.key === "ArrowRight") d = false;
    if (key === "r") r = false;
});