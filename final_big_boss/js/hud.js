function drawWorldDarkness() {
    let lightRadius = isHidden ? 120 : 300;
    let darkness = ctx.createRadialGradient(player.x, player.y, 50, player.x, player.y, lightRadius);
    darkness.addColorStop(0, "rgba(0, 0, 0, 0)");
    darkness.addColorStop(1, "rgba(0, 0, 0, 0.96)");
    ctx.fillStyle = darkness;
    ctx.fillRect(camera.x, camera.y, canvas.width, canvas.height);
}

function drawScreenHUD(distToPlayer) {
    // Red heartbeat pulse when Stalker is close
    if (distToPlayer < 360) {
        let terrorAlpha = (1 - distToPlayer / 360) * 0.42;
        ctx.fillStyle = `rgba(180, 0, 0, ${terrorAlpha})`;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Current Location Header
    let zoneName = "LOCATION I: DINING HALL";
    if (player.x >= 1800) zoneName = "LOCATION III: MASTER BEDROOM";
    else if (player.x >= 900) zoneName = "LOCATION II: STORAGE WING";

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px 'Courier New'";
    ctx.textAlign = "left";
    ctx.fillText(zoneName, 20, 30);

    ctx.fillStyle = gunAssembled ? "#ffd700" : "#cccccc";
    ctx.fillText(`GUN: ${gunAssembled ? "ASSEMBLED REVOLVER" : `PARTS (${gunParts}/3)`}`, 20, 55);

    ctx.fillStyle = "#ffffff";
    ctx.fillText(`AMMO: ${magAmmo}/${maxMag} (RESERVE: ${reserveAmmo}) ${reloading ? "[RELOADING]" : ""}`, 20, 80);
    ctx.fillText(`STAMINA: ${Math.floor(stamina)}%`, 20, 105);

    ctx.textAlign = "right";
    ctx.fillStyle = "#ff3333";
    ctx.fillText(`STALKER HP: ${monsterHP} / 6`, canvas.width - 20, 30);

    // Status Banner
    if (statusTimer > 0) {
        statusTimer--;
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffd700";
        ctx.font = "bold 16px 'Courier New'";
        ctx.fillText(statusBanner, canvas.width / 2, 135);
    }

    // Interaction Prompts
    if (!isHidden && activeNoteText === "") {
        for (let note of notes) {
            if (player.distanceTo(note.x, note.y) < 55) {
                ctx.textAlign = "center";
                ctx.fillStyle = "#ffff99";
                ctx.fillText(`Press [E] to read ${note.type}`, canvas.width / 2, canvas.height - 25);
            }
        }
        for (let spot of hidingSpots) {
            if (player.distanceTo(spot.x, spot.y) < 75) {
                ctx.textAlign = "center";
                ctx.fillStyle = "#88ffaa";
                ctx.fillText(`Press [E] to hide in ${spot.type}`, canvas.width / 2, canvas.height - 25);
            }
        }
    }

    // Note Popup Box
    if (activeNoteText !== "") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.85)";
        ctx.fillRect(130, 180, canvas.width - 260, 220);
        ctx.strokeStyle = "#e6e2c3";
        ctx.lineWidth = 3;
        ctx.strokeRect(130, 180, canvas.width - 260, 220);

        ctx.fillStyle = "#e6e2c3";
        ctx.font = "bold 18px 'Courier New'";
        ctx.textAlign = "center";
        wrapText(ctx, activeNoteText, canvas.width / 2, 240, canvas.width - 320, 28);

        ctx.fillStyle = "#ff5555";
        ctx.font = "14px 'Courier New'";
        ctx.fillText("[Press E or Click to close note]", canvas.width / 2, 375);
    }
}