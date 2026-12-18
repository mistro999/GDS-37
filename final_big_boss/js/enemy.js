function updateAndDrawEnemy() {
    let distToPlayer = monster.distanceTo(player.x, player.y);

    // Detection & line-of-sight state
    if (!isHidden && distToPlayer < 460) {
        monster.alerted = true;
    } else if (isHidden && distToPlayer > 260) {
        monster.alerted = false;
    }

    let targetX = (monster.alerted && !isHidden) ? player.x : monster.patrolTargetX;
    let targetY = (monster.alerted && !isHidden) ? player.y : monster.patrolTargetY;

    let mAngle = Math.atan2(targetY - monster.y, targetX - monster.x);
    let moveSpeed = (monster.alerted && !isHidden) ? monster.speed * 1.45 : monster.speed * 0.9;

    // Erratic twitchy chase movement
    let twitch = (monster.alerted && !isHidden) ? Math.sin(Date.now() * 0.03) * 1.6 : 0;
    monster.vx = Math.cos(mAngle) * moveSpeed + Math.cos(mAngle + Math.PI / 2) * twitch;
    monster.vy = Math.sin(mAngle) * moveSpeed + Math.sin(mAngle + Math.PI / 2) * twitch;
    monster.move();

    // Pick new patrol point when wandering
    if (!monster.alerted || isHidden) {
        if (monster.distanceTo(monster.patrolTargetX, monster.patrolTargetY) < 40) {
            monster.patrolTargetX = randomInt(120, WORLD_WIDTH - 120);
            monster.patrolTargetY = randomInt(120, WORLD_HEIGHT - 120);
        }
    }

    // Shadow trail behind Stalker
    shadowTrail.push({ x: monster.x, y: monster.y, alpha: 0.5 });
    if (shadowTrail.length > 14) shadowTrail.shift();

    for (let t of shadowTrail) {
        ctx.fillStyle = `rgba(30, 0, 0, ${t.alpha})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y, 22, 0, Math.PI * 2);
        ctx.fill();
        t.alpha *= 0.88;
    }

    // Draw Stalker Body & Writhing Limbs
    ctx.save();
    ctx.translate(monster.x, monster.y);
    ctx.strokeStyle = "#1a0000";
    ctx.lineWidth = 4;
    for (let limb = 0; limb < 8; limb++) {
        let limbAngle = (limb * Math.PI / 4) + Math.sin(Date.now() * 0.015 + limb) * 0.4;
        let reach = 34 + Math.sin(Date.now() * 0.02 + limb) * 10;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(limbAngle) * reach, Math.sin(limbAngle) * reach);
        ctx.stroke();
    }

    ctx.fillStyle = "#050000";
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Eyes & Grin
    ctx.fillStyle = "#ff0000";
    ctx.beginPath();
    ctx.arc(-8, -6, 4, 0, Math.PI * 2);
    ctx.arc(8, -6, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-9, -7, 2, 2);
    ctx.fillRect(7, -7, 2, 2);

    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 4, 11, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.restore();

    // Trigger Jumpscare on contact
    if (!isHidden && monster.hitTestObject(player)) {
        jumpscareTimer = 65;
        currentState = 3;
    }

    return distToPlayer;
}