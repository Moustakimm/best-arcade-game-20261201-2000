// Keyboard + mouse input, kept apart from the simulation: the world only
// ever reads `axis` (-1..1), `mouseX` and the edge-triggered `pressed` set.
export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  let mouseX = null;
  let mouseActive = false;

  function keyOf(e) {
    return e.code;
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    if (!e.repeat) pressed.add(keyOf(e));
    keys.add(keyOf(e));
  });
  window.addEventListener('keyup', (e) => keys.delete(keyOf(e)));
  window.addEventListener('blur', () => {
    keys.clear();
    mouseActive = false;
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouseActive = true;
  });
  canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouseActive = true;
    pressed.add('Mouse');
  });

  return {
    // -1 left, +1 right, 0 still; mouse steering overrides keys while moving.
    axis() {
      let a = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) a -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) a += 1;
      return a;
    },
    mouseX: () => (mouseActive ? mouseX : null),
    wasPressed(code) {
      return pressed.has(code);
    },
    endFrame() {
      pressed.clear();
    },
  };
}
