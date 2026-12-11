"use strict";

/*******************************************************/
/* メッセージボックス：背景画像をランダムに選ぶ          */
/*******************************************************/
const BG_IMAGES = [
  "img/bg_sakura.jpg",
  "img/bg_daisy.jpg",
  "img/bg_gingham.jpg",
  "img/bg_butterfly.jpg",
  "img/bg_bow.jpg",
  "img/bg_doodle.jpg",
];
let lastBg = -1;
function randomBg() {
  let n;
  do {
    n = Math.floor(Math.random() * BG_IMAGES.length);
  } while (n === lastBg); // 同じ画像が続けて出ないようにする
  lastBg = n;
  return "url(" + BG_IMAGES[n] + ") center / cover no-repeat";
}

// Swal.fire のラッパー：背景画像をランダムに設定し、種類に合わせた音を鳴らす
function msg(opts) {
  if (opts.type === "success") {
    // 削除が完了したとき（削除ステップ）は trash.mp3、それ以外（保存など）は success.mp3
    if (String(opts.html).indexOf("削除") !== -1) playSound("trash");
    else playSound("success");
  }
  else if (opts.type === "error") {
    // エラーのときは、ボタンのクリック音を止めて error.mp3 だけ鳴らす
    stopSound("click");
    stopSound("trash");
    stopSound("bell");
    playSound("error");
  }
  else if (opts.type === "question") playSound("confirm");
  return Swal.fire(Object.assign({ background: randomBg() }, opts));
}

/*******************************************************/
/* 効果音（自分で用意した mp3 を使う）                  */
/*   保存ボタン      → bell.mp3                         */
/*   その他のボタン  → click.mp3                        */
/*   削除の確認ステップ（確認ボックス）→ confirm.mp3    */
/*   削除の完了ステップ（削除しました）→ trash.mp3      */
/*   メッセージボックス：成功→success.mp3               */
/*                       エラー→error.mp3               */
/*                       確認→confirm.mp3               */
/*******************************************************/
const SOUND_FILES = {
  click: new Audio("sound/click.mp3"),
  trash: new Audio("sound/trash.mp3"),
  bell: new Audio("sound/bell.mp3"),
  success: new Audio("sound/success.mp3"),
  error: new Audio("sound/error.mp3"),
  confirm: new Audio("sound/confirm.mp3"),
};
function playSound(name) {
  const a = SOUND_FILES[name];
  if (!a) return;
  a.currentTime = 0; // 連続クリックでも最初から鳴らす
  a.play().catch(function () {
    // 再生できなくてもアプリは動かす
  });
}

function stopSound(name) {
  const a = SOUND_FILES[name];
  if (!a) return;
  a.pause();
  a.currentTime = 0;
}

// 第3引数 true：ボタン自身の処理より先にクリック音を鳴らす（エラー時に止められるようにするため）
document.addEventListener("click", function (e) {
  if (e.target.closest("#save")) {
    playSound("bell");
  } else if (e.target.closest("#del, #allClear, .trash")) {
    // 削除系は、ボタンを押した時点では鳴らさない（確認ボックスの confirm.mp3 だけ鳴らす）
  } else if (
    e.target.closest(
      "button, input[type='submit'], input[type='button']"
    )
  ) {
    playSound("click");
  }
}, true);

window.addEventListener(
  "DOMContentLoaded",
  function () {
    //1.localStorageが使えるか
    if (typeof localStorage === "undefined") {
      msg({
        title: "Memo app",
        html: "このブラウザはLocal Storage機能が実装されていません",
        type: "error",
        allowOutsideClick: false,
      });
      return;
    } else {
      viewStorage();
      saveLocalStorage();
      delLocalStorage();
      allClearLocalStorage();
      selectTable();
    }
  },
  false
);

