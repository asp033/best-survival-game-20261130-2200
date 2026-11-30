// Lanternwood 输入：键盘状态、鼠标位置（屏幕坐标转世界坐标）、点击队列。
// 点击只记录一次，由主循环在每帧开头消费，避免一帧多次触发。

const keysDown = {};
const mouse = {
  sx: 0, sy: 0,       // 画布内屏幕坐标
  wx: 0, wy: 0,       // 世界坐标
  moved: false,       // 鼠标是否移动过（未移动时建造虚影留在预设位置）
  clicked: false,     // 本帧有一次点击待消费
  clickX: 0, clickY: 0,
  rightClicked: false,
};

function setupInput(canvas) {
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    keysDown[k] = true;
    initAudio();
  });
  window.addEventListener('keyup', (e) => {
    keysDown[e.key.toLowerCase()] = false;
  });
  window.addEventListener('blur', () => {
    for (const k in keysDown) keysDown[k] = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    mouse.moved = true;
    const rect = canvas.getBoundingClientRect();
    mouse.sx = (e.clientX - rect.left) * (LW_CONFIG.VIEW_W / rect.width);
    mouse.sy = (e.clientY - rect.top) * (LW_CONFIG.VIEW_H / rect.height);
    updateMouseWorld();
  });
  canvas.addEventListener('mousedown', (e) => {
    initAudio();
    mouse.moved = true;
    const rect = canvas.getBoundingClientRect();
    mouse.sx = (e.clientX - rect.left) * (LW_CONFIG.VIEW_W / rect.width);
    mouse.sy = (e.clientY - rect.top) * (LW_CONFIG.VIEW_H / rect.height);
    updateMouseWorld();
    if (e.button === 0) {
      mouse.clicked = true;
      mouse.clickX = mouse.wx;
      mouse.clickY = mouse.wy;
    } else if (e.button === 2) {
      mouse.rightClicked = true;
    }
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}

function updateMouseWorld() {
  mouse.wx = G.camera.x + mouse.sx + G.shakeX;
  mouse.wy = G.camera.y + mouse.sy + G.shakeY;
}

function keyPressed(k) {
  return !!keysDown[k];
}

function consumeClick() {
  if (!mouse.clicked) return null;
  mouse.clicked = false;
  return { x: mouse.clickX, y: mouse.clickY };
}

function consumeRightClick() {
  if (!mouse.rightClicked) return false;
  mouse.rightClicked = false;
  return true;
}

// 边缘触发的按键：只在按下那一帧返回 true（由主循环每帧调用）。
const prevKeys = {};
function keyEdge(k) {
  const now = !!keysDown[k];
  const was = !!prevKeys[k];
  prevKeys[k] = now;
  return now && !was;
}
