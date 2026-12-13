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

  /* ---------- Three.js: gold wireframe dragon-orb + particle field ---------- */
  try {
    var canvas = document.getElementById("bg3d");
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 100);
    camera.position.z = 9;

    var orb = new THREE.Mesh(
      new THREE.TorusKnotGeometry(2.15, 0.62, 220, 28),
      new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.95, roughness: 0.22, wireframe: true, transparent: true, opacity: 0.5 })
    );
    orb.position.set(3.4, 0.6, -1.5);
    scene.add(orb);

    var core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 1),
      new THREE.MeshStandardMaterial({ color: 0xffd700, metalness: 1, roughness: 0.15, flatShading: true, transparent: true, opacity: 0.85 })
    );
    core.position.copy(orb.position);
    scene.add(core);

    var N = 1400, pos = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 26;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    var pgeo = new THREE.BufferGeometry();
    pgeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var points = new THREE.Points(pgeo, new THREE.PointsMaterial({ color: 0xd4af37, size: 0.035, transparent: true, opacity: 0.75 }));
    scene.add(points);

    scene.add(new THREE.AmbientLight(0x554411, 1.4));
    var key = new THREE.PointLight(0xffd700, 2.4, 40); key.position.set(6, 5, 6); scene.add(key);
    var fill = new THREE.PointLight(0x88aaff, 0.7, 40); fill.position.set(-7, -4, 4); scene.add(fill);

    var mx = 0, my = 0, scrollY = 0;
    addEventListener("pointermove", function (e) {
      mx = (e.clientX / innerWidth - 0.5) * 2;
      my = (e.clientY / innerHeight - 0.5) * 2;
    });
    addEventListener("scroll", function () { scrollY = window.scrollY; }, { passive: true });

    function resize() {
      renderer.setSize(innerWidth, innerHeight);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      orb.position.x = innerWidth < 760 ? 0 : 3.4;
      core.position.x = orb.position.x;
    }
    addEventListener("resize", resize); resize();

    var t = 0;
    (function loop() {
      requestAnimationFrame(loop);
      t += reduced ? 0 : 0.004;
      orb.rotation.x = t * 0.9; orb.rotation.y = t * 1.3;
      core.rotation.y = -t * 1.8; core.rotation.x = t;
      points.rotation.y = t * 0.12;
      camera.position.x += (mx * 0.9 - camera.position.x) * 0.04;
      camera.position.y += (-my * 0.6 - scrollY * 0.0012 - camera.position.y) * 0.04;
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
