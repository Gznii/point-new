const canvas = document.getElementById('plot');
const ctx = canvas.getContext('2d');
const checkBtn = document.getElementById('check-btn');
const messageDiv = document.getElementById('message');

const size = 500;
const axisMin = 0;
const axisMax = 10;
const gridStep = 1;
const dotRadius = 10;

let dot = { x: 0, y: 0 };
let dragging = false;
let offset = { x: 0, y: 0 };
let target = randomTarget();

function toCanvasCoords(x, y) {
	// Map (0,0) bottom-left, (10,10) top-right
	return {
		x: (x - axisMin) / (axisMax - axisMin) * size,
		y: size - (y - axisMin) / (axisMax - axisMin) * size
	};
}

function toPlotCoords(x, y) {
	return {
		x: axisMin + x / size * (axisMax - axisMin),
		y: axisMin + (size - y) / size * (axisMax - axisMin)
	};
}

function drawPlot() {
	ctx.clearRect(0, 0, size, size);
	// Draw grid lines and labels
	ctx.strokeStyle = '#eee';
	ctx.fillStyle = '#333';
	ctx.font = '12px Arial';
	for (let i = axisMin; i <= axisMax; i += gridStep) {
		let c = toCanvasCoords(i, axisMin);
		// Vertical grid lines
		ctx.beginPath();
		ctx.moveTo(c.x, 0);
		ctx.lineTo(c.x, size);
		ctx.stroke();
		// x-axis labels
		ctx.fillText(i, c.x - 6, size - 6);
		// Horizontal grid lines
		c = toCanvasCoords(axisMin, i);
		ctx.beginPath();
		ctx.moveTo(0, c.y);
		ctx.lineTo(size, c.y);
		ctx.stroke();
		// y-axis labels
		if (i !== 0) ctx.fillText(i, 2, c.y + 4);
	}
	// Draw axes
	ctx.strokeStyle = '#333';
	ctx.lineWidth = 2;
	// x-axis
	ctx.beginPath();
	ctx.moveTo(0, size);
	ctx.lineTo(size, size);
	ctx.stroke();
	// y-axis
	ctx.beginPath();
	ctx.moveTo(0, 0);
	ctx.lineTo(0, size);
	ctx.stroke();
	ctx.lineWidth = 1;
	// Draw target point
	let t = toCanvasCoords(target.x, target.y);
	ctx.fillStyle = 'red';
	ctx.beginPath();
	ctx.arc(t.x, t.y, dotRadius, 0, 2 * Math.PI);
	ctx.fill();
	ctx.font = '14px Arial';
	ctx.fillText(`Target (${target.x}, ${target.y})`, t.x + 12, t.y - 12);
	// Draw draggable dot
	let d = toCanvasCoords(dot.x, dot.y);
	ctx.fillStyle = 'blue';
	ctx.beginPath();
	ctx.arc(d.x, d.y, dotRadius, 0, 2 * Math.PI);
	ctx.fill();
	ctx.strokeStyle = '#222';
	ctx.stroke();
}

drawPlot();

canvas.addEventListener('mousedown', (e) => {
	let rect = canvas.getBoundingClientRect();
	let mx = e.clientX - rect.left;
	let my = e.clientY - rect.top;
	let d = toCanvasCoords(dot.x, dot.y);
	if (Math.hypot(mx - d.x, my - d.y) < dotRadius + 2) {
		dragging = true;
		offset.x = mx - d.x;
		offset.y = my - d.y;
	}
});

canvas.addEventListener('mousemove', (e) => {
	if (!dragging) return;
	let rect = canvas.getBoundingClientRect();
	let mx = e.clientX - rect.left - offset.x;
	let my = e.clientY - rect.top - offset.y;
	let plot = toPlotCoords(mx, my);
	// Clamp to bounds and round to nearest integer
	dot.x = Math.max(axisMin, Math.min(axisMax, Math.round(plot.x)));
	dot.y = Math.max(axisMin, Math.min(axisMax, Math.round(plot.y)));
	drawPlot();
});

canvas.addEventListener('mouseup', () => {
	dragging = false;
});
canvas.addEventListener('mouseleave', () => {
	dragging = false;
});

function randomTarget() {
	return {
		x: Math.floor(Math.random() * 11),
		y: Math.floor(Math.random() * 11)
	};
}

checkBtn.addEventListener('click', () => {
	if (dot.x === target.x && dot.y === target.y) {
		messageDiv.textContent = 'Correct! Resetting...';
		setTimeout(() => {
			dot = { x: 0, y: 0 };
			target = randomTarget();
			messageDiv.textContent = '';
			drawPlot();
		}, 1200);
	} else {
		messageDiv.textContent = 'Try again!';
	}
});
