/* BowdenCore hero: lightweight generative gold network topology.
   Canvas only, no framework. Static frame for prefers-reduced-motion,
   fewer nodes on small screens, paused when offscreen or tab hidden. */
(function () {
    "use strict";
    var canvas = document.getElementById("hero-net");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var reduceMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var nodes = [];
    var pulses = [];
    var links = [];
    var w = 0, h = 0;
    var raf = 0;
    var running = false;
    var visible = true;
    var last = 0;
    var pointer = { x: -9999, y: -9999 };

    function nodeCount() {
        if (w < 480) return 18;
        if (w < 900) return 30;
        return Math.min(64, Math.round((w * h) / 16000));
    }

    function seed() {
        var n = nodeCount();
        nodes = [];
        for (var i = 0; i < n; i++) {
            var speed = 0.12 + Math.random() * 0.18;
            var ang = Math.random() * Math.PI * 2;
            nodes.push({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: Math.cos(ang) * speed,
                vy: Math.sin(ang) * speed,
                r: 1.2 + Math.random() * 1.4,
                hub: Math.random() < 0.16,
                phase: Math.random() * Math.PI * 2
            });
        }
        pulses = [];
    }

    function linkDist() { return w < 600 ? 120 : 170; }

    function buildLinks() {
        links = [];
        var max = linkDist();
        for (var i = 0; i < nodes.length; i++) {
            for (var j = i + 1; j < nodes.length; j++) {
                var dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
                var d = Math.sqrt(dx * dx + dy * dy);
                if (d < max) links.push({ a: i, b: j, d: d, max: max });
            }
        }
    }

    function draw(t) {
        ctx.clearRect(0, 0, w, h);
        buildLinks();
        var i, l;
        for (i = 0; i < links.length; i++) {
            l = links[i];
            var a = nodes[l.a], b = nodes[l.b];
            var alpha = (1 - l.d / l.max) * 0.55;
            ctx.strokeStyle = "rgba(212,175,55," + alpha.toFixed(3) + ")";
            ctx.lineWidth = (a.hub || b.hub) ? 1.2 : 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
        }
        /* pointer proximity links */
        if (pointer.x > -1000) {
            for (i = 0; i < nodes.length; i++) {
                var pdx = nodes[i].x - pointer.x, pdy = nodes[i].y - pointer.y;
                var pd = Math.sqrt(pdx * pdx + pdy * pdy);
                if (pd < 180) {
                    ctx.strokeStyle = "rgba(242,201,76," + ((1 - pd / 180) * 0.5).toFixed(3) + ")";
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(pointer.x, pointer.y);
                    ctx.stroke();
                }
            }
        }
        /* traveling pulses along links */
        for (i = pulses.length - 1; i >= 0; i--) {
            var pu = pulses[i];
            pu.t += pu.speed;
            if (pu.t >= 1 || !nodes[pu.a] || !nodes[pu.b]) { pulses.splice(i, 1); continue; }
            var pa = nodes[pu.a], pb = nodes[pu.b];
            var px = pa.x + (pb.x - pa.x) * pu.t, py = pa.y + (pb.y - pa.y) * pu.t;
            ctx.beginPath();
            ctx.fillStyle = "rgba(255,236,170,.95)";
            ctx.shadowColor = "rgba(242,201,76,.9)";
            ctx.shadowBlur = 10;
            ctx.arc(px, py, 1.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
        for (i = 0; i < nodes.length; i++) {
            var n = nodes[i];
            var glow = 0.75 + 0.25 * Math.sin((t || 0) / 900 + n.phase);
            var r = n.hub ? n.r + 2.2 : n.r;
            if (n.hub) {
                ctx.beginPath();
                ctx.strokeStyle = "rgba(242,201,76," + (0.35 * glow).toFixed(3) + ")";
                ctx.lineWidth = 1;
                ctx.arc(n.x, n.y, r + 6, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.beginPath();
            ctx.fillStyle = n.hub ? "#F2C94C" : "rgba(212,175,55," + (0.7 + 0.3 * glow).toFixed(3) + ")";
            ctx.shadowColor = "rgba(242,201,76,.85)";
            ctx.shadowBlur = n.hub ? 16 : 6;
            ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    function stepNodes(dt) {
        var f = dt / 16.67;
        for (var i = 0; i < nodes.length; i++) {
            var n = nodes[i];
            n.x += n.vx * f;
            n.y += n.vy * f;
            if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
            if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
        }
        if (links.length && pulses.length < 6 && Math.random() < 0.04) {
            var l = links[Math.floor(Math.random() * links.length)];
            pulses.push({ a: l.a, b: l.b, t: 0, speed: 0.006 + Math.random() * 0.008 });
        }
    }

    function frame(ts) {
        if (!running) return;
        var dt = last ? Math.min(ts - last, 50) : 16.67;
        last = ts;
        stepNodes(dt);
        draw(ts);
        raf = window.requestAnimationFrame(frame);
    }

    function reduced() { return !!(reduceMq && reduceMq.matches); }

    function start() {
        if (running || reduced() || !visible || document.hidden) return;
        running = true;
        last = 0;
        raf = window.requestAnimationFrame(frame);
    }
    function stop() {
        running = false;
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
    }

    function resize() {
        var rect = canvas.getBoundingClientRect();
        w = Math.max(1, Math.round(rect.width));
        h = Math.max(1, Math.round(rect.height));
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        seed();
        draw(0);
    }

    var resizeTimer = 0;
    window.addEventListener("resize", function () {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(resize, 150);
    });

    var hero = canvas.parentElement;
    if (hero && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
        hero.addEventListener("pointermove", function (e) {
            var rect = canvas.getBoundingClientRect();
            pointer.x = e.clientX - rect.left;
            pointer.y = e.clientY - rect.top;
        }, { passive: true });
        hero.addEventListener("pointerleave", function () { pointer.x = -9999; pointer.y = -9999; });
    }

    if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
            visible = entries[0].isIntersecting;
            if (visible) start(); else stop();
        }, { threshold: 0 }).observe(canvas);
    }

    document.addEventListener("visibilitychange", function () {
        if (document.hidden) stop(); else start();
    });

    if (reduceMq) {
        var onReduce = function () { if (reduced()) { stop(); draw(0); } else { start(); } };
        if (reduceMq.addEventListener) reduceMq.addEventListener("change", onReduce);
        else if (reduceMq.addListener) reduceMq.addListener(onReduce);
    }

    resize();
    canvas.classList.add("is-live");
    start();
})();