// 2.localStorageへの保存（ほぞん）
function saveLocalStorage() {
  const save = document.getElementById("save");

  save.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      const key = document.getElementById("textKey").value;
      const value = document.getElementById("textMemo").value;

      // 値の入力チェック
      if (key == "" || value == "") {
        msg({
          title: "Memo app", //タイトルをここに設定
          html: "Key、Memoはいずれも必須です。", //メッセージ内容をここに設定
          type: "error", //ダイアログにアイコンを表示したい場合に設定する引数 warning,error,success,info,question
          allowOutsideClick: false, //枠外クリックは許可しない
        });
        return;
      } else {
        let w_msg =
          "LocalStorageに\n「" + key + " " + value + "」\nを保存（save）しますか？";
        msg({
          title: "Memo app",
          html: w_msg,
          type: "question",
          showCancelButton: true, // キャンセルボタンの表示
        }).then(function (result) {
          //確認ダイアログで「OK」を押されたとき、保存する
          if (result.value === true) {
            localStorage.setItem(key, value);
            viewStorage(); //localStorageからのデータの取得とテーブルへ表示
            let w_msg =
              "LocalStorageに" + key + " " + value + "を保存（ほぞん）しました。";
            msg({
              title: "Memo app",
              html: w_msg,
              type: "success",
              allowOutsideClick: false,
            });
            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false
  );
}

// 3.localStorageから選択されている行を削除（さくじょ）
function delLocalStorage() {
  const del = document.getElementById("del");

  del.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      const chkbox1 = document.getElementsByName("chkbox1");
      const table1 = document.getElementById("table1");
      let w_cnt = 0; //選択されているチェックボックスの数が返却される
      w_cnt = selectCheckBox("del"); // テーブルからデータ選択

      if (w_cnt >= 1) {
        let w_msg =
          "LocalStorageから選択されている" + w_cnt + "件を削除（delete）しますか？";
        msg({
          title: "Memo app",
          html: w_msg,
          type: "question",
          showCancelButton: true,
        }).then(function (result) {
          //確認ダイアログで「OK」を押されたとき、削除する
          if (result.value) {
            for (let i = 0; i < chkbox1.length; i++) {
              if (chkbox1[i].checked) {
                localStorage.removeItem(
                  table1.rows[i + 1].cells[1].firstChild.data
                );
              }
            }
            viewStorage(); //localStorageからのデータの取得とテーブルへ表示
            let w_msg = "LocalStorageから" + w_cnt + "件を削除（delete）しました。";
            msg({
              title: "Memo app",
              html: w_msg,
              type: "success",
              allowOutsideClick: false,
            });
            document.getElementById("textKey").value = "";
            document.getElementById("textMemo").value = "";
          }
        });
      }
    },
    false
  );

  // version-up5 add-str
  // 親要素table1にイベントリスナーを登録し、子要素（ごみ箱アイコン）のクリックをキャッチする（イベントの委任）
  const table1 = document.getElementById("table1");
  table1.addEventListener("click", (e) => {
    if (e.target.classList.contains("trash") === true) {
      const tr = e.target.parentNode.parentNode; // img → td → tr
      const w_key = tr.cells[1].textContent; // 該当行のkey
      const w_memo = tr.cells[2].textContent; // 該当行のmemo

      const w_msg =
        "LocalStorageから「" + w_key + " " + w_memo + "」を削除しますか？";
      msg({
        title: "Memo app",
        html: w_msg,
        type: "question",
        showCancelButton: true,
      }).then(function (result) {
        if (result.value) {
          localStorage.removeItem(w_key);
          viewStorage(); // localStorageからのデータの取得とテーブルへ表示
          const w_msg2 =
            "LocalStorageから" + w_key + " " + w_memo + "を削除（delete）しました！";
          msg({
            title: "Memo app",
            html: w_msg2,
            type: "success",
            allowOutsideClick: false,
          });
          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";
        }
      });
    }
  });
  // version-up5 add-end
}

// 4.localStorageからすべて削除（さくじょ）
function allClearLocalStorage() {
  const allClear = document.getElementById("allClear");
  allClear.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      let w_msg =
        "LocalStorageのデータをすべて削除（all clear）します。\nよろしいですか？";
      msg({
        title: "Memo app",
        html: w_msg,
        type: "question",
        showCancelButton: true,
      }).then(function (result) {
        if (result.value) {
          localStorage.clear();
          viewStorage(); //localStorageからのデータの取得とテーブルへ表示
          let w_msg = "LocalStorageのデータをすべて削除（all clear）しました。";
          msg({
            title: "Memo app",
            html: w_msg,
            type: "success",
            allowOutsideClick: false,
          });
          document.getElementById("textKey").value = "";
          document.getElementById("textMemo").value = "";
        }
      });
    },
    false
  );
}

// 5.データ選択（せんたく）
function selectTable() {
  const select = document.getElementById("select");
  select.addEventListener(
    "click",
    function (e) {
      e.preventDefault();
      selectCheckBox("select"); // テーブルからデータ選択
    },
    false
  );
}

// テーブルからデータ選択（せんたく）
function selectCheckBox(mode) {
  let w_cnt = 0; //選択されているチェックボックスの数
  const chkbox1 = document.getElementsByName("chkbox1");
  const table1 = document.getElementById("table1");
  let w_textKey = ""; // work
  let w_textMemo = ""; // work

  for (let i = 0; i < chkbox1.length; i++) {
    if (chkbox1[i].checked) {
      if (w_cnt === 0) {
        //最初にチェックされている行をワークに退避
        w_textKey = table1.rows[i + 1].cells[1].firstChild.data;
        w_textMemo = table1.rows[i + 1].cells[2].firstChild.data;
      }
      w_cnt++; //選択されているチェックボックスの数をカウント
    }
  }
  document.getElementById("textKey").value = w_textKey;
  document.getElementById("textMemo").value = w_textMemo;

  if (mode === "select") {
    if (w_cnt === 1) {
      return w_cnt;
    } else {
      msg({
        title: "Memo app",
        html: "１つ選択（select）してください。",
        type: "error",
        allowOutsideClick: false,
      });
    }
  }

  if (mode === "del") {
    if (w_cnt >= 1) {
      return w_cnt;
    } else {
      msg({
        title: "Memo app",
        html: "１つ以上選択（select）してください。",
        type: "error",
        allowOutsideClick: false,
      });
    }
  }
}

//localStorage からのデータの取得とテーブルへ表示
function viewStorage() {
  const list = document.getElementById("list");
  while (list.rows[0]) list.deleteRow(0);

  for (let i = 0; i < localStorage.length; i++) {
    let w_key = localStorage.key(i);

    let tr = document.createElement("tr");
    let td1 = document.createElement("td");
    let td2 = document.createElement("td");
    let td3 = document.createElement("td");
    let td4 = document.createElement("td"); // version-up5 A

    list.appendChild(tr);
    tr.appendChild(td1);
    tr.appendChild(td2);
    tr.appendChild(td3);
    tr.appendChild(td4); // version-up5 B

    td1.innerHTML = "<input name = 'chkbox1' type = 'checkbox'>";
    td2.innerHTML = w_key;
    td3.innerHTML = localStorage.getItem(w_key);
    td4.innerHTML = "<img src='img/trash_icon.png' class='trash'>"; // version-up5 C
  }
  // jQueryのplugin tablesorterを使ってテーブルのソート
  // sortList: 引数1...最初からソートしておく列を指定、引数2...0…昇順,1…降順
  $("#table1").tablesorter({
    sortList: [[1, 0]],
  });

  $("#table1").trigger("update");
}
