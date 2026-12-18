function rand(low, high) {
    return Math.random() * (high - low) + low;
}

function randInt(low, high) {
    return Math.floor(Math.random() * (high - low + 1)) + low;
}