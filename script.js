// What this script does, in order:
//   1. Header turns solid after the hero
//   2. Hero slideshow (Agra, Jaipur, Kerala) with buttons to choose one
//   3. Text effects: headline words rise, place names build letter by letter
//   4. Reveal things as they scroll into view
//   5. Parallax on the hero and the full-width photos
//   6. Departures board: letters flip into place
//   7. Journey tracker: a plane moves along a ten-day line as you scroll

(function () {
  var root = document.documentElement;
  var motionOn = root.classList.contains("motion-on"); // decided by the script in <head>
  var reduceMotion = !motionOn;                         // "calm" mode: show the finished page

  function all(selector) {
    return Array.prototype.slice.call(document.querySelectorAll(selector));
  }

  // 1. Header
  var header = document.querySelector(".site-header");
  var hero = document.querySelector(".hero");

  function updateHeader() {
    var limit = hero.offsetHeight - header.offsetHeight - 20;
    header.classList.toggle("is-solid", window.scrollY > limit);
  }

  // 2. Hero slideshow
  var slides = all(".slide");
  var tabs = all(".hero__tab");
  var current = 0;
  var timer = null;

  function show(n) {
    current = n;
    slides.forEach(function (s, i) { s.classList.toggle("is-active", i === n); });
    tabs.forEach(function (t, i) {
      t.classList.toggle("is-active", i === n);
      t.setAttribute("aria-pressed", i === n ? "true" : "false");
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      clearInterval(timer); // once someone picks a photo, stop changing it
      show(i);
    });
  });

  if (!reduceMotion) {
    timer = setInterval(function () { show((current + 1) % slides.length); }, 6500);
  }

  // 3. Text effects
  // 3a. Headline: wrap each word so it can rise into place
  var h1 = document.querySelector("h1");
  var headline = h1.textContent.trim();
  h1.setAttribute("aria-label", headline);
  h1.textContent = "";
  headline.split(" ").forEach(function (word, i) {
    var outer = document.createElement("span");
    var inner = document.createElement("span");
    outer.className = "w";
    outer.setAttribute("aria-hidden", "true");
    inner.textContent = word;
    inner.style.setProperty("--i", i);
    outer.appendChild(inner);
    h1.appendChild(outer);
    h1.appendChild(document.createTextNode(" "));
  });
  h1.classList.add("is-split");

  // 4b. Place names: wrap each letter
  all("[data-letters]").forEach(function (el) {
    var word = el.textContent.trim();
    el.setAttribute("aria-label", word);
    el.textContent = "";
    word.split("").forEach(function (letter, i) {
      var span = document.createElement("span");
      span.className = "ch";
      span.setAttribute("aria-hidden", "true");
      span.textContent = letter;
      span.style.setProperty("--i", i);
      el.appendChild(span);
    });
  });

  // number the season bars so they can grow one after another
  all(".seasons__row").forEach(function (row, r) {
    Array.prototype.forEach.call(row.children, function (cell, i) {
      cell.style.setProperty("--i", i + r * 12);
    });
  });

  // 5. Scroll reveal
  var revealTargets = all("[data-reveal], .band, [data-board]");

  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        if (entry.target.hasAttribute("data-board")) startFlaps();
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
    revealTargets.forEach(function (el) { revealObserver.observe(el); });
  } else {
    // very old browsers: just show everything
    revealTargets.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // 7. Departures board
  var CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  var flaps = []; // { span, finalChar, flips }

  all(".flapword").forEach(function (word) {
    var text = word.getAttribute("data-flap");
    var cells = document.createElement("span");
    cells.className = "flapword__cells";
    cells.setAttribute("aria-hidden", "true");

    text.split("").forEach(function (ch, i) {
      var span = document.createElement("span");
      span.className = ch === " " ? "flap flap--space" : "flap";
      span.textContent = ch === " " ? "\u00a0" : ch;
      cells.appendChild(span);
      if (ch !== " ") flaps.push({ span: span, finalChar: ch, flips: 0, index: i });
    });
    word.appendChild(cells);
  });

  function startFlaps() {
    if (reduceMotion) return; // letters are already showing the final text

    flaps.forEach(function (f) {
      f.flips = 8 + f.index * 3 + Math.floor(Math.random() * 6);
    });

    var tick = setInterval(function () {
      var busy = false;
      flaps.forEach(function (f) {
        if (f.flips > 0) {
          f.flips -= 1;
          f.span.textContent = f.flips === 0 ? f.finalChar : CHARS.charAt(Math.floor(Math.random() * CHARS.length));
          busy = true;
        }
      });
      if (!busy) clearInterval(tick);
    }, 55);
  }

  // 6 and 8 both react to scrolling, so they share one animation frame
  var heroSlides = document.querySelector(".hero__slides");
  var bands = all(".band");
  var chapters = [
    { el: document.getElementById("agra"), start: 0, days: 2, name: "Agra" },
    { el: document.getElementById("jaipur"), start: 2, days: 3, name: "Jaipur" },
    { el: document.getElementById("kerala"), start: 5, days: 5, name: "Kerala" }
  ];
  var when = document.getElementById("when");
  var tracker = document.querySelector(".tracker");
  var trackerLine = tracker.querySelector(".tracker__line");
  var trackerDay = tracker.querySelector(".tracker__day");
  var trackerPlace = tracker.querySelector(".tracker__place");

  function parallax() {
    if (reduceMotion) return;
    var y = window.scrollY;
    var h = window.innerHeight;

    if (y < h) heroSlides.style.transform = "translate3d(0," + (y * 0.25).toFixed(1) + "px,0)";

    bands.forEach(function (band) {
      var r = band.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return; // off screen, skip
      var shift = (r.top + r.height / 2 - h / 2) * -0.06;
      band.querySelector(".band__img").style.transform =
        "translate3d(0," + shift.toFixed(1) + "px,0) scale(1.25)";
    });
  }

  function updateTracker() {
    var h = window.innerHeight;
    var mid = h * 0.5;

    var first = chapters[0].el.getBoundingClientRect();
    var last = chapters[2].el.getBoundingClientRect();

    // only show it from the first stop until the final tip
    var show = first.top < h * 0.6 && when.getBoundingClientRect().top > h * 0.6;
    tracker.classList.toggle("is-on", show);
    if (!show) return;
    var daysDone = 0; // 0 to 10
    var place = "Agra";
    var dayLabel = "Day 1 of 10";

    if (mid >= last.bottom) {
      daysDone = 10;
      place = "Kerala";
      dayLabel = "Day 10 of 10";
    } else if (mid >= first.top) {
      chapters.forEach(function (c) {
        var r = c.el.getBoundingClientRect();
        if (mid >= r.top && mid < r.bottom) {
          daysDone = c.start + ((mid - r.top) / r.height) * c.days;
          place = c.name;
        }
      });
      dayLabel = "Day " + Math.min(10, Math.floor(daysDone) + 1) + " of 10";
    }

    trackerLine.style.setProperty("--p", (daysDone / 10).toFixed(3));
    trackerDay.textContent = dayLabel;
    trackerPlace.textContent = place;
  }

  var queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(function () {
      queued = false;
      updateHeader();
      parallax();
      updateTracker();
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
})();
