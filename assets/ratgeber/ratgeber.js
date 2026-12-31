// Sprachstufen umschalten und vorlesen (Seite „Eine Geschichte, drei Sprachstufen“). Ohne JavaScript stehen alle drei
// Fassungen untereinander. Ton lädt erst beim ersten Tippen. Darunter: der Name des Kindes in fertigen Geschichten.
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

// Name des Kindes in die Geschichten einsetzen. Alles passiert auf dieser Seite: Der Name wird nicht gespeichert, nicht
// gesendet und steht nicht in der Adresse.
(function () {
  "use strict";
  document.querySelectorAll(".name-story").forEach(function (box) {
    var sample = box.dataset.sample;
    var form = box.querySelector(".name-form"), input = form.querySelector("input"), status = box.querySelector(".name-status");
    var buttons = Array.from(box.querySelectorAll(".level-tabs button")), stories = Array.from(box.querySelectorAll(".player"));
    var children = Array.from(box.querySelectorAll(".child")), friends = Array.from(box.querySelectorAll(".friend"));

    // Nur Buchstaben, Leerzeichen, Bindestrich, Apostroph und Punkt; klein oder ganz groß getippte Namen bekommen große Anfänge.
    function clean(text) {
      var name = text.normalize("NFC").replace(/['‘`´]/g, "’").replace(/[^\p{L}\p{M} ’.-]/gu, "").replace(/\s+/g, " ").replace(/^[\s’.-]+|[\s’.-]+$/g, "");
      if (name.length > 2 && name === name.toLocaleUpperCase()) name = name.toLocaleLowerCase();
      if (name === name.toLocaleLowerCase()) name = name.replace(/(^|[ .-])(\p{L})/gu, function (m, before, letter) { return before + letter.toLocaleUpperCase(); });
      return name;
    }
    // Grober Klang eines Namens: Rike und Rieke, Matz und Mats, Jonny und Joni gelten als gleich.
    function sound(name) {
      return name.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ph/g, "f").replace(/ck|c/g, "k").replace(/tz|z/g, "ts")
        .replace(/ie|y/g, "i").replace(/([aeiou])h/g, "$1").replace(/(.)\1+/g, "$1");
    }
    // Heißt das Kind (auch mit einem Teil des Doppelnamens) wie eine Figur, bekommt die Figur ihren Ersatznamen.
    function write() {
      var name = clean(input.value) || sample, parts = name.split(/[ -]+/).map(sound);
      children.forEach(function (el) { el.textContent = name; });
      friends.forEach(function (el) {
        var friend = parts.includes(sound(el.dataset.name)) ? el.dataset.other : el.dataset.name;
        el.textContent = friend + ("s" in el.dataset ? "’s" : "");
      });
    }
    function current() { return stories.find(function (s) { return !s.hidden; }); }
    function announce() { status.textContent = box.dataset.status.replace("{title}", current().querySelector("h3").textContent); }
    function show(id) {
      buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.story === id)); });
      stories.forEach(function (s) { s.hidden = s.dataset.story !== id; });
    }

    buttons.forEach(function (b) { b.addEventListener("click", function () { show(b.dataset.story); announce(); }); });
    input.addEventListener("input", write);
    input.addEventListener("change", announce);
    form.addEventListener("submit", function (e) { e.preventDefault(); input.blur(); current().scrollIntoView({ behavior: "smooth", block: "start" }); });
    var print = box.querySelector(".print");
    print.addEventListener("click", function () { window.print(); });
    print.hidden = false;
    form.hidden = false;
    box.querySelector(".name-bar").hidden = false;
    write();
    show("1");
  });
})();
