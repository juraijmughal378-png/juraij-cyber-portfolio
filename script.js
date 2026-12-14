// Dr4g0n J portfolio — Three.js hero + GSAP scroll choreography + 3D tilt cards
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Certificates (real files from the GitHub profile repo) ---------- */
  var CERT_BASE = "https://raw.githubusercontent.com/juraijmughal378-png/juraijmughal378-png/main/";
  var certs = [
    ["Cyberster Plus.png", "Cyberster Plus Elite Cohort"],
    ["ISC2.png", "ISC2 Candidate"],
    ["CPA.png", "CPA"],
    ["Red Team Leader.png", "Red Team Leader"],
    ["Ethical Hacking.png", "Ethical Hacking"],
    ["Forensics.png", "Digital Forensics"],
    ["Modern AI.png", "Modern AI"],
    ["Investigation.png", "Investigation"],
    ["Penetration Lab.png", "Penetration Lab"],
    ["Biohacking Essential.jpg", "Biohacking Essential"],
    ["SQL Injection.jpeg", "SQL Injection"],
    ["Workshop.jpeg", "Workshop"]
  ];
  var grid = document.getElementById("certGrid");
  certs.forEach(function (c) {
    var fig = document.createElement("figure");
    fig.className = "cert tilt reveal";
    fig.innerHTML = '<img loading="lazy" alt="' + c[1] + ' certificate" src="' +
      CERT_BASE + encodeURI(c[0]) + '"><figcaption>' + c[1] + "</figcaption>";
    grid.appendChild(fig);
  });

  /* ---------- Three.js: interactive 3D Earth globe (gold, hacker theme) ---------- */
  try {
    var canvas = document.getElementById("bg3d");
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
    camera.position.z = 9.5;

    var globe = new THREE.Group();
    var R = 3.05;
    globe.position.set(0, 0.15, -1.2);
    scene.add(globe);

    // dark core sphere + gold wireframe shell
    globe.add(new THREE.Mesh(
      new THREE.SphereGeometry(R * 0.985, 48, 48),
      new THREE.MeshStandardMaterial({ color: 0x0d0a04, metalness: 0.4, roughness: 0.85 })
    ));
    globe.add(new THREE.Mesh(
      new THREE.SphereGeometry(R, 36, 24),
      new THREE.MeshBasicMaterial({ color: 0xd4af37, wireframe: true, transparent: true, opacity: 0.16 })
    ));

    function latLng(lat, lng, r) {
      var phi = (90 - lat) * Math.PI / 180, th = (lng + 180) * Math.PI / 180;
      return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
    }

    // dotted landmass feel: fibonacci points, denser glow near "cities"
    var cities = [
      [34.37, 73.47], [33.72, 73.04], [24.86, 67.0], [51.5, -0.12], [40.71, -74.0],
      [37.77, -122.42], [25.2, 55.27], [1.35, 103.82], [35.68, 139.69], [52.52, 13.4],
      [-33.87, 151.21], [19.08, 72.88], [55.75, 37.62], [-23.55, -46.63], [30.04, 31.24]
    ];
    var dotPos = [], dotCol = [], gold = new THREE.Color(0xd4af37), bright = new THREE.Color(0xffd700);
    var NPTS = 2600, GA = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < NPTS; i++) {
      var y = 1 - (i / (NPTS - 1)) * 2, rad = Math.sqrt(1 - y * y), th2 = GA * i;
      var p = new THREE.Vector3(Math.cos(th2) * rad, y, Math.sin(th2) * rad).multiplyScalar(R * 1.005);
      dotPos.push(p.x, p.y, p.z);
      var near = 0;
      for (var c = 0; c < cities.length; c++) {
        var cp = latLng(cities[c][0], cities[c][1], R);
        near = Math.max(near, 1 - p.distanceTo(cp) / (R * 1.15));
      }
      var col = gold.clone().lerp(bright, Math.max(0, near));
      dotCol.push(col.r, col.g, col.b);
    }
    var dgeo = new THREE.BufferGeometry();
    dgeo.setAttribute("position", new THREE.Float32BufferAttribute(dotPos, 3));
    dgeo.setAttribute("color", new THREE.Float32BufferAttribute(dotCol, 3));
    globe.add(new THREE.Points(dgeo, new THREE.PointsMaterial({ size: 0.032, vertexColors: true, transparent: true, opacity: 0.9 })));

    // glowing city markers with pulse rings
    var markers = [];
    cities.forEach(function (c, idx) {
      var m = new THREE.Mesh(
        new THREE.SphereGeometry(idx === 0 ? 0.055 : 0.038, 12, 12),
        new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xffffff : 0xffd700 })
      );
      m.position.copy(latLng(c[0], c[1], R * 1.02));
      globe.add(m); markers.push(m);
    });

    // animated arcs from Muzaffarabad (home) to the world
    var arcs = [];
    cities.slice(1).forEach(function (c) {
      var a = latLng(cities[0][0], cities[0][1], R * 1.02);
      var b = latLng(c[0], c[1], R * 1.02);
      var mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(R * (1.25 + a.distanceTo(b) / R * 0.22));
      var curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      var pts = curve.getPoints(64);
      var geo = new THREE.BufferGeometry().setFromPoints(pts);
      var line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.55 }));
      globe.add(line);
      var pulse = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      globe.add(pulse);
      arcs.push({ curve: curve, pulse: pulse, off: Math.random() });
    });

    // ambient particle field
    var N = 1100, pos = new Float32Array(N * 3);
    for (var j = 0; j < N; j++) {
      pos[j * 3] = (Math.random() - 0.5) * 26;
      pos[j * 3 + 1] = (Math.random() - 0.5) * 16;
      pos[j * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    var pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var points = new THREE.Points(pgeo, new THREE.PointsMaterial({ color: 0xd4af37, size: 0.03, transparent: true, opacity: 0.65 }));
    scene.add(points);

    scene.add(new THREE.AmbientLight(0x665522, 1.6));
    var key = new THREE.PointLight(0xffd700, 2.2, 40); key.position.set(6, 5, 6); scene.add(key);
    var fill = new THREE.PointLight(0x88aaff, 0.6, 40); fill.position.set(-7, -4, 4); scene.add(fill);

    // drag to rotate the globe
    var dragging = false, px = 0, py = 0, vx = 0.0035, vy = 0, rotX = 0.32, rotY = -1.15;
    canvas.style.pointerEvents = "auto";
    addEventListener("pointerdown", function (e) { if (window.scrollY < innerHeight * 0.85 && !e.target.closest("a,button,.nav")) { dragging = true; px = e.clientX; py = e.clientY; } });
    addEventListener("pointermove", function (e) {
      if (!dragging) return;
      vx = (e.clientX - px) * 0.00045; vy = (e.clientY - py) * 0.00045;
      rotY += vx * 8; rotX += vy * 8;
      rotX = Math.max(-1.1, Math.min(1.1, rotX));
      px = e.clientX; py = e.clientY;
    });
    addEventListener("pointerup", function () { dragging = false; });

    var scrollY = 0;
    addEventListener("scroll", function () {
      scrollY = window.scrollY;
      var hud = document.getElementById("hud");
      if (hud) hud.style.opacity = Math.max(0, 1 - scrollY / (innerHeight * 0.55));
    }, { passive: true });

    function resize() {
      renderer.setSize(innerWidth, innerHeight);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      globe.position.x = 0;
      globe.position.y = innerWidth < 760 ? 1.4 : 0.15;
    }
    addEventListener("resize", resize); resize();

    var t = 0;
    (function loop() {
      requestAnimationFrame(loop);
      t += reduced ? 0 : 0.016;
      if (!dragging) rotY += 0.0035;
      globe.rotation.y = rotY;
      globe.rotation.x = rotX;
      arcs.forEach(function (a) {
        var u = (t * 0.14 + a.off) % 1;
        a.pulse.position.copy(a.curve.getPoint(u));
        var s = 0.6 + Math.sin(u * Math.PI) * 0.9;
        a.pulse.scale.set(s, s, s);
      });
      markers.forEach(function (m, i) {
        var s = 1 + Math.sin(t * 2.4 + i * 1.3) * 0.35;
        m.scale.set(s, s, s);
      });
      points.rotation.y = t * 0.012;
      camera.position.y += (-scrollY * 0.0011 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    })();
  } catch (e) { /* WebGL unavailable: page stays fully readable without it */ }

  /* ---------- GSAP scroll reveals ---------- */
  if (window.gsap && window.ScrollTrigger && !reduced) {
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll(".reveal").forEach(function (el) {
      gsap.to(el, {
        opacity: 1, y: 0, rotateX: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.style.opacity = 1; el.style.transform = "none";
    });
  }

  /* ---------- Animated counters ---------- */
  document.querySelectorAll(".num").forEach(function (el) {
    var target = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || "0", 10);
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      var start = performance.now();
      (function tick(now) {
        var p = Math.min((now - start) / 1600, 1);
        var v = target * (1 - Math.pow(1 - p, 3));
        el.textContent = dec ? v.toFixed(dec) : Math.round(v).toLocaleString("en-US");
        if (p < 1) requestAnimationFrame(tick);
      })(start);
    }, { threshold: 0.4 });
    io.observe(el);
  });

  /* ---------- 3D tilt on cards ---------- */
  if (!reduced && matchMedia("(pointer:fine)").matches) {
    document.querySelectorAll(".tilt").forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "rotateY(" + (x * 14) + "deg) rotateX(" + (-y * 14) + "deg) translateZ(6px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transition = "transform .5s ease";
        el.style.transform = "";
        setTimeout(function () { el.style.transition = ""; }, 500);
      });
    });
  }
})();

