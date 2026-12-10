(function () {
  "use strict";

  var $ = function (s, root) { return (root || document).querySelector(s); };
  var $$ = function (s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canHover = window.matchMedia("(hover: hover)").matches;
  var EMAIL = "Medireachcomp@gmail.com";

  $("#year").textContent = new Date().getFullYear();

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  /* Screen-reader announcements for things that only change visually */
  var live = el("div", "sr-only");
  live.setAttribute("role", "status");
  document.body.appendChild(live);
  function announce(message) { live.textContent = ""; setTimeout(function () { live.textContent = message; }, 40); }

  /* ---------- Header, scroll progress & mobile menu ---------- */
  var header = $(".header");
  var menuBtn = $(".menu-btn");
  var nav = $("#nav");
  var progress = $(".progress span");

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  }
  menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !header.contains(e.target)) setMenu(false);
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (item) {
      var unit = item.parentElement.classList.contains("topic") ? item.parentElement : item;
      var index = Array.prototype.indexOf.call(unit.parentElement.children, unit);
      item.style.setProperty("--delay", Math.min(index, 4) * 70 + "ms");
      revealer.observe(item);
    });

    var journey = $(".journey");
    if (journey) {
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) { journey.classList.add("is-drawn"); obs.disconnect(); }
      }, { threshold: 0.25 }).observe(journey);
    }
  } else {
    reveals.forEach(function (item) { item.classList.add("is-visible"); });
    if ($(".journey")) $(".journey").classList.add("is-drawn");
  }

  /* ---------- One scroll handler: header state, progress, parallax, active nav ---------- */
  var navLinks = $$(".nav-links a");
  var indicator = $(".nav-ind");
  var sections = $$("main > section[id]");
  var parallaxItems = reduceMotion ? [] : $$("[data-parallax]");
  var activeHref = null;
  var ticking = false;

  function placeIndicator(link) {
    if (!link) { indicator.classList.remove("is-on"); return; }
    indicator.style.setProperty("--x", link.offsetLeft + 11 + "px");
    indicator.style.setProperty("--w", link.offsetWidth - 22 + "px");
    indicator.classList.add("is-on");
  }

  function setActive(href) {
    if (href === activeHref) return;
    activeHref = href;
    var current = null;
    navLinks.forEach(function (a) {
      var on = a.getAttribute("href") === href;
      if (on) { a.setAttribute("aria-current", "true"); current = a; }
      else a.removeAttribute("aria-current");
    });
    placeIndicator(current);
  }

  function openTopicHref() {
    var open = $(".topic.is-open");
    return open ? "#" + $(".topic-card", open).id : null;
  }

  function update() {
    ticking = false;
    var y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);

    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.parentElement.style.setProperty("--p", max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    progress.style.setProperty("--p", max > 0 ? Math.min(1, y / max).toFixed(4) : 0);

    var probe = header.offsetHeight + 140;
    var found = null;
    sections.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) found = s;
    });
    if (found) {
      var target = found.id === "learn" ? openTopicHref() : (found.dataset.nav || "#" + found.id);
      setActive(target);
    }

    if (window.innerWidth >= 960) {
      parallaxItems.forEach(function (item) {
        var r = item.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
        var offset = (r.top + r.height / 2 - window.innerHeight / 2) * parseFloat(item.dataset.parallax);
        item.style.translate = "0 " + offset.toFixed(1) + "px";
      });
    }
  }
  function requestUpdate() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", function () { var h = activeHref; activeHref = null; setActive(h); requestUpdate(); });
  update();

  /* ---------- Soft glow that follows the pointer on cards ---------- */
  if (!reduceMotion && canHover) {
    $$(".card, .topic-card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
  }

  /* ---------- Service cards: expand for more detail ---------- */
  $$(".service").forEach(function (card) {
    var btn = $(".more-btn", card);
    var more = $(".more", card);
    var label = $("span", btn);
    more.inert = true;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      card.classList.toggle("is-open", open);
      more.inert = !open;
      label.textContent = open ? "Show less" : "Learn more";
    });
  });

  /* ---------- Schools / partners / referrals panels ---------- */
  var topics = $$(".topic");
  topics.forEach(function (topic) { $(".topic-panel", topic).inert = true; });

  function setTopic(topic, open, userAction) {
    var btn = $(".topic-btn", topic);
    var panel = $(".topic-panel", topic);
    if (topic.classList.contains("is-open") === open) return;
    topic.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", String(open));
    panel.inert = !open;
    if (open && userAction) {
      setTimeout(function () {
        var r = panel.getBoundingClientRect();
        var card = $(".topic-card", topic);
        if (r.bottom > window.innerHeight || card.getBoundingClientRect().top < header.offsetHeight) {
          card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        }
      }, 420);
    }
    requestUpdate();
  }

  function showTopic(topic, userAction) {
    topics.forEach(function (t) { if (t !== topic) setTopic(t, false); });
    setTopic(topic, true, userAction);
  }

  topics.forEach(function (topic) {
    $(".topic-btn", topic).addEventListener("click", function () {
      var open = !topic.classList.contains("is-open");
      if (open) showTopic(topic, true); else setTopic(topic, false);
    });
  });

  function topicFromHash(hash) {
    var node = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
    return node && node.classList.contains("topic-card") ? node.closest(".topic") : null;
  }
  $$('a[href^="#"]').forEach(function (a) {
    var topic = topicFromHash(a.getAttribute("href"));
    if (topic) a.addEventListener("click", function () { showTopic(topic, false); });
  });
  window.addEventListener("hashchange", function () { var t = topicFromHash(location.hash); if (t) showTopic(t, false); });
  var initial = topicFromHash(location.hash);
  if (initial) showTopic(initial, false);

  /* ---------- FAQ accordion ---------- */
  $$(".faq").forEach(function (item) {
    var btn = $(".faq-q", item);
    var answer = $(".faq-a", item);
    answer.inert = true;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      item.classList.toggle("is-open", open);
      answer.inert = !open;
    });
  });

  /* ---------- "Where should I start?" guide (nothing is stored or sent) ---------- */
  var guide = $("#guide-app");
  var answers = [];
  var questions = [
    {
      text: "Right now, are you in danger, or thinking about hurting yourself or someone else?",
      options: [["No", "no"], ["Yes", "yes"], ["I’m not sure", "yes"]]
    },
    {
      text: "Lately, how much have your feelings affected school, sleep or relationships?",
      options: [["A little", "low"], ["Quite a bit", "mid"], ["A lot. I can barely manage", "high"]]
    },
    {
      text: "Who would feel easiest to talk to first?",
      options: [["Someone at MediReach", "station"], ["Someone at school", "school"], ["A parent or trusted adult", "adult"], ["I don’t know yet", "unsure"]]
    }
  ];

  function linkButton(label, handler) {
    var b = el("button", "link-btn", label);
    b.type = "button";
    b.addEventListener("click", handler);
    return b;
  }

  function restart() { answers = []; render(true); }

  function render(moveFocus) {
    guide.textContent = "";
    var wrap = el("div", "guide-step");
    var heading;

    if (answers[0] === "yes") {
      heading = el("h4", "", "Please get help now. You deserve support right away.");
      var box = el("div", "crisis");
      box.innerHTML =
        '<p>Call <a href="tel:911">911</a>, or the NCMH Crisis Hotline: <a href="tel:1553">1553</a> (landline), ' +
        '<a href="tel:+639178998727">0917 899 8727</a> or <a href="tel:+639190571553">0919 057 1553</a>.</p>' +
        "<p>Tell an adult near you what’s going on, and stay with them. You don’t have to explain it perfectly.</p>";
      var row = el("div", "guide-links");
      row.appendChild(linkButton("Start over", restart));
      wrap.append(heading, box, row);
    } else if (answers.length < questions.length) {
      var step = answers.length;
      var q = questions[step];
      heading = el("h4", "", q.text);
      var options = el("div", "options");
      q.options.forEach(function (option) {
        var b = el("button", "option", option[0]);
        b.type = "button";
        b.addEventListener("click", function () { answers.push(option[1]); render(true); });
        options.appendChild(b);
      });
      wrap.append(el("p", "guide-progress", "Question " + (step + 1) + " of " + questions.length), heading, options);
      if (step > 0) {
        var back = el("div", "guide-links");
        back.appendChild(linkButton("Back", function () { answers.pop(); render(true); }));
        wrap.appendChild(back);
      }
    } else {
      var results = {
        low: ["A check-in could still help", "You don’t need to wait until things get harder. An initial assessment is a good, low-pressure place to talk."],
        mid: ["It’s a good time to talk to someone", "What you’re going through is affecting daily life. We suggest asking about an assessment this week."],
        high: ["Please reach out soon, today if you can", "You shouldn’t have to manage this on your own. Tell a trusted adult today and ask about an assessment. If you start to feel unsafe, call 911 or 1553."]
      };
      var first = {
        station: "First step: send us a message below.",
        school: "First step: visit your guidance office. They can help you contact MediReach.",
        adult: "First step: try saying, “I’ve been having a hard time. Can you help me get a check-in?”",
        unsure: "That’s okay. Send us a message and we can figure it out together."
      };
      var result = results[answers[1]];
      heading = el("h4", "", result[0]);
      var actions = el("div", "guide-links");
      var cta = el("a", "btn btn-primary", "Contact us ");
      cta.href = "#contact";
      cta.dataset.topicSet = "student";
      cta.insertAdjacentHTML("beforeend", '<svg class="icon" aria-hidden="true"><use href="#i-arrow-right"/></svg>');
      cta.addEventListener("click", function () { setTopicSelect("student"); });
      actions.append(cta, linkButton("Start over", restart));
      wrap.append(heading, el("p", "", result[1]), el("p", "", first[answers[2]]), actions);
    }

    guide.appendChild(wrap);
    if (moveFocus) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  /* ---------- Contact form ---------- */
  var form = $("#contact-form");
  var topicSelect = $("#c-topic");
  var topicNote = $("#topic-note");
  var status = $(".form-status", form);
  var topicLabels = {
    student: "Student",
    school: "School or university representative",
    healthcare: "Hospital, clinic or health professional",
    partner: "Partner or investor",
    other: "Something else"
  };
  var topicNotes = {
    student: "If you’re under 18, a parent or guardian is normally involved. In immediate danger, call 911 or 1553.",
    school: "Tell us your institution and what you’d like to discuss.",
    healthcare: "Tell us about your organization and how you’d like to work together.",
    partner: "Tell us about your organization and how you’d like to work together."
  };

  function setTopicSelect(value) {
    if (!topicLabels[value]) return;
    topicSelect.value = value;
    updateTopicNote();
  }
  function updateTopicNote() {
    var note = topicNotes[topicSelect.value];
    topicNote.hidden = !note;
    if (note) topicNote.textContent = note;
  }
  topicSelect.addEventListener("change", updateTopicNote);
  $$("[data-topic-set]").forEach(function (a) {
    a.addEventListener("click", function () { setTopicSelect(a.dataset.topicSet); });
  });
  updateTopicNote();
  render(false);

  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function problemWith(input) {
    var value = input.value.trim();
    if (input.type === "checkbox") return input.required && !input.checked ? "Please tick this box so we can reply to you." : "";
    if (input.required && !value) return "Please fill in this field.";
    if (input.id === "c-contact") {
      var isPhone = /^\+?[\d\s()-]+$/.test(value) && value.replace(/\D/g, "").length >= 7;
      if (!emailRe.test(value) && !isPhone) return "Enter an email address or a mobile number.";
    }
    if (input.id === "c-message" && value.length < 10) return "Please write a little more so we can help.";
    return "";
  }

  function validate(input) {
    var error = $("#" + input.id + "-error");
    if (!error) return true;
    var message = problemWith(input);
    error.textContent = message;
    if (message) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    var describedBy = [$("#" + input.id + "-help") ? input.id + "-help" : "", message ? error.id : ""].join(" ").trim();
    if (describedBy) input.setAttribute("aria-describedby", describedBy);
    else input.removeAttribute("aria-describedby");
    return !message;
  }

  var fields = $$("input, select, textarea", form);
  fields.forEach(function (input) {
    input.addEventListener("blur", function () { if (input.value.trim() && input.type !== "checkbox") validate(input); });
    input.addEventListener(input.type === "checkbox" ? "change" : "input", function () {
      if (input.getAttribute("aria-invalid") === "true") validate(input);
    });
  });

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var area = el("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;left:-9999px;top:0";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      area.remove();
      ok ? resolve() : reject(new Error("copy failed"));
    });
  }

  function flashCopied(btn, doneLabel) {
    var span = $("span", btn);
    var original = span.textContent;
    btn.classList.add("is-copied");
    span.textContent = doneLabel;
    announce(doneLabel);
    setTimeout(function () { btn.classList.remove("is-copied"); span.textContent = original; }, 2000);
  }

  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyText(btn.dataset.copy).then(function () { flashCopied(btn, "Copied"); }, function () { announce("Copy failed. Please select the address and copy it."); });
    });
  });

  function showStatus(parts, warn) {
    status.hidden = true;
    status.textContent = "";
    parts.forEach(function (p) { status.appendChild(p); });
    status.classList.toggle("is-warn", Boolean(warn));
    void status.offsetWidth; /* restart the entrance animation */
    status.hidden = false;
    status.focus();
  }

  function buildMessage(data) {
    return "Name: " + data.name + "\nI am a: " + topicLabels[data.topic] + "\nReply to: " + data.contact + "\n\n" + data.message;
  }

  function actionButton(label, handler) {
    var b = el("button", "btn btn-outline btn-sm", "");
    b.type = "button";
    b.appendChild(el("span", "", label));
    b.addEventListener("click", handler);
    return b;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.hidden = true;

    var invalid = fields.filter(function (input) { return !validate(input); });
    if (invalid.length) { invalid[0].focus(); return; }

    var data = {};
    new FormData(form).forEach(function (value, key) { data[key] = String(value).trim(); });
    var endpoint = (window.MEDIREACH_CONFIG || {}).formEndpoint;
    var button = $('[type="submit"]', form);
    var urgent = data.topic === "student" ? " If you need help now, call 911 or 1553." : "";

    button.classList.add("is-loading");
    button.disabled = true;

    if (endpoint) {
      fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
        .then(function (response) {
          if (!response.ok) throw new Error("HTTP " + response.status);
          form.reset();
          updateTopicNote();
          showStatus([el("p", "", "Thank you. Your message has been sent." + urgent)], false);
        })
        .catch(function () {
          showStatus([el("p", "", "Sorry, your message could not be sent. Please try again or email " + EMAIL + "." + urgent)], true);
        })
        .finally(function () { button.classList.remove("is-loading"); button.disabled = false; });
      return;
    }

    /* No form service connected: prepare an email to the one official address */
    var subject = "MediReach inquiry: " + topicLabels[data.topic];
    var body = buildMessage(data);
    var href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

    setTimeout(function () {
      var opener = el("a");
      opener.href = href;
      document.body.appendChild(opener);
      opener.click();
      opener.remove();

      var fallback = el("a", "btn btn-outline btn-sm", "Open in email app");
      fallback.href = href;
      var copyBtn = actionButton("Copy message", function () {
        copyText("To: " + EMAIL + "\nSubject: " + subject + "\n\n" + body).then(function () { flashCopied(copyBtn, "Copied"); }, function () { announce("Copy failed."); });
      });
      var actions = el("div", "status-actions");
      actions.append(fallback, copyBtn);
      showStatus([
        el("p", "", "Your email app should now open with your message ready. Nothing is sent until you press Send there."),
        el("p", "", "Nothing happened? Use the buttons below, or email " + EMAIL + " yourself." + urgent),
        actions
      ], false);
      button.classList.remove("is-loading");
      button.disabled = false;
    }, reduceMotion ? 0 : 450);
  });
})();
