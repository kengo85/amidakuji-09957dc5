// あみだくじゲーム
let playerCount = 4;
let lineCount = 6;
let amidaData = [];
let canvas, ctx;
let canvasWidth, canvasHeight;
let topMargin = 70;
let bottomMargin = 70;
let sideMargin = 60;
let colSpacing;
let rowSpacing;
let isAnimating = false;
let defaultResults = ['大吉', 'アタリ', 'ハズレ', 'おまけ', '豪華賞', 'ラッキー', '残念', 'MVP'];
let traceResults = {};

window.onload = function() {
    canvas = document.getElementById('amidaCanvas');
    ctx = canvas.getContext('2d');
    updateResultInputs();
    generateAmida();
};

window.addEventListener('resize', function() {
    if (amidaData.length > 0) {
        drawAmida();
    }
});

function changeCount(delta) {
    playerCount = Math.max(2, Math.min(8, playerCount + delta));
    document.getElementById('playerCount').textContent = playerCount;
    updateResultInputs();
    generateAmida();
}

function changeLines(delta) {
    lineCount = Math.max(2, Math.min(12, lineCount + delta));
    document.getElementById('lineCount').textContent = lineCount;
    generateAmida();
}

function updateResultInputs() {
    const container = document.getElementById('resultInputs');
    container.innerHTML = '';
    for (let i = 0; i < playerCount; i++) {
        const input = document.createElement('input');
        input.type = 'text';
        input.placeholder = '結果' + (i + 1);
        input.value = defaultResults[i] || '結果' + (i + 1);
        input.id = 'result_' + i;
        container.appendChild(input);
    }
}

function getResults() {
    let results = [];
    for (let i = 0; i < playerCount; i++) {
        const input = document.getElementById('result_' + i);
        results.push(input ? input.value : '結果' + (i + 1));
    }
    return results;
}

function generateAmida() {
    traceResults = {};
    document.getElementById('resultDisplay').innerHTML = '';
    document.getElementById('resultDisplay').className = 'result-display';
    isAnimating = false;

    // Generate horizontal lines data
    amidaData = [];
    for (let row = 0; row < lineCount; row++) {
        let rowData = [];
        let lastHad = false;
        for (let col = 0; col < playerCount - 1; col++) {
            // Avoid adjacent horizontal lines
            if (!lastHad && Math.random() < 0.45) {
                rowData.push(true);
                lastHad = true;
            } else {
                rowData.push(false);
                lastHad = false;
            }
        }
        amidaData.push(rowData);
    }

    // Ensure at least some lines exist
    let hasAny = amidaData.some(row => row.some(v => v));
    if (!hasAny) {
        let rr = Math.floor(Math.random() * lineCount);
        let rc = Math.floor(Math.random() * (playerCount - 1));
        amidaData[rr][rc] = true;
    }

    drawAmida();
}

function drawAmida() {
    const wrapper = canvas.parentElement;
    const maxW = Math.min(800, wrapper.clientWidth - 20);
    canvasWidth = maxW;
    canvasHeight = Math.max(400, lineCount * 55 + topMargin + bottomMargin);

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;

    colSpacing = (canvasWidth - sideMargin * 2) / (playerCount - 1);
    rowSpacing = (canvasHeight - topMargin - bottomMargin) / (lineCount + 1);

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Draw vertical lines
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < playerCount; i++) {
        let x = sideMargin + i * colSpacing;
        ctx.beginPath();
        ctx.moveTo(x, topMargin);
        ctx.lineTo(x, canvasHeight - bottomMargin);
        ctx.stroke();
    }

    // Draw horizontal lines
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    for (let row = 0; row < lineCount; row++) {
        let y = topMargin + (row + 1) * rowSpacing;
        for (let col = 0; col < playerCount - 1; col++) {
            if (amidaData[row][col]) {
                let x1 = sideMargin + col * colSpacing;
                let x2 = sideMargin + (col + 1) * colSpacing;
                ctx.beginPath();
                ctx.moveTo(x1, y);
                ctx.lineTo(x2, y);
                ctx.stroke();
            }
        }
    }

    // Draw top labels (player numbers)
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < playerCount; i++) {
        let x = sideMargin + i * colSpacing;

        // Circle background
        ctx.fillStyle = 'rgba(249, 212, 35, 0.9)';
        ctx.beginPath();
        ctx.arc(x, topMargin - 20, 18, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#1a1a2e';
        ctx.fillText((i + 1), x, topMargin - 14);
    }

    // Draw bottom labels (hidden results)
    let results = getResults();
    ctx.font = 'bold 14px sans-serif';
    for (let i = 0; i < playerCount; i++) {
        let x = sideMargin + i * colSpacing;

        if (traceResults[i] !== undefined) {
            // Show result
            ctx.fillStyle = 'rgba(102, 126, 234, 0.9)';
            roundRect(ctx, x - 40, canvasHeight - bottomMargin + 10, 80, 32, 8);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.fillText(results[traceResults[i]], x, canvasHeight - bottomMargin + 31);
        } else {
            // Hidden
            ctx.fillStyle = 'rgba(255,255,255,0.15)';
            roundRect(ctx, x - 40, canvasHeight - bottomMargin + 10, 80, 32, 8);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fillText('？？？', x, canvasHeight - bottomMargin + 31);
        }
    }
}