/* ---------- Gemini-reviewed upgrade: scramble, roles, terminal, tabs ---------- */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CHARS = "!<>-_\/[]{}=+*^?#01";

  function scramble(el, finalText, dur) {
    if (reduced) { el.textContent = finalText; return; }
    var start = performance.now();
    (function frame(now) {
      var p = Math.min((now - start) / dur, 1);
      var out = "";
      for (var i = 0; i < finalText.length; i++) {
        out += (i / finalText.length < p || finalText[i] === " ")
          ? finalText[i] : CHARS[Math.floor(Math.random() * CHARS.length)];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(frame);
    })(start);
  }

  var roles = ["WEB APP PENTESTER", "BUG BOUNTY HUNTER", "API SECURITY TESTER",
               "DIGITAL FORENSICS", "TOOL BUILDER — GO", "DR4G0N J"];
  var roleEl = document.getElementById("roleRotator"), ri = 0;
  if (roleEl) setInterval(function () {
    ri = (ri + 1) % roles.length;
    scramble(roleEl, roles[ri], 650);
  }, 2600);

  document.querySelectorAll(".card h3").forEach(function (h) {
    h.addEventListener("pointerenter", function () { scramble(h, h.textContent, 500); });
  });

  var term = document.getElementById("proofTerminal");
  if (term) {
    var lines = [
      ["dim", "$ b0la-hunt3r replay --owner alice --as bob --controls"],
      ["", "[canary] marker planted for alice (hash 9f2c…a41b)"],
      ["", "[replay] GET /api/orders/{id}  as bob → 200"],
      ["", "[oracle] alice canary found in bob response @ $.note"],
      ["", "[control] reflection check: clean · public baseline: clean"],
      ["", "[replay] second clean run → CONFIRMED again"],
      ["goldline", "[verdict] CONFIRMED BOLA — evidence pack written ✓"]
    ];
    var li = 0, started = false;
    function typeLine() {
      if (li >= lines.length) return;
      var span = document.createElement("span");
      if (lines[li][0]) span.className = lines[li][0];
      term.appendChild(span);
      var text = lines[li][1], ci = 0;
      var iv = setInterval(function () {
        span.textContent = text.slice(0, ++ci);
        if (ci >= text.length) {
          clearInterval(iv);
          term.appendChild(document.createTextNode("\n"));
          li++; setTimeout(typeLine, 260);
        }
      }, reduced ? 0 : 14);
    }
    new IntersectionObserver(function (e, obs) {
      if (e[0].isIntersecting && !started) { started = true; typeLine(); obs.disconnect(); }
    }, { threshold: 0.35 }).observe(term);
  }

  var domains = [
    ["Web & API Security", "OWASP Top 10 testing with proof, not just signals.",
     ["BOLA / IDOR", "SQL Injection", "XSS", "CSRF", "JWT Attacks", "GraphQL", "Mass Assignment", "Burp Suite"]],
    ["Recon & OSINT", "Attack-surface mapping before the first request is fired.",
     ["Subdomain Enum", "CVE Intel", "Nmap", "Recon Toolkit", "OSINT", "Fingerprinting"]],
    ["Forensics & PCAP", "Evidence-grade analysis of disks, Android and network captures.",
     ["Autopsy", "NetworkMiner", "JADX", "Wireshark", "PCAP Analysis", "MITM Detection"]],
    ["Tool Building", "Security tools engineered like products: tests, coverage, docs.",
     ["Go", "Python", "CLI Design", "Fuzzing", "SARIF Reports", "GitHub Actions"]],
    ["Reporting", "Findings a client can act on: evidence, impact, exact fix.",
     ["Fix Recommendations", "CVSS", "Evidence Packs", "Responsible Disclosure", "HTML/PDF Reports"]]
  ];
  var tabsEl = document.getElementById("skillTabs"), panel = document.getElementById("skillPanel");
  if (tabsEl && panel) {
    domains.forEach(function (d, i) {
      var b = document.createElement("button");
      b.className = "tab" + (i === 0 ? " active" : "");
      b.textContent = d[0];
      b.addEventListener("click", function () {
        tabsEl.querySelectorAll(".tab").forEach(function (t) { t.classList.remove("active"); });
        b.classList.add("active");
        render(i);
      });
      tabsEl.appendChild(b);
    });
    function render(i) {
      panel.innerHTML = "<h3>" + domains[i][0] + "</h3><p>" + domains[i][1] + "</p>" +
        '<div class="chips">' + domains[i][2].map(function (c) {
          return '<span class="chip">' + c + "</span>";
        }).join("") + "</div>";
      scramble(panel.querySelector("h3"), domains[i][0], 450);
    }
    render(0);
  }
})();
