// Calculator state
let current = "0";        // number being typed
let previous = null;      // first operand
let operator = null;      // + - * /
let justEvaluated = false;

const resultEl = document.getElementById("result");
const exprEl = document.getElementById("expression");
const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷" };

function format(numStr) {
  if (numStr === "Error") return numStr;
  const [int, dec] = numStr.split(".");
  const n = Number(int);
  const intFormatted = isNaN(n) ? int : n.toLocaleString("en-IN");
  return dec !== undefined ? `${intFormatted}.${dec}` : intFormatted;
}

function updateDisplay() {
  resultEl.textContent = format(current);
  resultEl.classList.toggle("small", current.length > 10);
  resultEl.classList.toggle("error", current === "Error");
  exprEl.textContent = previous !== null && operator
    ? `${format(previous)} ${symbols[operator]}`
    : "";
  document.querySelectorAll(".key.op").forEach(k =>
    k.classList.toggle("active", k.dataset.op === operator && current === "0" && previous !== null));
}

function compute(a, b, op) {
  a = parseFloat(a); b = parseFloat(b);
  let r;
  switch (op) {
    case "+": r = a + b; break;
    case "-": r = a - b; break;
    case "*": r = a * b; break;
    case "/": if (b === 0) return "Error"; r = a / b; break;
  }
  // Remove floating point noise like 0.1 + 0.2 = 0.30000000000000004
  return String(parseFloat(r.toPrecision(12)));
}

function inputNumber(n) {
  if (current === "Error" || justEvaluated) { current = "0"; justEvaluated = false; }
  if (n === "." && current.includes(".")) return;
  if (current.replace("-", "").replace(".", "").length >= 15) return;
  current = current === "0" && n !== "." ? n : current + n;
  updateDisplay();
}

function chooseOperator(op) {
  if (current === "Error") return;
  if (previous !== null && operator && !justEvaluated && current !== "0") {
    current = compute(previous, current, operator);
    if (current === "Error") { previous = null; operator = null; updateDisplay(); return; }
  }
  previous = current;
  operator = op;
  current = "0";
  justEvaluated = false;
  updateDisplay();
}

function equals() {
  if (operator === null || previous === null) return;
  const expr = `${format(previous)} ${symbols[operator]} ${format(current)} =`;
  current = compute(previous, current, operator);
  previous = null; operator = null; justEvaluated = true;
  updateDisplay();
  exprEl.textContent = expr;
}

function clearAll() { current = "0"; previous = null; operator = null; justEvaluated = false; updateDisplay(); }

function deleteLast() {
  if (justEvaluated || current === "Error") { clearAll(); return; }
  current = current.length > 1 ? current.slice(0, -1) : "0";
  if (current === "-") current = "0";
  updateDisplay();
}

function percent() {
  if (current === "Error") return;
  current = String(parseFloat((parseFloat(current) / 100).toPrecision(12)));
  updateDisplay();
}

function toggleSign() {
  if (current === "0" || current === "Error") return;
  current = current.startsWith("-") ? current.slice(1) : "-" + current;
  updateDisplay();
}

// Button clicks
document.querySelector(".keys").addEventListener("click", e => {
  const key = e.target.closest(".key");
  if (!key) return;
  if (key.dataset.num) inputNumber(key.dataset.num);
  else if (key.dataset.op) chooseOperator(key.dataset.op);
  else ({ clear: clearAll, delete: deleteLast, percent, sign: toggleSign, equals })[key.dataset.action]();
});

// Keyboard support (bonus)
function flash(selector) {
  const btn = document.querySelector(selector);
  if (!btn) return;
  btn.classList.add("pressed");
  setTimeout(() => btn.classList.remove("pressed"), 120);
}

document.addEventListener("keydown", e => {
  const k = e.key;
  if (/^[0-9.]$/.test(k)) { inputNumber(k); flash(`[data-num="${k}"]`); }
  else if (["+", "-", "*", "/"].includes(k)) { e.preventDefault(); chooseOperator(k); flash(`[data-op="${k}"]`); }
  else if (k === "Enter" || k === "=") { e.preventDefault(); equals(); flash('[data-action="equals"]'); }
  else if (k === "Backspace") { deleteLast(); flash('[data-action="delete"]'); }
  else if (k === "Escape" || k.toLowerCase() === "c") { clearAll(); flash('[data-action="clear"]'); }
  else if (k === "%") { percent(); flash('[data-action="percent"]'); }
});

// Light / dark theme
document.getElementById("themeToggle").addEventListener("click", () => document.body.classList.toggle("light"));

updateDisplay();