function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function traceAmida(startCol) {
    let col = startCol;
    let path = [];
    let x = sideMargin + col * colSpacing;
    let y = topMargin;
    path.push({ x, y });

    for (let row = 0; row < lineCount; row++) {
        let nextY = topMargin + (row + 1) * rowSpacing;

        // Move down to the row
        path.push({ x: sideMargin + col * colSpacing, y: nextY });

        // Check horizontal lines
        if (col > 0 && amidaData[row][col - 1]) {
            col--;
            path.push({ x: sideMargin + col * colSpacing, y: nextY });
        } else if (col < playerCount - 1 && amidaData[row][col]) {
            col++;
            path.push({ x: sideMargin + col * colSpacing, y: nextY });
        }
    }

    // Move to bottom
    path.push({ x: sideMargin + col * colSpacing, y: canvasHeight - bottomMargin });

    return { endCol: col, path: path };
}

function animateTrace(startCol) {
    if (isAnimating) return;
    isAnimating = true;

    const result = traceAmida(startCol);
    const path = result.path;
    const colors = ['#ff4e50', '#f9d423', '#00e5ff', '#76ff03', '#e040fb', '#ff6e40', '#18ffff', '#ffff00'];
    const color = colors[startCol % colors.length];

    let currentSegment = 0;
    let progress = 0;
    const speed = 0.04;

    function animate() {
        drawAmida();

        // Draw traced path up to current point
        ctx.strokeStyle = color;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = color;
        ctx.shadowBlur = 15;

        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);

        for (let i = 1; i <= currentSegment; i++) {
            ctx.lineTo(path[i].x, path[i].y);
        }

        if (currentSegment < path.length - 1) {
            let from = path[currentSegment];
            let to = path[currentSegment + 1];
            let cx = from.x + (to.x - from.x) * progress;
            let cy = from.y + (to.y - from.y) * progress;
            ctx.lineTo(cx, cy);

            // Draw ball
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(cx, cy, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(cx - 2, cy - 2, 3, 0, Math.PI * 2);
            ctx.fill();

            progress += speed;
            if (progress >= 1) {
                progress = 0;
                currentSegment++;
            }

            requestAnimationFrame(animate);
        } else {
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Show result at the end
            traceResults[startCol] = result.endCol;
            drawAmida();

            // Draw final path again on top
            ctx.strokeStyle = color;
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            ctx.shadowColor = color;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(path[0].x, path[0].y);
            for (let i = 1; i < path.length; i++) {
                ctx.lineTo(path[i].x, path[i].y);
            }
            ctx.stroke();
            ctx.shadowBlur = 0;

            let results = getResults();
            let display = document.getElementById('resultDisplay');
            display.className = 'result-display show';
            display.innerHTML = '🎉 プレイヤー <strong style="color:' + color + '">' + (startCol + 1) + '</strong> → <strong style="color:#f9d423">' + results[result.endCol] + '</strong> 🎉';

            isAnimating = false;
        }
    }

    animate();
}

// Canvas click handler
canvas.addEventListener('click', function(e) {
    if (isAnimating) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * (canvas.height / rect.height);

    // Check if clicked near a top label
    if (clickY < topMargin + 20) {
        for (let i = 0; i < playerCount; i++) {
            let x = sideMargin + i * colSpacing;
            if (Math.abs(clickX - x) < colSpacing / 2) {
                animateTrace(i);
                return;
            }
        }
    }
});

function revealAll() {
    if (isAnimating) return;

    let results = getResults();
    traceResults = {};

    for (let i = 0; i < playerCount; i++) {
        let result = traceAmida(i);
        traceResults[i] = result.endCol;
    }

    drawAmida();

    // Draw all paths
    const colors = ['#ff4e50', '#f9d423', '#00e5ff', '#76ff03', '#e040fb', '#ff6e40', '#18ffff', '#ffff00'];
    for (let i = 0; i < playerCount; i++) {
        let result = traceAmida(i);
        let color = colors[i % colors.length];

        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(result.path[0].x, result.path[0].y);
        for (let j = 1; j < result.path.length; j++) {
            ctx.lineTo(result.path[j].x, result.path[j].y);
        }
        ctx.stroke();
    }
    ctx.globalAlpha = 1;

    let display = document.getElementById('resultDisplay');
    display.className = 'result-display show';
    let html = '📋 全結果：';
    for (let i = 0; i < playerCount; i++) {
        let result = traceAmida(i);
        let color = colors[i % colors.length];
        html += '<span style="color:' + color + ';margin:0 8px;"><strong>' + (i + 1) + '</strong>→' + results[result.endCol] + '</span>';
    }
    display.innerHTML = html;
}

function resetGame() {
    traceResults = {};
    isAnimating = false;
    document.getElementById('resultDisplay').innerHTML = '';
    document.getElementById('resultDisplay').className = 'result-display';
    generateAmida();
}
