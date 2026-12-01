// Hero demo: a small week (7 AM – 7 PM) that paints its time blocks in once,
// then lets visitors drag down a day to shade their own block.
(function () {
  const grid = document.getElementById("demo");
  if (!grid) return;

  const START = 7;   // first hour shown
  const END = 19;    // last hour shown
  const DAYS = [["Mon", 2], ["Tue", 3], ["Wed", 4], ["Thu", 5], ["Fri", 6]];
  const COLORS = ["#e5484d", "#8e4ec6", "#12a5b0", "#f2a93b", "#22a06b", "#4f7cff"];
  const hourPx = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hour")) * 2;

  // Blocks per weekday index: [startHour, endHour, color, label]
  const BLOCKS = {
    all: [[9, 17, "#4f7cff", "Work"], [12, 13, "#f2a93b", "Lunch"]],
    deep: [[9, 11.5, "#22a06b", "Deep work"]],
    gym: [[7, 8, "#e5484d", "Gym"]]
  };
  const EVENTS = [[1, 10, 10.75, "Team sync"], [3, 14, 15, "1:1 with Sam", "green"], [4, 15.5, 16.5, "Demo"]];

  const hours = grid.querySelector(".demo-hours");
  for (let h = START + 1; h < END; h++) {
    const s = document.createElement("span");
    s.textContent = (h % 12 || 12) + (h < 12 ? " AM" : " PM");
    s.dataset.h = h;
    hours.append(s);
  }

  const cols = DAYS.map(([name, date], i) => {
    const head = document.createElement("div");
    head.className = "demo-head";
    head.style.gridColumn = i + 2;
    head.dataset.day = i;
    head.innerHTML = `${name}<b>${date}</b>`;
    grid.append(head);

    const col = document.createElement("div");
    col.className = "demo-col";
    col.style.gridColumn = i + 2;
    col.dataset.day = i;
    grid.append(col);
    return col;
  });

  let order = 0;
  function addBlock(col, a, b, color, label, animate = true) {
    const el = document.createElement("div");
    el.className = "block";
    el.style.setProperty("--c", color);
    el.style.setProperty("--i", animate ? order++ : 0);
    const lbl = document.createElement("span");
    lbl.textContent = label;
    el.append(lbl);
    col.append(el);
    place(el, a, b);
    return el;
  }
  function place(el, a, b) {
    el.dataset.a = a;
    el.dataset.b = b;
    el.style.top = (a - START) * hourPx() + "px";
    el.style.height = (b - a) * hourPx() + "px";
  }

  cols.forEach((col, i) => {
    if (i === 0 || i === 2 || i === 4) BLOCKS.gym.forEach((b) => addBlock(col, ...b));
    BLOCKS.all.forEach((b) => addBlock(col, ...b));
    if (i < 4) BLOCKS.deep.forEach((b) => addBlock(col, ...b));
  });
  EVENTS.forEach(([day, a, b, title, cls]) => {
    const ev = document.createElement("div");
    ev.className = "event" + (cls ? " " + cls : "");
    ev.textContent = title;
    cols[day].append(ev);
    place(ev, a, b);
  });

  function layout() {
    const px = hourPx();
    cols.forEach((c) => (c.style.height = (END - START) * px + "px"));
    hours.style.height = (END - START) * px + "px";
    hours.querySelectorAll("span").forEach((s) => (s.style.top = (s.dataset.h - START) * px + "px"));
    grid.querySelectorAll(".block, .event").forEach((el) => place(el, +el.dataset.a, +el.dataset.b));
  }
  layout();
  addEventListener("resize", layout);
  grid.classList.add("painting");

  // Drag to shade
  let drag = null;
  let colorIndex = 0;
  const hourAt = (col, y) => {
    const h = START + (y - col.getBoundingClientRect().top) / hourPx();
    return Math.min(END, Math.max(START, Math.round(h * 2) / 2));
  };
  cols.forEach((col) => {
    col.addEventListener("pointerdown", (e) => {
      if (e.target !== col) return;
      grid.classList.remove("painting");
      try { col.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
      const a = hourAt(col, e.clientY);
      const color = COLORS[colorIndex++ % COLORS.length];
      drag = { col, a, el: addBlock(col, a, Math.min(a + 0.5, END), color, "Your block", false) };
    });
    col.addEventListener("pointermove", (e) => {
      if (!drag || drag.col !== col) return;
      const h = hourAt(col, e.clientY);
      const a = Math.min(drag.a, h);
      const b = Math.max(drag.a + 0.5, h, a + 0.5);
      place(drag.el, a, Math.min(b, END));
    });
    col.addEventListener("pointerup", () => (drag = null));
  });
})();
