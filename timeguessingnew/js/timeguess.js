"use strict";

let currentAudio = null;
let soundStart = new Audio("./sound/start.mp3");
let soundStop = new Audio("./sound/stop1.mp3");
let soundStop2 = new Audio("./sound/stop2.mp3");
let soundReset = new Audio("./sound/reset.mp3");

const timer = document.getElementById("timer");
const btn_start = document.getElementById("btn_start");
const btn_stop = document.getElementById("btn_stop");
const btn_reset = document.getElementById("btn_reset");

let startTime; // Startボタンクリック時の時刻
let timeoutid; // ID
let stopTime = 0; // Stopまでの経過時間

const targetText = document.getElementById("targetText");
let targetSeconds = 10; // 目標秒数(初期値10)

// ボタンを"初期"状態とする
setButtonStateInitial();

// 目標秒数を入力させる
function askTarget() {
  const input = prompt("何秒を目標にしますか", targetSeconds);
  const n = Number(input);
  // キャンセル(null)や不正な値のときは前の値のまま
  if (input !== null && n > 0) {
    targetSeconds = n;
  }
  targetText.textContent = targetSeconds;
}
askTarget(); // ページを開いた時に表示

////////////////////////
// Startボタンクリック
////////////////////////
btn_start.addEventListener(
  "click",
  function () {
    soundControl(soundStart);
    // ボタンをタイマー"動作中"状態とする
    setButtonStateRunning();
    startTime = Date.now();
    countUp();
  },
  false
);

////////////////////////
// Stopボタンクリック
////////////////////////
btn_stop.addEventListener(
  "click",
  function () {
    soundControl(soundStop);
    // タイマーを"停止中"状態とする

    setButtonStateStopped();
    clearTimeout(timeoutid); //setTimeout()でセットしたタイマーを解除する際に使用
    stopTime = Date.now() - startTime;
    if (
      stopTime >= targetSeconds * 1000 &&
      stopTime < (targetSeconds + 1) * 1000
    ) {
      document.body.style.backgroundImage = "url('img/fireworks.gif')";
      document.body.style.backgroundSize = "cover";
      document.body.style.backgroundRepeat = "no-repeat";
      document.body.style.backgroundPosition = "center center";
      document.body.style.backgroundColor = "rgba(0, 0, 0, 0)";
      soundControl(soundStop2);
    } else {
      soundControl(soundStop);
    }
  },
  false
);

////////////////////////
// Resetボタンクリック
////////////////////////
btn_reset.addEventListener("click", function () {
  // ボタンを"初期"状態とする
  soundControl(soundReset);
  setButtonStateInitial();
  timer.textContent = "00:00.000";
  stopTime = 0;
  document.body.style.backgroundImage = "";
  document.body.style.backgroundColor = "";
  askTarget();
});

function countUp() {
  const d = new Date(Date.now() - startTime + stopTime);
  /* padStart()で２桁固定表示とする */
  const m = String(d.getMinutes()).padStart(2, "0");
  const s = String(d.getSeconds()).padStart(2, "0");
  const ms = String(d.getMilliseconds()).padStart(3, "0");
  /* 描画 */
  timer.textContent = `${m}:${s}.${ms}`;

  timeoutid = setTimeout(() => {
    //再帰呼び出し
    countUp();
  }, 10);
}

// 初期 または Reset後
function setButtonStateInitial() {
  btn_start.classList.remove("js-inactive");
  btn_stop.classList.add("js-inactive");
  btn_reset.classList.add("js-inactive");
  btn_start.classList.remove("js-unclickable");
  btn_stop.classList.add("js-unclickable");
  btn_reset.classList.add("js-unclickable");
}

// 状態:タイマー動作中
function setButtonStateRunning() {
  timer.classList.add("timer-fontColor_hidden"); //時間を見えなくする
  btn_start.classList.add("js-inactive"); // 非活性
  btn_stop.classList.remove("js-inactive"); // 活性
  btn_reset.classList.add("js-inactive"); // 非活性
  btn_start.classList.add("js-unclickable");
  btn_stop.classList.remove("js-unclickable");
  btn_reset.classList.add("js-unclickable");
}

// 状態:タイマー停止中
function setButtonStateStopped() {
  timer.classList.remove("timer-fontColor_hidden"); //時間を見えるようにする
  timer.classList.add("timer_appear"); //時間をゆっくり表示
  btn_start.classList.add("js-inactive"); // 非活性
  btn_stop.classList.add("js-inactive"); // 非活性
  btn_reset.classList.remove("js-inactive"); // 活性
  btn_start.classList.add("js-unclickable");
  btn_stop.classList.add("js-unclickable");
  btn_reset.classList.remove("js-unclickable");
}

function soundControl(w_sound) {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  w_sound.play();
  currentAudio = w_sound;
}
