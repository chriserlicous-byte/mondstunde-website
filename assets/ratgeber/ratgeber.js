// Sprachstufen umschalten und vorlesen (Seite „Eine Geschichte, drei Sprachstufen“). Ohne JavaScript stehen alle drei
// Fassungen untereinander. Ton lädt erst beim ersten Tippen.
(function () {
  "use strict";
  document.querySelectorAll(".levels").forEach(function (box) {
    var buttons = Array.from(box.querySelectorAll(".level-tabs button"));
    var players = Array.from(box.querySelectorAll(".player"));

    function show(level) {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.level === level)); });
      players.forEach(function (p) {
        p.hidden = p.dataset.level !== level;
        if (p.hidden) p.querySelector("audio").pause();
      });
    }
    buttons.forEach(function (b) { b.addEventListener("click", function () { show(b.dataset.level); }); });
    box.querySelector(".level-tabs").hidden = false;
    show("1");

    players.forEach(function (player) {
      var audio = player.querySelector("audio"), play = player.querySelector(".play");
      var seek = player.querySelector(".seek"), now = player.querySelector(".now");
      var paragraphs = Array.from(player.querySelectorAll(".story-text p"));
      var starts = paragraphs.map(function (p) { return parseFloat(p.dataset.start); });
      var seeking = false;

      function clock(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
      function progress(s) { now.textContent = clock(s); player.style.setProperty("--progress", (s / seek.max) * 100 + "%"); }
      function mark(time) {
        paragraphs.forEach(function (p, i) {
          p.classList.toggle("reading", time >= starts[i] - 0.2 && (i + 1 === starts.length || time < starts[i + 1] - 0.2));
        });
      }
      function start() { var r = audio.play(); if (r && r.catch) r.catch(function () {}); }

      play.addEventListener("click", function () { if (audio.paused) start(); else audio.pause(); });
      ["play", "pause", "ended"].forEach(function (name) {
        audio.addEventListener(name, function () {
          player.classList.toggle("playing", !audio.paused);
          play.setAttribute("aria-label", audio.paused ? play.dataset.play : play.dataset.pause);
          if (name === "ended") mark(-1);
        });
      });
      audio.addEventListener("timeupdate", function () {
        if (!seeking) { seek.value = audio.currentTime; progress(audio.currentTime); }
        if (!audio.ended) mark(audio.currentTime);
      });
      seek.addEventListener("input", function () { seeking = true; progress(seek.value); });
      seek.addEventListener("change", function () { audio.currentTime = parseFloat(seek.value); seeking = false; });
      paragraphs.forEach(function (p, i) {
        p.addEventListener("click", function () {
          if (window.getSelection && String(window.getSelection())) return;
          audio.currentTime = starts[i] + 0.05;
          if (audio.paused) start();
        });
      });
    });
  });
})();
