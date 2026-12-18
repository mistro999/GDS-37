function handleCanvasClick() {
    if (currentState === 0 || currentState === 1) {
        if (typeof handleMenuClick === "function") {
            handleMenuClick();
        }
    } else if (currentState === 2) {
        if (activeNoteText !== "") {
            activeNoteText = "";
            return;
        }

        if (gunAssembled && !isHidden && !reloading) {
            if (magAmmo > 0) {
                magAmmo--;
                let worldMouseX = mouse.x + camera.x;
                let worldMouseY = mouse.y + camera.y;
                let angle = Math.atan2(worldMouseY - player.y, worldMouseX - player.x);
                let bulletSpeed = 14;

                bullets.push(new GameObject({
                    x: player.x,
                    y: player.y,
                    width: 9,
                    height: 9,
                    color: "#ffff66",
                    vx: Math.cos(angle) * bulletSpeed,
                    vy: Math.sin(angle) * bulletSpeed
                }));

                monster.alerted = true;
                screenShake = 8;
            } else {
                showBanner("EMPTY CYLINDER! PRESS [R] TO RELOAD!");
            }
        } else if (!gunAssembled && !isHidden) {
            showBanner(`FIND ALL 3 GUN PARTS FIRST (${gunParts}/3 COLLECTED)`);
        }
    } else if (currentState === 4 || currentState === 5) {
        currentState = 0;
    }
}

function updatePlayerAndWorld() {
    if (reloading) {
        reloadTimer--;
        if (reloadTimer <= 0) {
            let needed = maxMag - magAmmo;
            let loadAmount = Math.min(needed, reserveAmmo);
            magAmmo += loadAmount;
            reserveAmmo -= loadAmount;
            reloading = false;
            showBanner("RELOADED!");
        }
    }

    if (keys.r && !rPressedLast && gunAssembled && !reloading) {
        if (magAmmo < maxMag && reserveAmmo > 0) {
            reloading = true;
            reloadTimer = 55;
            showBanner("RELOADING...");
        } else if (reserveAmmo === 0) {
            showBanner("NO RESERVE AMMO!");
        }
    }
    rPressedLast = keys.r;

    if (keys.e && !ePressedLast) {
        if (activeNoteText !== "") {
            activeNoteText = "";
        } else if (isHidden) {
            isHidden = false;
        } else {
            let interacted = false;
            for (let note of notes) {
                if (player.distanceTo(note.x, note.y) < 55) {
                    activeNoteText = note.text;
                    interacted = true;
                    break;
                }
            }
            if (!interacted) {
                for (let spot of hidingSpots) {
                    if (player.distanceTo(spot.x, spot.y) < 75) {
                        isHidden = true;
                        player.x = spot.x;
                        player.y = spot.y;
                        break;
                    }
                }
            }
        }
    }
    ePressedLast = keys.e;

    if (!isHidden && activeNoteText === "") {
        let currentSpeed = player.speed;
        if (keys.shift && stamina > 0 && (keys.w || keys.a || keys.s || keys.d)) {
            currentSpeed = player.speed * 1.7;
            stamina -= 0.55;
        } else {
            stamina = Math.min(100, stamina + 0.35);
        }

        player.vx = 0;
        player.vy = 0;
        if (keys.w) player.vy = -currentSpeed;
        if (keys.s) player.vy = currentSpeed;
        if (keys.a) player.vx = -currentSpeed;
        if (keys.d) player.vx = currentSpeed;

        let prevX = player.x;
        let prevY = player.y;
        player.move();

        for (let wall of walls) {
            if (player.hitTestObject(wall)) {
                player.x = prevX;
                player.y = prevY;
            }
        }
    } else {
        stamina = Math.min(100, stamina + 0.5);
    }

    camera.x = Math.max(0, Math.min(WORLD_WIDTH - canvas.width, player.x - canvas.width / 2));
    camera.y = Math.max(0, Math.min(WORLD_HEIGHT - canvas.height, player.y - canvas.height / 2));
}

