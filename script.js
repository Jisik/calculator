const screenValue = document.querySelector("output");
const expression = document.querySelector("#expression");
const historyButton = document.querySelector("#history");
const records = document.querySelector("#records");
const list = document.querySelector("ol");
const calculator = document.querySelector("#calculator");

// 입력 중에는 소수점과 끝자리 0을 보존하기 위해 문자열로 저장합니다.
let entry = "0";
let first = null;
let operator = "";
let phase = "input"; // input, waiting, result, error

function reset() {
  entry = "0";
  first = null;
  operator = "";
  phase = "input";
  expression.textContent = "";
}

function render() {
  screenValue.textContent = entry;
  let size = 60;
  screenValue.style.fontSize = size + "px";
  while (screenValue.scrollWidth > screenValue.clientWidth && size > 16) {
    size -= 2;
    screenValue.style.fontSize = size + "px";
  }
}

function calculate() {
  const second = Number(entry);
  let result;
  switch (operator) {
    case "+": result = first + second; break;
    case "−": result = first - second; break;
    case "×": result = first * second; break;
    case "÷": result = first / second; break;
  }
  expression.textContent = first + " " + operator + " " + entry + " =";
  if (!Number.isFinite(result)) {
    entry = second === 0 && operator === "÷" ? "0으로 나눌 수 없습니다" : "계산 범위를 초과했습니다";
    phase = "error";
    return;
  }

  // 0.1 + 0.2 같은 계산에서 생기는 작은 반올림 오차를 줄입니다.
  entry = String(Number(result.toPrecision(15)));
  phase = "result";
  operator = "";
  const row = document.createElement("li");
  row.textContent = expression.textContent;
  const value = document.createElement("strong");
  value.textContent = entry;
  row.append(value);
  list.prepend(row);
}

function input(key) {
  if (key === "AC") return reset();
  if (/^[0-9.]$/.test(key)) {
    if (phase === "result" || phase === "error") reset();
    if (phase === "waiting") entry = "0";
    phase = "input";
    if (key === ".") {
      if (!entry.includes(".")) entry += ".";
    } else if (entry.replace(/[-.]/g, "").length < 15) {
      entry = entry.replace(/^(-?)0$/, "$1") + key;
    }
    return;
  }
  if (phase === "error") return;
  if (key === "%") {
    entry = String(Number(entry) / 100);
    return;
  }
  if (key === "Backspace") {
    if (phase === "result") return reset();
    if (phase === "input") {
      entry = entry.slice(0, -1);
      if (!entry || entry === "-") entry = "0";
    }
  } else if (key === "±") {
    if (phase === "waiting") entry = "0";
    if (phase === "result") expression.textContent = "";
    else phase = "input";
    entry = entry.startsWith("-") ? entry.slice(1) : "-" + entry;
  } else if (key === "=") {
    if (operator && phase === "input") calculate();
  } else if (["+", "−", "×", "÷"].includes(key)) {
    // 연산자를 연달아 누르면 마지막에 선택한 연산자를 사용합니다.
    if (operator && phase === "input") calculate();
    if (phase === "error") return;
    first = Number(entry);
    operator = key;
    phase = "waiting";
    expression.textContent = first + " " + operator;
  }
}

function press(key) {
  input(key);
  render();
}

document.querySelector(".keys").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (button) press(button.dataset.key || button.textContent);
});

historyButton.addEventListener("click", () => {
  records.hidden = !records.hidden;
  calculator.hidden = !records.hidden;
  historyButton.setAttribute("aria-expanded", String(!records.hidden));
  if (records.hidden) render();
});

document.addEventListener("keydown", event => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  if (!records.hidden) {
    if (event.key === "Escape") historyButton.click();
    return;
  }
  const shortcuts = { Enter: "=", Escape: "AC", "*": "×", "/": "÷", "-": "−" };
  const key = shortcuts[event.key] || event.key;
  if (/^[0-9.+−×÷=%]$/.test(key) || key === "AC" || key === "Backspace") {
    event.preventDefault();
    press(key);
  }
});
window.addEventListener("resize", () => {
  if (records.hidden) render();
});
render();