function drawWorldEnvironment() {
    ctx.fillStyle = "#14100d";
    ctx.fillRect(0, 0, 900, WORLD_HEIGHT);

    ctx.fillStyle = "#101214";
    ctx.fillRect(900, 0, 900, WORLD_HEIGHT);

    ctx.fillStyle = "#140d11";
    ctx.fillRect(1800, 0, 900, WORLD_HEIGHT);

    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx < WORLD_WIDTH; gx += 100) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, WORLD_HEIGHT);
        ctx.stroke();
    }
    for (let gy = 0; gy < WORLD_HEIGHT; gy += 100) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(WORLD_WIDTH, gy);
        ctx.stroke();
    }

    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.font = "bold 44px 'Courier New'";
    ctx.textAlign = "center";
    ctx.fillText("I. DINING HALL", 450, 200);
    ctx.fillText("II. STORAGE WING", 1350, 200);
    ctx.fillText("III. MASTER BEDROOM", 2250, 200);

    for (let spot of hidingSpots) {
        spot.drawRect(ctx);
        ctx.fillStyle = "#aaaaaa";
        ctx.font = "11px 'Courier New'";
        ctx.fillText(spot.type, spot.x, spot.y - spot.height / 2 - 6);
    }

    for (let note of notes) {
        note.drawRect(ctx);
        ctx.fillStyle = "#ffffaa";
        ctx.font = "bold 11px 'Courier New'";
        ctx.fillText(note.type, note.x, note.y - 20);
    }

    for (let item of items) {
        if (!item.collected) {
            item.drawRect(ctx);
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 11px 'Courier New'";
            ctx.fillText(item.type, item.x, item.y - 16);

            if (!isHidden && player.hitTestObject(item)) {
                item.collected = true;
                if (item.type.startsWith("GUN PART")) {
                    gunParts++;
                    if (gunParts < 3) {
                        showBanner(`COLLECTED ${item.type}! (${gunParts}/3 PIECES)`);
                    } else {
                        gunAssembled = true;
                        magAmmo = 6;
                        reserveAmmo += 6;
                        showBanner("ALL 3 PIECES FOUND! REVOLVER ASSEMBLED! HUNT IT DOWN!");
                    }
                } else if (item.type === "AMMO") {
                    reserveAmmo += 4;
                    showBanner("PICKED UP +4 RESERVE AMMO");
                }
            }
        }
    }

    for (let wall of walls) {
        wall.drawRect(ctx);
    }

    if (!isHidden) {
        let worldMouseX = mouse.x + camera.x;
        let worldMouseY = mouse.y + camera.y;
        player.angle = Math.atan2(worldMouseY - player.y, worldMouseX - player.x) * 180 / Math.PI;
        player.drawRect(ctx);

        if (gunAssembled) {
            ctx.save();
            ctx.translate(player.x, player.y);
            ctx.rotate(player.angle * Math.PI / 180);
            ctx.fillStyle = "#ffd700";
            ctx.fillRect(10, -3, 16, 6);
            ctx.restore();
        }
    } else {
        ctx.fillStyle = "#00ff88";
        ctx.font = "bold 14px 'Courier New'";
        ctx.textAlign = "center";
        ctx.fillText("[HIDDEN - PRESS E TO EXIT]", player.x, player.y + 42);
    }
}

function updateAndDrawBullets() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        let b = bullets[i];
        b.move();
        b.drawRect(ctx);

        if (b.hitTestObject(monster)) {
            monsterHP--;
            screenShake = 15;
            bullets.splice(i, 1);
            if (monsterHP <= 0) {
                currentState = 4;
            }
            continue;
        }

        let hitWall = false;
        for (let wall of walls) {
            if (b.hitTestObject(wall)) {
                hitWall = true;
                break;
            }
        }

        if (hitWall || b.x < 0 || b.x > WORLD_WIDTH || b.y < 0 || b.y > WORLD_HEIGHT) {
            bullets.splice(i, 1);
        }
    }
}

// ==========================================
// STATE 2: MAIN SCROLLING HORROR LOOP
// ==========================================
states[2] = function() {
    ctx.save();

    if (screenShake > 0) {
        ctx.translate(randomRange(-screenShake, screenShake), randomRange(-screenShake, screenShake));
        screenShake *= 0.85;
        if (screenShake < 0.5) screenShake = 0;
    }

    updatePlayerAndWorld();

    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    drawWorldEnvironment();
    let distToPlayer = updateAndDrawEnemy();
    updateAndDrawBullets();
    drawWorldDarkness();
    ctx.restore();

    drawScreenHUD(distToPlayer);

    ctx.restore();
};

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (typeof states[currentState] === "function") {
        states[currentState]();
    }
    requestAnimationFrame(animate);
}

animate();