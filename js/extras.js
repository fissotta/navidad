/* Extras: guerra de bolas de nieve, galleta escondida, amigo secreto en el arbol, mezcla de
 * matraces, placa Petri que crece, selfie, recital de piano de Abraham, K-pop de Camila, las dos
 * Celias, los diez niños de Prisci, el coro de animales de Yasna, cuenta regresiva, calendario de
 * adviento, arbol de Navidad que se decora dia a dia, microscopio, fuegos artificiales y la escena
 * con los adornos del escritorio de Issotta. */
(function () {
  "use strict";
  var X = (N.extras = {}),
    C = N.clay,
    L = N.LAB,
    W = 9600;
  var OUT = "rgba(96,74,74,0.42)";
  var D, H; // director y sus ayudantes (se toman en init)
  function inR(r, x, y) {
    return x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
  }
  function say(x, y, t, d) {
    N.bubble(
      {
        headPos: function () {
          return [x, y];
        },
        scene: "lab",
      },
      t,
      d || 3
    );
  }
  function FX() {
    return N.fx;
  }
  var cool = {};
  function cooled(k, s) {
    if (cool[k] && N.time < cool[k]) return false;
    cool[k] = N.time + s;
    return true;
  }
  function store(k, v) {
    try {
      if (v === undefined)
        return JSON.parse(localStorage.getItem("navidad." + k));
      localStorage.setItem("navidad." + k, JSON.stringify(v));
    } catch (e) {
      return null;
    }
  }

  /* ---------- fecha (con ?dia=15 se prueba como si fuera 15 de diciembre) ---------- */
  X.today = function () {
    var d = new Date(),
      q = parseInt(N.Q.get("dia"), 10);
    if (q)
      return {
        m: 11,
        d: q,
        y: d.getFullYear(),
        key: d.getFullYear() + "-12-" + q,
      };
    return {
      m: d.getMonth(),
      d: d.getDate(),
      y: d.getFullYear(),
      key: d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(),
    };
  };
  X.countdown = function () {
    var t = X.today();
    if (t.m === 11 && t.d < 24)
      return [
        String(25 - t.d),
        25 - t.d === 1 ? "día para Navidad" : "días para Navidad",
      ];
    if (t.m === 11 && t.d === 24) return ["¡Hoy!", "es Nochebuena"];
    if (t.m === 11 && t.d === 25) return ["¡Feliz", "Navidad!"];
    if (t.m === 11) return [String(32 - t.d), "días para Año Nuevo"];
    if (t.m === 0 && t.d === 1) return ["¡Feliz", "Año Nuevo!"];
    var now = new Date(),
      xmas = new Date(now.getFullYear(), 11, 25),
      dd = Math.ceil((xmas - now) / 864e5);
    return [String(dd), "días para Navidad"];
  };
  X.decDay = function () {
    var t = X.today();
    return t.m === 11 ? Math.min(t.d, 25) : t.m === 0 ? 25 : 0;
  };

  /* ---------- personas extra: niños de Prisci, idols de Camila, la otra Celia, Abraham de frac ---------- */
  var KIDS = [],
    IDOLS = [],
    CELIA2 = null,
    ABR_FRAC = null;
  function variant(base, o) {
    var d = {};
    for (var k in base)
      if (k !== "spr" && k !== "busy" && k !== "actor" && k !== "lines")
        d[k] = base[k];
    for (k in o) d[k] = o[k];
    return N.buildPersonSprites(d);
  }
  function buildPeople() {
    var HS = [
        "short",
        "curlyShort",
        "long",
        "wavyBob",
        "buzz",
        "wavyMid",
        "longWavy",
      ],
      HAIR = ["#2a1c15", "#5a3d28", "#8a6038", "#1d1512", "#c9a066"];
    var SKIN = ["#e6b897", "#c99474", "#dcab89", "#e8bb98", "#ba8264"],
      TOP = [
        "#e05a5a",
        "#5a9be0",
        "#f2c94c",
        "#7cc47a",
        "#c08ae0",
        "#f29ac0",
        "#ff9f43",
        "#48c9b0",
        "#e67e22",
        "#9b59b6",
      ];
    for (var i = 0; i < 10; i++)
      KIDS.push(
        N.buildPersonSprites({
          id: "nino" + i,
          name: "",
          role: "kid",
          noBadge: true,
          tall: N.rnd(0.46, 0.62),
          skin: N.pick(SKIN),
          hair: N.pick(HAIR),
          hs: N.pick(HS),
          top: TOP[i],
          pants: N.pick(["#3b4a63", "#2f3441", "#6a4a32"]),
        })
      );
    [
      ["#f29ac0", "long"],
      ["#e8dcc0", "short"],
      ["#6fa8e8", "wavyMid"],
      ["#151515", "longSide"],
    ].forEach(function (h, i) {
      IDOLS.push(
        N.buildPersonSprites({
          id: "idol" + i,
          name: "",
          role: "idol",
          noBadge: true,
          skin: N.pick(SKIN),
          hair: h[0],
          hs: h[1],
          top: i % 2 ? "#f4f2ee" : "#1d1d22",
          jacket: i % 2 ? null : "#2b2b33",
          pants: "#1d1d22",
        })
      );
    });
    CELIA2 = variant(N.personById("celia"), {
      id: "celia2",
      name: "Celia 2",
      top: "#e0447a",
      hs: "curlyLong",
      hair: "#2a1a12",
      earrings: "hoop",
    });
    ABR_FRAC = variant(N.personById("abraham"), {
      id: "abrahamFrac",
      name: "Abraham",
      top: "#f4f2ee",
      jacket: "#1a1a1f",
      stripes: null,
      bow: true,
      pants: "#16161a",
    });
  }

  /* ---------- animalitos (coro de Yasna) y pollo (Alejandro) ---------- */
  function buildAnimals(U) {
    var pt = function (b, f) {
        return C.part(b[0], b[1], b[2], b[3], U, f);
      },
      CH = N.CHARS;
    function dog(col, dark, fluffy, bow) {
      return {
        h: 1,
        quad: true,
        legY: -0.36,
        legs: [-0.24, -0.14, 0.16, 0.26],
        gait: 1.5,
        leg: pt([-0.05, -0.03, 0.05, 0.38], function (g) {
          C.rrShape(g, -0.035, -0.02, 0.07, 0.36, 0.03, col, { prints: 0 });
        }),
        body: pt([-0.6, -1.0, 0.75, -0.25], function (g) {
          g.save();
          g.strokeStyle = col;
          g.lineWidth = 0.07;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(-0.34, -0.52);
          g.quadraticCurveTo(-0.5, -0.62, -0.46, -0.78);
          g.stroke();
          g.restore();
          C.ellShape(g, 0, -0.48, 0.4, 0.17, col, { hi: 0.3 });
          if (fluffy)
            for (var i = 0; i < 9; i++)
              C.ellShape(
                g,
                -0.32 + i * 0.08,
                -0.62 + Math.sin(i) * 0.02,
                0.06,
                0.06,
                col,
                { prints: 0, edge: false }
              );
          C.ellShape(g, 0.36, -0.7, 0.17, 0.16, col, { hi: 0.35 });
          C.ellShape(g, 0.52, -0.65, 0.09, 0.065, N.shade(col, 0.25), {
            prints: 0,
          });
          C.ellShape(g, 0.6, -0.68, 0.03, 0.025, "#1a1210", { prints: 0 });
          C.ellShape(g, 0.27, -0.76, 0.06, 0.12, dark, { prints: 0 });
          g.fillStyle = "#1a1210";
          g.beginPath();
          g.arc(0.42, -0.74, 0.022, 0, 7);
          g.fill();
          if (bow) {
            C.ellShape(g, 0.3, -0.86, 0.05, 0.03, "#e85a9a", { prints: 0 });
            C.ellShape(g, 0.38, -0.86, 0.05, 0.03, "#e85a9a", { prints: 0 });
          }
        }),
      };
    }
    CH.perro1 = dog("#a8723f", "#6a4422");
    CH.perro2 = dog("#2b2b2e", "#111");
    CH.perro3 = dog("#f2ead8", "#b88a5a");
    CH.culli = dog("#efe2c4", "#d8c4a0", true, true);
    var bird = function (body, head, beak, extra) {
      return {
        h: 1,
        legs: null,
        gait: 1.2,
        waddle: 0.18,
        body: pt([-0.5, -1.05, 0.6, 0.05], function (g) {
          g.save();
          g.strokeStyle = "#f09a2a";
          g.lineWidth = 0.04;
          g.beginPath();
          g.moveTo(-0.06, -0.12);
          g.lineTo(-0.08, 0);
          g.moveTo(0.08, -0.12);
          g.lineTo(0.08, 0);
          g.stroke();
          g.restore();
          C.ellShape(g, 0, -0.38, 0.32, 0.26, body, { hi: 0.3 });
          C.ellShape(g, 0.2, -0.72, 0.17, 0.16, head, { hi: 0.35 });
          C.blobShape(
            g,
            [
              [0.33, -0.74],
              [0.5, -0.7],
              [0.33, -0.66],
            ],
            beak,
            { prints: 0 }
          );
          g.fillStyle = "#1a1210";
          g.beginPath();
          g.arc(0.25, -0.76, 0.025, 0, 7);
          g.fill();
          if (extra) extra(g);
        }),
      };
    };
    CH.pato = bird("#f6f3ee", "#2f8a4a", "#f2b03a", function (g) {
      C.ellShape(g, -0.05, -0.42, 0.18, 0.1, "#e4e0d8", { prints: 0 });
    });
    CH.gallina = bird("#b8743a", "#b8743a", "#f2c94c", function (g) {
      [0.14, 0.2, 0.26].forEach(function (x) {
        C.ellShape(g, x, -0.9, 0.04, 0.05, "#d0242c", { prints: 0 });
      });
      C.ellShape(g, 0.33, -0.62, 0.03, 0.05, "#d0242c", { prints: 0 });
    });
    CH.pollo = bird("#f6f3ee", "#f6f3ee", "#f2c94c", function (g) {
      [0.12, 0.19, 0.26].forEach(function (x, i) {
        C.ellShape(g, x, -0.91 - (i % 2) * 0.03, 0.045, 0.06, "#d0242c", {
          prints: 0,
        });
      });
      C.ellShape(g, 0.34, -0.6, 0.035, 0.06, "#d0242c", { prints: 0 });
      [-0.3, -0.36, -0.42].forEach(function (x, i) {
        C.ellShape(
          g,
          x,
          -0.55 - i * 0.07,
          0.05,
          0.14,
          ["#2f8a4a", "#1d1d22", "#c8262e"][i],
          { prints: 0 }
        );
      });
    });
    CH.loro = bird("#2fa84a", "#2fa84a", "#f2c94c", function (g) {
      C.ellShape(g, -0.08, -0.38, 0.15, 0.12, "#c8262e", { prints: 0 });
      C.ellShape(g, -0.3, -0.2, 0.06, 0.18, "#2f6fc0", { prints: 0 });
    });
    CH.conejo = {
      h: 1,
      legs: null,
      gait: 1.6,
      body: pt([-0.45, -1.1, 0.5, 0.05], function (g) {
        C.ellShape(g, -0.33, -0.3, 0.07, 0.07, "#fff", { prints: 0 });
        C.ellShape(g, 0, -0.3, 0.3, 0.25, "#c9c4bc", { hi: 0.3 });
        [0.14, 0.26].forEach(function (x) {
          C.ellShape(g, x, -0.86, 0.045, 0.17, "#c9c4bc", { prints: 0 });
          C.ellShape(g, x, -0.86, 0.02, 0.12, "#f0b8c8", {
            prints: 0,
            edge: false,
          });
        });
        C.ellShape(g, 0.24, -0.6, 0.16, 0.15, "#c9c4bc", { hi: 0.35 });
        g.fillStyle = "#1a1210";
        g.beginPath();
        g.arc(0.3, -0.63, 0.022, 0, 7);
        g.fill();
        C.ellShape(g, 0.39, -0.57, 0.025, 0.02, "#e88aa0", { prints: 0 });
      }),
    };
    CH.cuy = {
      h: 1,
      legs: null,
      gait: 1.3,
      waddle: 0.1,
      body: pt([-0.45, -0.6, 0.5, 0.05], function (g) {
        C.ellShape(g, 0, -0.22, 0.38, 0.22, "#a8723f", { hi: 0.3 });
        C.ellShape(g, -0.12, -0.25, 0.16, 0.14, "#f2ead8", { prints: 0 });
        C.ellShape(g, 0.26, -0.36, 0.05, 0.04, "#e8a0a0", { prints: 0 });
        g.fillStyle = "#1a1210";
        g.beginPath();
        g.arc(0.24, -0.27, 0.025, 0, 7);
        g.fill();
        C.ellShape(g, 0.36, -0.2, 0.025, 0.02, "#d07a7a", { prints: 0 });
      }),
    };
    CH.cucaracha = {
      h: 1,
      legs: null,
      gait: 2.5,
      waddle: 0.05,
      body: pt([-0.6, -0.5, 0.6, 0.05], function (g) {
        g.save();
        g.strokeStyle = "#4a2a14";
        g.lineWidth = 0.02;
        for (var i = 0; i < 3; i++) {
          g.beginPath();
          g.moveTo(-0.1 + i * 0.12, -0.12);
          g.lineTo(-0.2 + i * 0.12, 0);
          g.moveTo(-0.08 + i * 0.12, -0.12);
          g.lineTo(0.0 + i * 0.12, 0.0);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(0.32, -0.16);
        g.quadraticCurveTo(0.5, -0.4, 0.58, -0.3);
        g.moveTo(0.3, -0.18);
        g.quadraticCurveTo(0.42, -0.45, 0.52, -0.42);
        g.stroke();
        g.restore();
        C.ellShape(g, 0, -0.14, 0.34, 0.12, "#7a4a24", { hi: 0.45 });
        C.ellShape(g, 0.3, -0.16, 0.08, 0.07, "#5a3418", { prints: 0 });
      }),
    };
  }

  /* ---------- 1. guerra de bolas de nieve ---------- */
  X.snowFight = function (a) {
    if (!cooled("snow", 25)) return false;
    var others = N.actors.filter(function (o) {
      return (
        o.d &&
        o !== a &&
        !o.dead &&
        !o.sit &&
        o.alpha > 0.8 &&
        Math.abs(o.x - a.x) < 1800 &&
        Math.abs(o.x - a.x) > 250
      );
    });
    if (!others.length) return false;
    var b = N.pick(others);
    a.faceTo(b.x);
    b.faceTo(a.x);
    a.say(N.pick(["¡Guerra de nieve ácida!", "¡Toma, pH 2!", "¡Atrápala, está ácida!"]), 1.6);
    (async function () {
      for (var r = 0; r < 4; r++) {
        var th = r % 2 ? b : a,
          tg = r % 2 ? a : b;
        th.do("wave", 0.6);
        await N.wait(0.3);
        var miss = N.chance(0.25),
          third = miss
            ? N.actors.filter(function (o) {
                return (
                  o.d &&
                  o !== a &&
                  o !== b &&
                  !o.dead &&
                  o.alpha > 0.8 &&
                  Math.abs(o.x - tg.x) < 1500
                );
              })[0]
            : null;
        await throwBall(th, third || tg, miss && !third);
        if (third) {
          third.do("jump", 0.8);
          third.say(
            N.pick([
              "¡Oigan! ¡Yo no estaba jugando!",
              "¡¿Quién tiró ácido?!",
              "¡Me llegó a mí! ¡Bicarbonato!",
            ]),
            2.2
          );
          break;
        }
        if (!miss) {
          tg.do("jump", 0.6);
          if (N.chance(0.5))
            tg.say(
              N.pick([
                "¡Ay, está ácida!",
                "¡Mi delantal!",
                "¡Me la vas a pagar!",
                "¡Pica pero da risa!",
                "¡Neutralízame!",
              ]),
              1.6
            );
        }
        await N.wait(0.5);
      }
    })();
    return true;
  };
  function throwBall(from, to, miss) {
    return new Promise(function (res) {
      var x0 = from.x + from.face * from.hw * 0.15,
        y0 = from.y - from.hw * 0.75,
        t0 = N.time,
        d = 0.7;
      var tx = to.x + (miss ? N.rnd(-400, 400) : 0),
        ty = to.y - to.hw * (miss ? 1.3 : 0.9);
      N.add({
        x: x0,
        z: 3000,
        update: function () {
          var k = (N.time - t0) / d;
          this.x = N.lerp(x0, tx, k);
          if (k >= 1) {
            this.dead = true;
            for (var j = 0; j < 6; j++) FX().add({ type: "smoke", x: tx + N.rnd(-25, 25), y: ty, vx: N.rnd(-20, 20), vy: N.rnd(-60, -25), s: N.rnd(10, 18), life: 1.1, a: 0.7, c: "rgba(200,240,120,0.35)" });
            for (var i = 0; i < 12; i++)
              FX().add({
                type: "bubble",
                c: "#c8f060",
                x: tx,
                y: ty,
                vx: N.rnd(-150, 150),
                vy: N.rnd(-200, 40),
                g: 600,
                s: N.rnd(3, 7),
                ph: 0,
                life: 0.8,
                a: 1,
                top: true,
              });
            N.music.sfx("pop");
            res();
          }
        },
        draw: function (g) {
          var k = Math.min(1, (N.time - t0) / d),
            x = N.lerp(x0, tx, k),
            y = N.lerp(y0, ty, k) - Math.sin(Math.PI * k) * 260;
          C.ellShape(g, x, y, 22, 22, "#d8f27a", { prints: 0, hi: 0.6 });   // bola de nieve acida
        },
      });
    });
  }

  /* ---------- 2. galleta escondida ---------- */
  var HIDE = [
    [2280, 1140],
    [4170, 1292],
    [6050, 1306],
    [8300, 782],
    [9420, 1004],
    [700, 1072],
    [3900, 1480],
    [1260, 1492],
    [5000, 1306],
    [8520, 1500],
    [2750, 742],
    [4400, 1292],
  ];
  var cookie = null;
  function hideCookie() {
    var s = N.pick(HIDE);
    cookie = { x: s[0], y: s[1], t0: N.time, tilt: N.rnd(-0.5, 0.5) };
  }
  X.addCookie = function () { return cookieCount(true); };
  X.cookieCount = function () { return cookieCount(false); };
  function cookieCount(add) {
    var k = "galletas." + X.today().key,
      n = store(k) || 0;
    if (add) {
      n++;
      store(k, n);
    }
    return n;
  }

  /* ---------- 3/23. arbol de Navidad grande (se decora dia a dia) con regalos ---------- */
  var TREE = { x: 6115, y: 1572, h: 960 },
    treeCache = null,
    treeDay = -1,
    giftsR = [];
  function buildTree(day, k) {
    var w = 520,
      h = TREE.h + 260,
      c = C.canvas(w * k, h * k),
      g = c.getContext("2d"),
      r = (function (s) {
        return function () {
          s = (s * 16807) % 2147483647;
          return (s - 1) / 2147483646;
        };
      })(day * 13 + 7);
    g.scale(k, k);
    g.translate(w / 2, h - 10);
    var pu = C._U;
    C._U = k;
    C.rrShape(g, -55, -95, 110, 95, 12, "#b8323a", { prints: 0 });
    g.fillStyle = "#f2c94c";
    g.fillRect(-55, -60, 110, 12);
    C.rrShape(g, -18, -150, 36, 60, 8, "#7a4e2e", { prints: 0 });
    var layers = [
      [0, -140, 230],
      [0, -330, 190],
      [0, -510, 150],
      [0, -680, 110],
      [0, -830, 70],
    ];
    layers.forEach(function (l) {
      C.shape(
        g,
        C.poly([
          [-l[2], l[1]],
          [0, l[1] - 230],
          [l[2], l[1]],
        ]),
        "#2f7a3e",
        [-l[2], l[1] - 230, l[2] * 2, 230],
        { hi: 0.25, prints: 0 }
      );
    });
    // guirnalda dorada
    g.strokeStyle = "rgba(242,201,76,0.8)";
    g.lineWidth = 6;
    [
      [-200, -180, 180, -260],
      [-160, -380, 150, -450],
      [-120, -560, 110, -620],
    ].forEach(function (s) {
      g.beginPath();
      g.moveTo(s[0], s[1]);
      g.quadraticCurveTo(0, (s[1] + s[3]) / 2 + 40, s[2], s[3]);
      g.stroke();
    });
    // esferas: mas cada dia de diciembre
    var n = Math.round(8 + day * 2.2),
      cols = ["#c8262e", "#f2c94c", "#2f6fc0", "#f6f3ee", "#b02a7a", "#e67e22"];
    for (var i = 0; i < n; i++) {
      var yy = -170 - r() * 680,
        half = 230 * (1 - (-yy - 140) / 920) * 0.85,
        xx = (r() * 2 - 1) * half;
      C.ellShape(g, xx, yy, 13, 13, cols[i % cols.length], {
        prints: 0,
        hi: 0.6,
      });
    }
    if (day >= 12)
      for (i = 0; i < 6; i++) {
        g.save();
        g.translate((r() * 2 - 1) * 120, -300 - r() * 400);
        C.draw(g, N.PROPS.candy, 0, 0, 0.3, 300);
        g.restore();
      }
    if (day >= 20 || day === 0) {
      g.save();
      g.translate(0, -1085);
      g.scale(1.4, 1.4);
      C.draw(g, N.PROPS.star, 0, 0, 0, 900);
      g.restore();
    }
    C._U = pu;
    // regalos debajo (mas cada semana)
    var ng = 2 + Math.floor(day / 5);
    giftsR = [];
    var gx = -190;
    for (i = 0; i < ng; i++) {
      var gw = 70 + ((i * 23) % 40),
        gh = 50 + ((i * 31) % 30),
        col = cols[(i + 2) % cols.length];
      g.save();
      C._U = k;
      C.rrShape(g, gx, -gh, gw, gh, 6, col, { prints: 0 });
      g.fillStyle = "#f6f3ee";
      g.fillRect(gx + gw / 2 - 5, -gh, 10, gh);
      g.fillRect(gx, -gh * 0.6, gw, 9);
      C._U = pu;
      g.restore();
      giftsR.push([TREE.x + gx, TREE.y - 10 - gh, gw, gh]);
      gx += gw + 12;
      if (i === 1) gx += 120;
    }
    return { c: c, w: w, h: h };
  }

  /* ---------- 20. calendario de adviento ---------- */
  var ADV = [
    "¡Empieza el adviento acidófilo!",
    "¿Por qué la bacteria no fue a la fiesta? Estaba en fase de latencia.",
    "bact",
    "Dato: A. ferrooxidans obtiene energía oxidando hierro.",
    "PCR navideña: Polimerasa, Cariño y Regalos.",
    "bact",
    "Dato: en Copahue hay aguas con pH menor a 1.",
    "Mi tesis y yo: una relación de gel de agarosa… frágil.",
    "bact",
    "Dato: la clase Acidithiobacillia tiene 5 géneros.",
    "El revisor 2 también merece regalo: carbón.",
    "bact",
    "Dato: hay acidófilos que viven a 45 °C.",
    "¿El villancico favorito de bioinfo? Noche de RAM.",
    "bact",
    "Dato: los MAGs son genomas armados desde metagenomas.",
    "El único árbol del lab que no es filogenético: este.",
    "bact",
    "Dato: el azufre es comida para A. thiooxidans.",
    "¿Qué le regala un bioinformático a otro? RAM. Siempre RAM.",
    "bact",
    "Dato: un genoma bacteriano típico tiene unos 3 millones de pares de bases.",
    "Último día para terminar ese análisis… dijo nadie nunca.",
    "¡Feliz Nochebuena, lab! Gracias por este año.",
  ];
  var ADV_POS = N.shuffle(
    Array.apply(null, { length: 24 }).map(function (_, i) {
      return i;
    })
  );
  (function () {
    var s = 11;
    ADV_POS.sort(function () {
      s = (s * 16807) % 2147483647;
      return s / 2147483647 - 0.5;
    });
  })();
  var advOpenAnim = {};

  /* ---------- 5. placa Petri que crece ---------- */
  var PETRI = { x: 4290, y: 1290, rx: 78, ry: 20 },
    colonies = [];
  function loadColonies() {
    var c = store("petri." + X.today().key);
    colonies = c || [];
  }
  function saveColonies() {
    store("petri." + X.today().key, colonies);
  }

  /* ---------- 24. microscopio  /  6. camara de selfie ---------- */
  var MICRO = { x: 2615, y: 1150 },
    CAM = { x: 4565, y: 1300 };
  var freeze = 0,
    polaroid = 0;

  /* ---------- 4. mezcla de matraces ---------- */
  var lastFlask = null;
  X.flaskTap = function (i, wx, wy) {
    var now = N.time;
    if (lastFlask && lastFlask.i !== i && now - lastFlask.t < 6) {
      lastFlask = null;
      var f1 = L.flasks[i],
        mx = N.near(f1[0], wx),
        my = f1[1] - 60,
        r = Math.random();
      N.fx.bubbleFlask(i, 6, "#ffffff");
      if (r < 0.25) {
        for (var k = 0; k < 40; k++)
          FX().add({
            type: "bubble",
            x: mx + N.rnd(-60, 60),
            y: my,
            vx: N.rnd(-80, 80),
            vy: N.rnd(-260, -60),
            g: 120,
            s: N.rnd(6, 14),
            ph: N.rnd(0, 6),
            life: N.rnd(1, 2),
            c: "#ffffff",
            top: true,
          });
        say(mx, my - 120, "¡Espuma! Demasiado detergente…", 2.8);
      } else if (r < 0.5) {
        var col = N.pick([
          "rgba(255,120,200,0.45)",
          "rgba(120,220,255,0.45)",
          "rgba(180,255,120,0.45)",
          "rgba(255,200,80,0.45)",
        ]);
        for (k = 0; k < 18; k++)
          FX().add({
            type: "smoke",
            x: mx + N.rnd(-40, 40),
            y: my,
            vx: N.rnd(-40, 40),
            vy: N.rnd(-90, -40),
            s: N.rnd(20, 35),
            life: 2.4,
            a: 0.8,
            c: col,
          });
        say(mx, my - 120, "¡Humo de colores! ¿Eso era esperable?", 2.8);
      } else if (r < 0.75) {
        var b = N.spawnBact(N.pick(N.SPECIES), mx, my + 900, {
          len: 110,
          fly: true,
          alt: 900,
          fadeIn: true,
          label: 99,
          hat: "santa",
        });
        N.wait(1)
          .then(function () {
            return b.say("¡Nueva especie! Escríbanme un paper", 2.6);
          })
          .then(function () {
            return b.walkTo(mx + N.rnd(-600, 600), my + 900, 0.4);
          })
          .then(function () {
            b.leave();
          });
      } else {
        FX().confetti(mx, my, 40, 80);
        N.music.sfx("sparkle");
        say(mx, my - 120, "¡Reacción navideña! Confeti puro", 2.6);
      }
      N.music.sfx("pop");
      return true;
    }
    lastFlask = { i: i, t: now };
    return false;
  };

  /* si la persona esta sentada en su escritorio, se levanta para el evento */
  async function borrow(id) {
    var d = N.personById(id);
    if (d.busy && d.actor && d.actor.sit) { d.actor.leave(); await N.until(function () { return !d.busy; }, 3); }
    return !d.busy;
  }
  function avail(id) { var d = N.personById(id); return !d.busy || (d.actor && d.actor.sit); }

  /* ---------- 7-11. eventos de personajes ---------- */
  function addEvents() {
    var ev = D.addEvent;
    ev(
      "guerraNieve",
      "s",
      async function () {
        var l = H.lane(),
          ds = H.freeN(2);
        if (!l || ds.length < 2) {
          H.release(l);
          return;
        }
        var m = H.midX(14, 0.05),
          gap = N.depthH(l.y) * 0.9;
        var a = N.spawnPerson(ds[0], H.offL(), l.y, { acc: "beanie" }),
          b = N.spawnPerson(ds[1], H.offR(), l.y, { acc: "beanie" });
        await Promise.all([a.walkTo(m - gap, l.y), b.walkTo(m + gap, l.y)]);
        cool.snow = 0;
        X.snowFight(a);
        await N.wait(6);
        H.release(l);
        await Promise.all([H.exit(a, "l"), H.exit(b, "r")]);
      },
      H.hasLane
    );
    ev(
      "recitalAbraham",
      "s",
      async function () {
        var ab = N.personById("abraham");
        if (!(await borrow("abraham"))) return;
        var l = H.lane();
        if (!l) return;
        ab.busy = true;
        var m = H.midX(30, 0.03),
          y = l.y - 20,
          pi = { x: m + 60, y: y, a: 0 };
        var piano = N.add({
          x: pi.x,
          z: y + 5,
          update: function (dt) {
            pi.a = N.smooth(pi.a, this.leaving ? 0 : 1, 3, dt);
            if (this.leaving && pi.a < 0.02) this.dead = true;
          },
          draw: function (g) {
            drawPiano(g, pi.x, pi.y, N.depthH(y) * 0.95, pi.a);
          },
        });
        var p = N.spawnPerson(ABR_FRAC, H.offL(), y, {});
        await p.walkTo(pi.x - N.depthH(y) * 0.95 * 0.72, y);
        p.face = 1;
        await p.say(
          N.pick([
            "Un pequeño recital navideño…",
            "Esta va para el lab",
            "Silencio, por favor. Gracias.",
          ]),
          2.4
        );
        p.do("type", 60);
        var tune = N.pick(["elisa", "alegria"]),
          dur =
            N.music.running() && N.music.on
              ? N.music.playTune(tune, "epiano", 12)
              : 20;
        var t0 = N.time;
        N.add({
          update: function () {
            if (Math.random() < 0.08)
              FX().note(pi.x + N.rnd(-120, 120), pi.y - N.depthH(y) * 0.8);
            if (N.time - t0 > dur) this.dead = true;
          },
        });
        await N.wait(Math.min(dur, 30));
        N.music.stopPiece();
        p.act = "idle";
        p.do("wave", 1.5);
        await p.say("¡Gracias, gracias!", 1.8);
        FX().hearts(p.x, p.y - p.hw * 1.1, 6);
        piano.leaving = true;
        await N.wait(1);
        H.release(l);
        await H.exit(p, "l");
        ab.busy = false;
      },
      function () {
        return H.hasLane() && avail("abraham");
      }
    );
    ev(
      "kpopCamila",
      "s",
      async function () {
        var cam = N.personById("camila");
        if (!(await borrow("camila"))) return;
        var l = H.lane();
        if (!l) return;
        var m = H.midX(20, 0.03),
          y = l.y,
          Hh = N.depthH(y);
        var c = N.spawnPerson(cam, H.offL(), y + 40, {});
        var ids = IDOLS.map(function (d, i) {
          var q = N.spawnPerson(d, H.offR(), y - 40, {});
          q.walkTo(m + (i - 1.5) * Hh * 0.42, y - 40);
          return q;
        });
        await c.walkTo(m, y + 40);
        c.face = 1;
        await c.say("¡Cinco, seis, siete, ocho!", 1.6);
        var dur = N.music.running() && N.music.on ? N.music.edm(10) : 10;
        [c].concat(ids).forEach(function (q) {
          q.face = 1;
          q.do("dance", dur);
        });
        await N.wait(dur * 0.5);
        await c.say("¡Saranghae, lab!", 2);
        await N.wait(dur * 0.5);
        FX().confetti(m, y - Hh, 30, 300);
        H.release(l);
        await Promise.all(
          [H.exit(c, "l")].concat(
            ids.map(function (q) {
              return H.exit(q, "r");
            })
          )
        );
      },
      function () {
        return H.hasLane() && avail("camila");
      }
    );
    ev(
      "dosCelias",
      "s",
      async function () {
        var ce = N.personById("celia");
        if (ce.busy) return;
        var l = H.lane();
        if (!l) return;
        var m = H.midX(18, 0.05),
          Hh = N.depthH(l.y);
        var a = N.spawnPerson(ce, H.offL(), l.y, {}),
          b = N.spawnPerson(CELIA2, H.offR(), l.y, {});
        await Promise.all([
          a.walkTo(m - Hh * 0.3, l.y),
          b.walkTo(m + Hh * 0.3, l.y),
        ]);
        a.face = 1;
        b.face = -1;
        var CUBA = [
          ["¡Asere, qué bolá!", "¡Qué volá, mi yunta!"],
          [
            "Oye, eso está en talla, chica.",
            "¡Tremenda muela la tuya, mi hermana!",
          ],
          ["¿Cogiste botella hasta acá?", "¡Qué va, vine en guagua!"],
          ["Esto está en candela.", "¡Ni fu ni fa, mi amor!"],
          ["¡Dale, que se nos va la guagua!", "¡Ahorita, ahorita!"],
        ];
        var c2 = N.shuffle(CUBA.slice()).slice(0, 3);
        for (var i = 0; i < c2.length; i++) {
          await a.say(c2[i][0], 2.2);
          await b.say(c2[i][1], 2.2);
        }
        say(m, l.y - Hh * 1.4, "Nadie más entendió ni una palabra.", 2.6);
        a.do("dance", 5);
        b.do("dance", 5);
        await N.wait(5);
        H.release(l);
        await Promise.all([H.exit(a, "l"), H.exit(b, "r")]);
      },
      function () {
        return H.hasLane() && !N.personById("celia").busy;
      }
    );
    ev(
      "ninosPrisci",
      "s",
      async function () {
        var pr = N.personById("priscilla");
        if (pr.busy) return;
        var l = H.lane();
        if (!l) return;
        var sd = H.side(),
          dir = sd === "l" ? 1 : -1,
          x0 = H.sideX(sd),
          x1 = H.sideX(H.other(sd)),
          y = l.y;
        var MAMA = [
          "¡Mamá, tengo hambre!",
          "Mamá, ¿falta mucho?",
          "¡Mamá, mira, una bacteria!",
          "¡Mamá, él me pegó!",
          "Mamá, ¿por qué el río es naranjo?",
          "¡Mamá, mamá, MAMÁ!",
          "Mamá, ¿me compras un volcán?",
          "Mamá, ¿qué es un metagenoma?",
          "¡Mamá, quiero helado!",
          "Mamá, ¿puedo apretar el botón?",
          "Mamá, ¿el Viejito Pascuero existe?",
        ];
        var p = N.spawnPerson(pr, x0, y, {});
        var ks = KIDS.map(function (d, i) {
          return N.spawnPerson(
            d,
            x0 - dir * (180 + i * 120),
            y + (i % 2 ? 50 : 20),
            {}
          );
        });
        p.walkTo(x1, y, 0.8);
        ks.forEach(function (k, i) {
          k.walkTo(x1 - dir * (180 + i * 120), k.y, 0.85);
        });
        for (var i = 0; i < 5; i++) {
          await N.wait(N.rnd(1.4, 2.4));
          var kk = N.pick(ks);
          if (!kk.dead) kk.say(N.pick(MAMA), 1.8);
          if (i === 2)
            p.say(
              N.pick([
                "La colación es DESPUÉS.",
                "Contando cabezas: uno, dos… diez. Bien.",
                "¡Nadie toca el ácido!",
              ]),
              2.2
            );
        }
        await N.until(function () {
          return !p.path;
        }, 40);
        await p.leave();
        ks.forEach(function (k) {
          k.leave();
        });
        H.release(l);
      },
      function () {
        return H.hasLane() && !N.personById("priscilla").busy;
      }
    );
    ev(
      "coroYasna",
      "s",
      async function () {
        var ya = N.personById("yasna");
        if (ya.busy) return;
        var l = H.lane();
        if (!l) return;
        var m = H.midX(30, 0.03),
          y = l.y,
          Hh = N.depthH(y);
        var p = N.spawnPerson(ya, H.offL(), y, {});
        p.hold("mic");
        var A = [
          ["perro1", 0.32],
          ["perro2", 0.3],
          ["perro3", 0.3],
          ["culli", 0.24],
          ["pato", 0.26],
          ["gallina", 0.26],
          ["loro", 0.28],
          ["conejo", 0.26],
          ["cuy", 0.16],
          ["cucaracha", 0.08],
        ];
        var an = A.map(function (a, i) {
          var c = N.spawnChar(a[0], H.offR() + i * 120, y + 60 + (i % 3) * 25, {
            h: Hh * a[1],
          });
          c.walkTo(m + 160 + (i % 5) * 150, c.y, 1.3).then(function () {
            c.face = -1;
          });
          c.nm = a[0];
          return c;
        });
        await p.walkTo(m - Hh * 0.2, y);
        p.face = 1;
        await p.say(
          N.pick([
            "¡Ensayo del coro! Todos en sus puestos.",
            "Culli, esta vez acuérdate de tu parte.",
            "¡Uno, dos, tres!",
          ]),
          2.4
        );
        var piece = N.music.arrangeCarol(
          N.pick(["jingle", "wish", "deck", "silent"]),
          { voice: "choir", harm: "pad", reps: 1, bass: true, color: false }
        );
        var dur =
            N.music.running() && N.music.on
              ? Math.min(N.music.play(piece), 30)
              : 20,
          off = null,
          ni = 0;
        if (N.music.running() && N.music.on)
          off = N.music.onNote(function () {
            ni++;
            p.sing = 0.6;
            p.mouth = 0.8;
            var c = N.pick(an);
            if (!c.dead) c.jumpT = 0.5;
            if (ni % 4 === 0) FX().note(p.x, p.y - Hh * 1.1);
          });
        var SOUNDS = {
          perro1: "¡Guau!",
          perro2: "¡Guau guau!",
          perro3: "¡Auuu!",
          culli: "¡Guau! (solista)",
          pato: "¡Cuac!",
          gallina: "¡Coc-coc!",
          loro: "¡Feliz Navidad, Yasna!",
          conejo: "…",
          cuy: "¡Cui cui!",
          cucaracha: "(oído absoluto)",
        };
        var t0 = N.time;
        while (N.time - t0 < dur) {
          await N.wait(N.rnd(2, 3.5));
          var c = N.pick(an);
          if (!c.dead) {
            c.jumpT = 0.6;
            c.say(SOUNDS[c.nm], 1.6);
          }
          if (!off) p.do("sway", 3);
        }
        if (off) off();
        N.music.stopPiece();
        await p.say(
          N.pick([
            "¡El pato desafinó otra vez!",
            "¡Bravo, coro!",
            "La cucaracha estuvo perfecta",
          ]),
          2.4
        );
        H.release(l);
        an.forEach(function (c) {
          c.walkTo(H.offR(), c.y, 1.4).then(function () {
            c.leave();
          });
        });
        p.prop = null;
        await H.exit(p, "l");
      },
      function () {
        return H.hasLane() && !N.personById("yasna").busy;
      }
    );
  }

  /* ---------- dibujos simples ---------- */
  function drawPiano(g, x, y, s, a) {
    // piano de cola de lado, s = alto aprox.
    if (a < 0.01) return;
    g.save();
    g.globalAlpha *= a;
    g.translate(x, y);
    var k = s / 1;
    C.floorShadow(g, 0, 0, k * 1.2, 0.8);
    g.fillStyle = "#121216";
    g.strokeStyle = OUT;
    g.lineWidth = 3;
    [
      [-0.38, 0],
      [0.05, 0],
      [0.5, 0],
    ].forEach(function (p) {
      g.fillRect(p[0] * k - 0.025 * k, -0.42 * k, 0.05 * k, 0.42 * k);
    });
    g.beginPath();
    g.moveTo(-0.45 * k, -0.42 * k);
    g.lineTo(0.62 * k, -0.42 * k);
    g.quadraticCurveTo(0.72 * k, -0.5 * k, 0.6 * k, -0.6 * k);
    g.lineTo(-0.45 * k, -0.6 * k);
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.moveTo(-0.3 * k, -0.62 * k);
    g.lineTo(0.55 * k, -1.0 * k);
    g.lineTo(0.6 * k, -0.62 * k);
    g.closePath();
    g.fillStyle = "#1c1c22";
    g.fill();
    g.stroke();
    g.fillStyle = "#f6f3ee";
    g.fillRect(-0.55 * k, -0.6 * k, 0.12 * k, 0.05 * k);
    g.fillStyle = "#111";
    for (var i = 0; i < 4; i++)
      g.fillRect(-0.54 * k + i * 0.03 * k, -0.6 * k, 0.012 * k, 0.025 * k);
    g.fillStyle = "#121216";
    g.fillRect(-0.78 * k, -0.3 * k, 0.22 * k, 0.05 * k);
    g.fillRect(-0.76 * k, -0.25 * k, 0.03 * k, 0.25 * k);
    g.fillRect(-0.6 * k, -0.25 * k, 0.03 * k, 0.25 * k);
    g.fillStyle = "#f2c94c";
    g.beginPath();
    g.arc(-0.48 * k, -0.72 * k, 0.02 * k, 0, 7);
    g.fill();
    g.fillStyle = "#f6f3ee";
    g.fillRect(-0.49 * k, -0.7 * k, 0.02 * k, 0.08 * k);
    g.restore();
  }
  function drawMicro(g, x, y) {
    g.save();
    g.translate(x, y);
    C.rrShape(g, -45, -18, 90, 18, 6, "#e8e8ea", { prints: 0 });
    g.fillStyle = "#3a3d44";
    g.beginPath();
    g.moveTo(-10, -18);
    g.quadraticCurveTo(-40, -70, -5, -125);
    g.lineTo(12, -118);
    g.quadraticCurveTo(-18, -70, 10, -18);
    g.fill();
    C.rrShape(g, -30, -62, 60, 8, 3, "#2b2d33", { prints: 0 });
    g.save();
    g.translate(5, -120);
    g.rotate(0.35);
    C.rrShape(g, -9, -45, 18, 50, 6, "#e8e8ea", { prints: 0 });
    C.rrShape(g, -6, -60, 12, 18, 4, "#2b2d33", { prints: 0 });
    g.restore();
    C.rrShape(g, 8, -95, 12, 30, 4, "#9aa0a8", { prints: 0 });
    g.restore();
  }
  function drawCamera(g, x, y) {
    g.save();
    g.translate(x, y);
    g.strokeStyle = "#2b2b30";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(0, -40);
    g.lineTo(-22, 0);
    g.moveTo(0, -40);
    g.lineTo(22, 0);
    g.moveTo(0, -40);
    g.lineTo(0, 0);
    g.stroke();
    C.rrShape(g, -28, -76, 56, 38, 7, "#1d1d22", { prints: 0 });
    C.ellShape(g, 4, -57, 14, 14, "#3a4a6a", { prints: 0, hi: 0.7 });
    C.rrShape(g, -24, -84, 14, 8, 2, "#2b2b30", { prints: 0 });
    C.ellShape(g, 18, -72, 3, 3, "#e05a5a", { prints: 0 });
    g.restore();
  }
  function drawPetri(g) {
    var p = PETRI;
    g.save();
    C.ellShape(g, p.x, p.y, p.rx, p.ry, "rgba(225,235,242,0.95)", {
      prints: 0,
      rim: 0.3,
    });
    C.ellShape(g, p.x, p.y - 2, p.rx * 0.88, p.ry * 0.7, "#ecd9a0", {
      prints: 0,
    });
    var now = Date.now();
    colonies.forEach(function (c) {
      var k = Math.min(1, (now - c.t) / 600000),
        r = 3 + 9 * k;
      g.fillStyle = c.c;
      g.beginPath();
      g.ellipse(
        p.x + c.x * p.rx * 0.8,
        p.y - 2 + c.y * p.ry * 0.55,
        r,
        r * 0.35,
        0,
        0,
        7
      );
      g.fill();
    });
    g.strokeStyle = "rgba(255,255,255,0.7)";
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(p.x, p.y - 6, p.rx, p.ry, 0, Math.PI * 1.05, Math.PI * 1.6);
    g.stroke();
    g.restore();
  }

  /* ---------- 25. fuegos artificiales por la ventana ---------- */
  var fw = [];
  function fireworksOn() {
    var t = X.today(),
      h = new Date().getHours();
    return (
      N.Q.has("fuegos") ||
      (t.m === 11 && (t.d === 24 || t.d === 31) && h >= 21) ||
      (t.m === 11 && t.d === 25 && h < 2) ||
      (t.m === 0 && t.d === 1 && h < 2)
    );
  }

  /* ---------- escena: adornos del escritorio de Issotta ---------- */
  var IS = { show: 0, t0: 0, acts: {} };
  function act(k, d) {
    IS.acts[k] = N.time + (d || 2.5);
  }
  function on(k) {
    return IS.acts[k] && N.time < IS.acts[k];
  }
  function drawIssotta(g) {
    var r = L.spots.issotta,
      by = L.deskTop + 2,
      t = N.time;
    g.save();
    // base negra redonda
    C.ellShape(g, 7272, by - 4, 40, 9, "#141418", { prints: 0, hi: 0.2 });
    // carta (decorada) sobre la base
    g.save();
    g.translate(7252, by - 9);
    g.rotate(-0.15);
    g.fillStyle = "#efe6cf";
    g.fillRect(-14, -6, 26, 10);
    g.fillStyle = "#b8743a";
    g.fillRect(-11, -4, 20, 6);
    g.restore();
    // pirita
    for (var i = 0; i < 6; i++)
      C.rrShape(
        g,
        7286 + (i % 3) * 5,
        by - 14 - Math.floor(i / 3) * 5,
        6,
        6,
        1,
        i % 2 ? "#c9b26a" : "#a8934c",
        { prints: 0, edge: false }
      );
    // luchador de pelo rosado (combate cuando se toca)
    var pu = on("luchador") ? Math.sin((t - IS.acts.luchador) * 14) : 0;
    g.save();
    g.translate(7268, by - 8);
    g.fillStyle = "#f4f2ee";
    g.beginPath();
    g.moveTo(-10, 0);
    g.lineTo(-4, -40);
    g.lineTo(8, -40);
    g.lineTo(14, 0);
    g.lineTo(6, 0);
    g.lineTo(2, -26);
    g.lineTo(-2, 0);
    g.closePath();
    g.fill();
    g.strokeStyle = OUT;
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = "#3fa8a0";
    g.fillRect(-5, -44, 14, 4);
    g.fillStyle = "#cfd8d4";
    g.fillRect(-5, -66, 14, 22);
    g.fillStyle = "#a06a8a";
    g.fillRect(-6, -66, 4, 16);
    g.fillRect(8, -66, 4, 16);
    g.strokeStyle = "#cfd8d4";
    g.lineWidth = 5;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(9, -62);
    g.lineTo(26 + pu * 6, -76 - pu * 4);
    g.stroke();
    g.beginPath();
    g.moveTo(-5, -62);
    g.lineTo(-12, -50);
    g.stroke();
    g.fillStyle = "#2f4a7a";
    g.beginPath();
    g.arc(27 + pu * 6, -78 - pu * 4, 4, 0, 7);
    g.fill();
    C.ellShape(g, 2, -74, 7, 8, "#d8e2de", { prints: 0, edge: false });
    g.strokeStyle = "#2f4a7a";
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(-3, -76);
    g.lineTo(7, -76);
    g.moveTo(-3, -72);
    g.lineTo(7, -72);
    g.stroke();
    g.fillStyle = "#e07aa0";
    for (i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(-6 + i * 3, -80);
      g.lineTo(-5 + i * 3, -90 - (i % 2) * 3);
      g.lineTo(-2 + i * 3, -80);
      g.fill();
    }
    if (on("luchador")) {
      g.strokeStyle = "rgba(255,255,255,0.8)";
      g.lineWidth = 1.5;
      for (i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(34, -82 + i * 5);
        g.lineTo(50 + Math.random() * 8, -82 + i * 5);
        g.stroke();
      }
    }
    g.restore();
    // minifigura con mascara de jabali y espadas (salta)
    var hop = on("mini") ? Math.abs(Math.sin((t - IS.acts.mini) * 10)) * 10 : 0;
    g.save();
    g.translate(7302, by - 8 - hop);
    g.fillStyle = "#2a3346";
    g.fillRect(-5, -12, 10, 12);
    g.fillStyle = "#e8b28a";
    g.fillRect(-6, -24, 12, 12);
    g.fillStyle = "#9aa0aa";
    g.beginPath();
    g.arc(0, -29, 6, 0, 7);
    g.fill();
    g.fillStyle = "#6f7480";
    g.beginPath();
    g.moveTo(-6, -33);
    g.lineTo(-8, -38);
    g.lineTo(-3, -34);
    g.moveTo(6, -33);
    g.lineTo(8, -38);
    g.lineTo(3, -34);
    g.fill();
    g.fillStyle = "#2f6fc0";
    g.fillRect(-3, -30, 2, 2);
    g.fillRect(2, -30, 2, 2);
    var sw = on("mini") ? (t - IS.acts.mini) * 12 : 0.4;
    g.strokeStyle = "#d8dde4";
    g.lineWidth = 1.5;
    [0, 1].forEach(function (s) {
      g.save();
      g.translate(s ? 6 : -6, -18);
      g.rotate(s ? sw : -sw);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -16);
      g.stroke();
      g.restore();
    });
    g.restore();
    // figura de pelo largo y ojos rojos (aura)
    g.save();
    g.translate(7338, by - 4);
    if (on("largo")) {
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 0.5 + 0.3 * Math.sin(t * 10);
      g.drawImage(C.glow("#ff3030"), -40, -110, 80, 110);
      g.restore();
    }
    g.fillStyle = "#5a2a6a";
    g.beginPath();
    g.moveTo(-10, 0);
    g.lineTo(-7, -34);
    g.lineTo(9, -34);
    g.lineTo(12, 0);
    g.closePath();
    g.fill();
    g.fillStyle = "#6a1a1a";
    g.fillRect(-7, -38, 16, 4);
    g.fillStyle = "#e8d8d0";
    g.fillRect(-7, -58, 16, 20);
    g.fillStyle = "#c9a030";
    g.beginPath();
    g.arc(-8, -56, 4, 0, 7);
    g.arc(10, -56, 4, 0, 7);
    g.fill();
    g.fillStyle = "#2a1a1a";
    g.beginPath();
    g.moveTo(-8, -62);
    g.lineTo(-11, -40);
    g.lineTo(-5, -50);
    g.lineTo(7, -50);
    g.lineTo(13, -40);
    g.lineTo(10, -62);
    g.closePath();
    g.fill();
    C.ellShape(g, 1, -66, 6, 7, "#e8d8d0", { prints: 0, edge: false });
    g.fillStyle = "#2a1a1a";
    g.beginPath();
    g.ellipse(1, -72, 8, 4, 0, Math.PI, 0);
    g.fill();
    g.fillStyle = on("largo") ? "#ff4040" : "#c82828";
    g.fillRect(-3, -67, 2, 1.5);
    g.fillRect(3, -67, 2, 1.5);
    g.restore();
    // roca gris con pulpo de bronce
    C.ellShape(g, 7378, by - 10, 24, 12, "#7d7a72", { prints: 0, hi: 0.2 });
    g.save();
    g.translate(7378, by - 22);
    g.strokeStyle = "#8a6a2a";
    g.lineWidth = 2.2;
    g.lineCap = "round";
    var wig = on("pulpo") ? 1 : 0.25;
    for (i = 0; i < 8; i++) {
      var a0 = Math.PI * (0.05 + (i / 8) * 0.9);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(
        Math.cos(a0) * 10,
        4 + Math.sin(t * 6 + i) * 3 * wig,
        Math.cos(a0) * 18 + Math.sin(t * 5 + i) * 3 * wig,
        6 + Math.cos(t * 4 + i) * 2 * wig
      );
      g.stroke();
    }
    C.ellShape(g, 0, -6, 7, 8, "#a8843a", { prints: 0, hi: 0.5 });
    g.restore();
    // reloj de arena (se da vuelta)
    var fl = on("arena") ? N.clamp((t - (IS.acts.arena - 4)) / 1, 0, 1) : 0;
    g.save();
    g.translate(7410, by - 32);
    g.rotate(Math.PI * N.ease(fl));
    g.fillStyle = "rgba(225,240,248,0.7)";
    g.strokeStyle = "rgba(110,130,145,0.8)";
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(-12, -30);
    g.lineTo(12, -30);
    g.quadraticCurveTo(12, -6, 2, 0);
    g.quadraticCurveTo(12, 6, 12, 30);
    g.lineTo(-12, 30);
    g.quadraticCurveTo(-12, 6, -2, 0);
    g.quadraticCurveTo(-12, -6, -12, -30);
    g.closePath();
    g.fill();
    g.stroke();
    var sand = fl > 0.99 ? Math.min(1, (N.time - (IS.acts.arena - 3)) / 3) : 0;
    g.fillStyle = "#c9a882";
    g.beginPath();
    g.moveTo(-11, 30);
    g.lineTo(11, 30);
    g.lineTo(11, 30 - 16 * (1 - sand) - 2);
    g.lineTo(-11, 30 - 16 * (1 - sand) - 2);
    g.fill();
    if (sand > 0 && sand < 1) {
      g.fillRect(-1, -2, 2, 20);
      g.beginPath();
      g.moveTo(-9, -30 + 0);
      g.lineTo(9, -30);
      g.lineTo(9, -30 + 14 * sand);
      g.lineTo(-9, -30 + 14 * sand);
      g.fill();
    }
    g.restore();
    // roca naranja con dragoncito de bronce (aletea y echa fuego)
    C.ellShape(g, 7438, by - 12, 22, 13, "#c9702e", { prints: 0, hi: 0.25 });
    g.save();
    g.translate(7438, by - 26);
    var flap = on("dragon") ? Math.sin(t * 18) * 0.6 : Math.sin(t * 1.2) * 0.08;
    g.fillStyle = "#a8843a";
    [-1, 1].forEach(function (s) {
      g.save();
      g.rotate(s * (0.5 + flap));
      g.beginPath();
      g.moveTo(0, -4);
      g.lineTo(s * 16, -20);
      g.lineTo(s * 12, -6);
      g.closePath();
      g.fill();
      g.restore();
    });
    C.ellShape(g, 0, -4, 6, 7, "#b8943a", { prints: 0, hi: 0.5 });
    C.ellShape(g, 5, -13, 4, 4, "#b8943a", { prints: 0 });
    g.restore();
    if (on("dragon") && Math.random() < 0.5)
      FX().add({
        type: "spark",
        x: N.near(7448),
        y: by - 40,
        vx: N.rnd(40, 90),
        vy: N.rnd(-20, 10),
        s: N.rnd(6, 12),
        life: 0.5,
        c: N.pick(["#ff9a30", "#ffd060"]),
        top: true,
      });
    // roca volcanica negra adelante (brilla)
    C.ellShape(g, 7346, by + 4, 26, 11, "#2a2a2c", { prints: 0, hi: 0.15 });
    if (on("lava")) {
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 0.5 + 0.4 * Math.sin(t * 8);
      g.drawImage(C.glow("#ff6a20"), 7316, by - 20, 60, 46);
      g.restore();
    }
    g.restore();
  }
  async function issottaShow(wx) {
    if (IS.show) return;
    IS.show = 1;
    N.director.exclusive = true;
    var cx = N.near(7340, wx),
      cam = N.cam;
    await cam.look(cx, 1150, 5.2, 3.5);
    cam.hold = true;
    say(cx, 1075, "El escritorio de Issotta", 2.4);
    await N.wait(1.5);
    var seq = [
      ["luchador", "¡Técnica de combate!"],
      ["mini", "¡Jabalí al ataque!"],
      ["largo", "…"],
      ["pulpo", "*mueve los tentáculos*"],
      ["arena", "El tiempo vuela en el lab"],
      ["dragon", "¡Grrr!"],
      ["lava", "Roca volcánica del Copahue"],
    ];
    var X0 = {
      luchador: 7270,
      mini: 7302,
      largo: 7338,
      pulpo: 7378,
      arena: 7410,
      dragon: 7438,
      lava: 7346,
    };
    for (var i = 0; i < seq.length; i++) {
      act(seq[i][0], seq[i][0] === "arena" ? 4.5 : 2.6);
      say(N.near(X0[seq[i][0]], wx), 1110, seq[i][1], 2);
      N.music.sfx(seq[i][0] === "lava" ? "thud" : "pop");
      await N.wait(1.6);
    }
    await N.wait(2);
    cam.hold = false;
    await cam.look(cx, 1080, 1, 4);
    IS.show = 0;
    N.director.exclusive = false;
  }

  /* ---------- toques ---------- */
  X.tap = function (wx, wy) {
    var xb = N.wrapX(wx),
      S = L.spots;
    if (photoView) { photoView = null; return true; }
    if (inR(MURAL, xb, wy)) {
      if (!photos.length) { say(wx, wy - 40, "Todavía no hay fotos: toca la cámara del mesón de reactivos", 3); return true; }
      var idx = Math.max(0, Math.min(photos.length - 1, Math.floor((wy - MURAL[1] - 42) / 96) * 2 + (xb - MURAL[0] > 110 ? 1 : 0)));
      photoView = { p: photos[idx], t0: N.time }; N.music.sfx("pop"); return true;
    }
    if (
      cookie &&
      Math.abs(xb - cookie.x) < 110 &&
      Math.abs(wy - cookie.y) < 110
    ) {
      var n = cookieCount(true);
      cookie = null;
      FX().confetti(wx, wy, 30, 60);
      N.music.sfx("sparkle");
      say(
        wx,
        wy - 40,
        "¡Encontraste la galleta! Galletas encontradas hoy: " + n,
        3.2
      );
      return true;
    }
    if (inR(S.issotta, xb, wy)) {
      if (IS.show) {
        var best = null,
          bd = 1e9,
          P = {
            luchador: 7270,
            mini: 7302,
            largo: 7338,
            pulpo: 7378,
            arena: 7410,
            dragon: 7438,
          };
        for (var k in P) {
          var d = Math.abs(P[k] - xb);
          if (d < bd) {
            bd = d;
            best = k;
          }
        }
        act(best, best === "arena" ? 4.5 : 2.6);
        N.music.sfx("pop");
      } else issottaShow(wx);
      return true;
    }
    if (inR(S.advent, xb, wy)) {
      advTap(wx, wy, xb);
      return true;
    }
    for (var gi = 0; gi < giftsR.length; gi++)
      if (inR(giftsR[gi], xb, wy)) {
        giftTap(wx, wy);
        return true;
      }
    if (
      Math.abs(xb - TREE.x) < 200 &&
      wy > TREE.y - TREE.h &&
      wy < TREE.y - 120
    ) {
      N.music.sfx("bells");
      FX().sparkles(wx, wy, 14, 100);
      say(
        wx,
        wy,
        "Día " + X.decDay() + ": el árbol tiene más adornos cada día",
        2.8
      );
      return true;
    }
    if (Math.abs(xb - MICRO.x) < 55 && wy > MICRO.y - 140 && wy < MICRO.y + 5) {
      N.fx.tvShow("micro", 22);
      N.music.sfx("pop");
      say(wx, wy - 60, "Mira la TV: ¡en vivo desde el microscopio!", 2.8);
      return true;
    }
    if (Math.abs(xb - CAM.x) < 40 && wy > CAM.y - 90 && wy < CAM.y + 5) {
      groupPhoto();
      return true;
    }
    if (Math.abs(xb - PETRI.x) < PETRI.rx + 10 && Math.abs(wy - PETRI.y) < 40) {
      var sp = N.pick(N.SPECIES);
      colonies.push({
        x: N.rnd(-1, 1),
        y: N.rnd(-1, 1),
        c: sp.col,
        t: Date.now(),
      });
      if (colonies.length > 40) colonies.shift();
      saveColonies();
      say(wx, wy - 40, "Sembraste " + sp.name + " (crece en 10 min)", 3);
      N.music.sfx("pop");
      return true;
    }
    return false;
  };
  function giftTap(wx, wy) {
    if (!cooled("gift", 15)) return;
    var def = N.pick(N.freePeople());
    if (!def) {
      say(wx, wy - 60, "Este regalo es… ¡secreto!", 2.4);
      return;
    }
    say(wx, wy - 60, "Para: " + def.name + " ♥", 2.6);
    N.music.sfx("sparkle");
    (async function () {
      await N.wait(1.2);
      var y = N.LAB.walkY[0],
        p = N.spawnPerson(def, H.offR(), y, {});
      await p.walkTo(wx + 140, y);
      p.faceTo(wx);
      await p.say(
        N.pick([
          "¿Para mí? ¡Gracias, amigo secreto!",
          "¡Me encanta!",
          "¿Quién habrá sido…?",
        ]),
        2.4
      );
      p.hold("gift", true);
      FX().hearts(p.x, p.y - p.hw * 1.1, 5);
      p.do("cheer", 1.6);
      await N.wait(1.6);
      await H.exit(p, "r");
    })();
  }
  function advTap(wx, wy, xb) {
    var r = L.spots.advent,
      day = X.decDay(),
      cols = 6,
      rows = 4,
      cw = r[2] / cols,
      rh = (r[3] - 46) / rows;
    var cx = Math.floor((xb - r[0]) / cw),
      cy = Math.floor((wy - r[1] - 46) / rh);
    if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) {
      say(wx, wy - 40, "Calendario de adviento del lab", 2.4);
      return;
    }
    var n = ADV_POS[cy * cols + cx] + 1;
    if (!day || n > day) {
      say(
        wx,
        wy - 40,
        day
          ? "¡Todavía no! Faltan " + (n - day) + " días para abrir la " + n
          : "El calendario se abre en diciembre",
        2.4
      );
      return;
    }
    advOpenAnim[n] = N.time;
    store("adv." + X.today().y + "." + n, true);
    var c = ADV[n - 1];
    if (c === "bact") {
      var b = N.spawnBact(N.pick(N.SPECIES), wx, wy + 700, {
        len: 90,
        fly: true,
        alt: 700,
        fadeIn: true,
        label: 99,
        hat: "santa",
      });
      N.wait(0.8)
        .then(function () {
          return b.say("¡Día " + n + "! Yo era la sorpresa", 2.4);
        })
        .then(function () {
          return b.walkTo(wx + N.rnd(-500, 500), wy + 900, 0.4);
        })
        .then(function () {
          b.leave();
        });
    } else say(wx, wy - 40, "Día " + n + ": " + c, 4);
    FX().sparkles(wx, wy, 10, 40);
    N.music.sfx("sparkle");
    if (n === 24) FX().confetti(wx, wy, 40, 150);
  }
  /* ---------- 6. foto grupal: todo el lab + Viejito Pascuero + gruñon, poses chistosas, al mural ---------- */
  var MURAL = [9360, 520, 220, 430], photos = [], photoView = null;
  function loadPhotos() { var arr = store("fotos2") || []; photos = arr.map(function (p) { var im = new Image(); im.src = p.src; return { im: im, src: p.src, f: p.f }; }); }
  function savePhotos() {   // si la memoria de la pantalla no alcanza, se borran las fotos mas antiguas
    while (photos.length) {
      try { localStorage.setItem("navidad.fotos2", JSON.stringify(photos.map(function (p) { return { src: p.src, f: p.f }; }))); return; }
      catch (e) { photos.pop(); }
    }
  }
  async function groupPhoto() {
    if (!cooled("foto", 40) || N.director.exclusive) return;
    N.director.exclusive = true;
    var cam = N.cam, v = cam.view(), cx = v.x0 + v.w / 2;
    cam.hold = true;
    say(N.near(CAM.x), CAM.y - 120, "¡Foto grupal! Todos a sus puestos", 2.6);
    // los que estan sentados se levantan
    N.actors.forEach(function (a) { if (a.d && a.sit && !a.dead) a.leave(); });
    await N.wait(1.2);
    var defs = N.shuffle(N.freePeople()), people = [], back = Math.ceil(defs.length / 2);
    defs.forEach(function (d, i) {
      var row = i < back ? 0 : 1, n = row ? defs.length - back : back, k = row ? i - back : i;
      var y = row ? 1790 : 1660, x = cx + (k - (n - 1) / 2) * (row ? 300 : 330) + (row ? 150 : 0);
      var p = N.spawnPerson(d, N.chance(0.5) ? v.x0 - 300 : v.x1 + 300, y, { acc: N.pick(N.ACC_LIST), scarf: N.chance(0.3) });
      p.walkTo(x, y, 1.6).then(function () { p.face = x < cx ? 1 : -1; });
      people.push(p);
    });
    var santa = N.spawnChar("pascuero", v.x0 - 300, 1800, { h: N.depthH(1800) * 0.85 }), grinch = N.spawnChar("grunon", v.x1 + 300, 1800, { h: N.depthH(1800) * 0.7 });
    santa.walkTo(cx - (back * 330) / 2 - 450, 1800, 1.6); grinch.walkTo(cx + (back * 330) / 2 + 450, 1800, 1.6);
    await N.until(function () { return people.every(function (p) { return !p.path; }) && !santa.path && !grinch.path; }, 10);
    people.forEach(function (p) { p.face = 1; });
    say(cx, 1000, "3…", 0.9); await N.wait(1);
    say(cx, 1000, "2…", 0.9); await N.wait(1);
    say(cx, 1000, "1… ¡Feliz Navidaaad!", 1.2);
    var POSES = ["cheer", "jump", "wave", "dance", "point", "shrug", "seal", "stretch"];
    people.forEach(function (p) { p.do(N.pick(POSES), 4); p.mouth = 1; p.talk = 1.2; if (N.chance(0.35)) p.hold(N.pick(["mug", "gift", "candy", "star", "cookie", "flask"])); });
    santa.jumpT = 1.2; grinch.jumpT = 1.2; santa.say("¡Jo, jo, jo!", 2); grinch.say("…bueno, una foto.", 2);
    await N.wait(0.6);
    // toma la foto (sin el flash) y la guarda en el mural
    try {
      var src = document.getElementById("c"), th = C.canvas(1280, 720), tg = th.getContext("2d"); tg.imageSmoothingQuality = "high"; tg.drawImage(src, 0, 0, 1280, 720);
      var url = th.toDataURL("image/jpeg", 0.82), im = new Image(); im.src = url;
      var d = new Date(), f = d.getDate() + "/" + (d.getMonth() + 1) + " " + d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2);
      photos.unshift({ im: im, src: url, f: f }); if (photos.length > 8) photos.length = 8; savePhotos();
    } catch (e) {}
    N.music.sfx("pop"); polaroid = 3.5; freeze = 1.4;
    await N.wait(3.5);
    people.forEach(function (p) { p.walkTo(N.chance(0.5) ? v.x0 - 300 : v.x1 + 300, p.y, 1.2).then(function () { p.leave(); }); });
    santa.walkTo(v.x0 - 300, 1800, 1.2).then(function () { santa.leave(); }); grinch.walkTo(v.x1 + 300, 1800, 1.2).then(function () { grinch.leave(); });
    say(N.near(MURAL[0] + 110), MURAL[1] - 20, "¡La foto quedó en el mural!", 2.6);
    cam.hold = false; N.director.exclusive = false;
  }

  /* ---------- inicio ---------- */
  X.init = function () {
    D = N.director;
    H = D.h;
    var s0 = N.CH / 2160;
    buildPeople();
    buildAnimals(Math.round(900 * s0 * 1.1));
    addEvents();
    // los efectos especiales de los personajes del juego copahue quedaron desactivados (solo quedan sus frases)
    ["recitalAbraham", "kpopCamila", "dosCelias", "ninosPrisci", "coroYasna"].forEach(function (k) { delete D.EVENTS[k]; });
    loadColonies();
    loadPhotos();
    var kk = Math.min(1, s0);
    // mural de fotos (corcho con polaroids)
    N.add({ scene: "lab", static: true, pk: "mural", z: 5, bx0: MURAL[0] - 10, bx1: MURAL[0] + MURAL[2] + 10, draw: function (g) {
      var r = MURAL; g.save();
      g.fillStyle = "rgba(60,40,30,0.1)"; g.fillRect(r[0] + 6, r[1] + 8, r[2], r[3]);
      g.fillStyle = "#c79a64"; g.fillRect(r[0], r[1], r[2], r[3]); g.strokeStyle = "#8a6038"; g.lineWidth = 8; g.strokeRect(r[0], r[1], r[2], r[3]);
      g.fillStyle = "rgba(90,60,30,0.25)"; for (var i = 0; i < 40; i++) g.fillRect(r[0] + (i * 53) % r[2], r[1] + (i * 37) % r[3], 3, 3);
      g.fillStyle = "#fff8e0"; g.font = "bold 22px 'Trebuchet MS', sans-serif"; g.textAlign = "center"; g.fillText("Fotos del lab", r[0] + r[2] / 2, r[1] + 28);
      if (!photos.length) { g.fillStyle = "rgba(255,255,255,0.75)"; g.font = "16px sans-serif"; g.fillText("(toca la cámara", r[0] + r[2] / 2, r[1] + 200); g.fillText("del mesón)", r[0] + r[2] / 2, r[1] + 220); }
      photos.forEach(function (p, i) {
        var col = i % 2, row = Math.floor(i / 2), px = r[0] + 12 + col * 102, py = r[1] + 42 + row * 96, w = 94, h = 82;
        g.save(); g.translate(px + w / 2, py + h / 2); g.rotate(((i * 7) % 5 - 2) * 0.04);
        g.fillStyle = "#fbfaf6"; g.fillRect(-w / 2, -h / 2, w, h);
        if (p.im.complete) g.drawImage(p.im, -w / 2 + 5, -h / 2 + 5, w - 10, (w - 10) * 9 / 16);
        g.fillStyle = "#c8262e"; g.beginPath(); g.arc(0, -h / 2 + 3, 4, 0, 7); g.fill();
        g.fillStyle = "#5a4a40"; g.font = "11px sans-serif"; g.fillText(p.f, 0, h / 2 - 6);
        g.restore();
      });
      g.restore();
    } });
    // marcador fijo arriba a la izquierda: cuenta regresiva y galletas encontradas hoy
    N.add({ scene: "lab", layer: "screen", draw: function (g) {
      var F = N.UI, cd = X.countdown(), l1 = /^[0-9]+$/.test(cd[0]) ? "Faltan " + cd[0] + " " + cd[1] : cd[0] + " " + cd[1];
      var n = cookieCount(false), l2 = "Galletas encontradas hoy: " + n;
      var x0 = 16 * F, y0 = (N.DEBUG ? 48 : 14) * F, fs = Math.round(22 * F);
      g.save(); g.font = "bold " + fs + "px 'Trebuchet MS', sans-serif";
      var w = Math.max(g.measureText(l1).width, g.measureText(l2).width) + 60 * F, h = 78 * F;
      g.globalAlpha = 0.88; g.fillStyle = "#1d3b2a"; g.beginPath(); C.rrect(x0, y0, w, h, 14 * F)(g); g.fill();
      g.globalAlpha = 1; g.strokeStyle = "rgba(242,201,76,0.8)"; g.lineWidth = 2 * F; g.stroke();
      // arbolito y galletita dibujados (la TV no tiene emojis nuevos)
      g.fillStyle = "#4fa65a"; g.beginPath(); g.moveTo(x0 + 16 * F, y0 + 34 * F); g.lineTo(x0 + 26 * F, y0 + 12 * F); g.lineTo(x0 + 36 * F, y0 + 34 * F); g.fill();
      g.fillStyle = "#f2c94c"; g.beginPath(); g.arc(x0 + 26 * F, y0 + 12 * F, 3 * F, 0, 7); g.fill();
      g.fillStyle = "#b8743a"; g.beginPath(); g.arc(x0 + 26 * F, y0 + 56 * F, 9 * F, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(x0 + 23 * F, y0 + 54 * F, 1.6 * F, 0, 7); g.arc(x0 + 29 * F, y0 + 54 * F, 1.6 * F, 0, 7); g.fill();
      g.fillStyle = "#fff8e0"; g.textBaseline = "middle"; g.textAlign = "left";
      g.fillText(l1, x0 + 46 * F, y0 + 24 * F); g.fillStyle = "#f2c94c"; g.fillText(l2, x0 + 46 * F, y0 + 56 * F);
      g.restore();
    } });
    // foto en grande al tocar el mural
    N.add({ scene: "lab", layer: "screen", draw: function (g) {
      if (!photoView) return;
      var k = N.time - photoView.t0; if (k > 8) { photoView = null; return; }
      var a = Math.min(1, k / 0.3, (8 - k) / 0.4), F = N.UI, w = N.CW * 0.62, h = w * 9 / 16, x0 = (N.CW - w) / 2, y0 = (N.CH - h) / 2 - 30 * F;
      g.save(); g.globalAlpha = a; g.fillStyle = "rgba(0,0,0,0.45)"; g.fillRect(0, 0, N.CW, N.CH);
      g.fillStyle = "#fbfaf6"; g.fillRect(x0 - 24 * F, y0 - 24 * F, w + 48 * F, h + 110 * F);
      if (photoView.p.im.complete) g.drawImage(photoView.p.im, x0, y0, w, h);
      g.fillStyle = "#3a2a22"; g.font = "italic 700 " + Math.round(36 * F) + "px 'Trebuchet MS', sans-serif"; g.textAlign = "center";
      g.fillText("Lab — Navidad 2026 · " + photoView.p.f, N.CW / 2, y0 + h + 62 * F);
      g.restore();
    } });
    // arbol de Navidad
    N.add({
      scene: "lab",
      static: true,
      pk: "arbol",
      z: TREE.y,
      bx0: TREE.x - 300,
      bx1: TREE.x + 300,
      draw: function (g) {
        var day = X.decDay();
        if (day !== treeDay) {
          treeCache = buildTree(day, kk * 1.2);
          treeDay = day;
        }
        g.drawImage(
          treeCache.c,
          TREE.x - treeCache.w / 2,
          TREE.y - treeCache.h + 10,
          treeCache.w,
          treeCache.h
        );
        g.save();
        g.globalCompositeOperation = "lighter";
        for (var i = 0; i < 14; i++) {
          var yy = TREE.y - 260 - ((i * 53) % 620),
            half = 200 * (1 - (TREE.y - 150 - yy) / 900),
            xx = Math.sin(i * 2.3) * half * 0.8,
            v = 0.4 + 0.4 * Math.sin(N.time * 1.5 + i);
          g.globalAlpha = v;
          g.drawImage(
            C.glow(["#ffd27a", "#ff7a7a", "#7ad4ff"][i % 3]),
            TREE.x + xx - 22,
            yy - 22,
            44,
            44
          );
        }
        g.restore();
      },
    });
    // calendario de adviento
    N.add({
      scene: "lab",
      static: true,
      pk: "adviento",
      z: 5,
      bx0: L.spots.advent[0] - 10,
      bx1: L.spots.advent[0] + L.spots.advent[2] + 10,
      draw: function (g) {
        var r = L.spots.advent,
          day = X.decDay(),
          cols = 6,
          rows = 4,
          cw = r[2] / cols,
          rh = (r[3] - 46) / rows;
        g.save();
        g.fillStyle = "rgba(60,40,30,0.1)";
        g.fillRect(r[0] + 6, r[1] + 8, r[2], r[3]);
        g.fillStyle = "#b8323a";
        g.fillRect(r[0], r[1], r[2], r[3]);
        g.strokeStyle = OUT;
        g.lineWidth = 3;
        g.strokeRect(r[0], r[1], r[2], r[3]);
        g.fillStyle = "#fff8e0";
        g.font = "bold 26px 'Trebuchet MS', sans-serif";
        g.textAlign = "center";
        g.fillText("Adviento", r[0] + r[2] / 2, r[1] + 32);
        for (var i = 0; i < 24; i++) {
          var n = ADV_POS[i] + 1,
            x = r[0] + (i % cols) * cw + 4,
            y = r[1] + 46 + Math.floor(i / cols) * rh + 4,
            w = cw - 8,
            h = rh - 8;
          var open =
            n <= day &&
            (n < day ||
              store("adv." + X.today().y + "." + n) ||
              advOpenAnim[n]);
          g.fillStyle = open ? "#5a1a1e" : n === day ? "#f2c94c" : "#2f7a3e";
          g.fillRect(x, y, w, h);
          if (open) {
            var c = ADV[n - 1];
            g.fillStyle = c === "bact" ? "#e6c43c" : "#f6f3ee";
            g.beginPath();
            g.arc(x + w / 2, y + h / 2, 8, 0, 7);
            g.fill();
            var oa = advOpenAnim[n]
              ? Math.min(1, (N.time - advOpenAnim[n]) / 0.5)
              : 1;
            g.fillStyle = "#2f7a3e";
            g.fillRect(x, y, w * 0.25 * (1 - oa) + 3, h);
          }
          g.fillStyle = open ? "#d8b8a0" : "#fff8e0";
          g.font = "bold 20px sans-serif";
          g.fillText(String(n), x + w / 2, y + h - 8);
        }
        g.restore();
      },
    });
    // escritorio de Issotta, microscopio, camara, placa Petri y galleta escondida
    N.add({
      scene: "lab",
      static: true,
      pk: "issotta",
      z: L.deskZ + 2,
      bx0: 7220,
      bx1: 7480,
      draw: drawIssotta,
    });
    N.add({
      scene: "lab",
      static: true,
      pk: "bancos",
      z: 6,
      bx0: 2500,
      bx1: 4700,
      draw: function (g) {
        drawMicro(g, MICRO.x, MICRO.y);
        drawPetri(g);
        drawCamera(g, CAM.x, CAM.y);
      },
    });
    N.add({
      scene: "lab",
      static: true,
      pk: "galleta",
      z: 1200,
      update: function () {
        if (!cookie && N.time > (this.next || 30)) {
          hideCookie();
          this.next = N.time + N.rnd(180, 300);
        }
        if (cookie && N.time - cookie.t0 > 240) {
          cookie = null;
        }
      },
      draw: function (g) {
        if (!cookie) return;
        g.save();
        g.translate(cookie.x, cookie.y);
        g.rotate(cookie.tilt);
        C.draw(g, N.PROPS.cookie, 0, 0, 0, 520);
        g.restore();
      },
    });
    // fuegos artificiales en la ventana
    var win = [4822, 545, 1256, 765];
    N.add({
      scene: "lab",
      static: true,
      pk: "fuegos",
      z: 1.2,
      bx0: 4800,
      bx1: 6100,
      update: function (dt) {
        if (fireworksOn() && Math.random() < dt / 1.3) {
          var x = win[0] + N.rnd(80, win[2] - 80),
            y = win[1] + N.rnd(80, 360),
            col = N.pick([
              "#ff5a5a",
              "#ffd25a",
              "#5ad1ff",
              "#7dff8a",
              "#ff8ae0",
              "#ffffff",
            ]);
          for (var i = 0; i < 26; i++) {
            var a = (i / 26) * Math.PI * 2,
              v = N.rnd(120, 200);
            fw.push({
              x: x,
              y: y,
              vx: Math.cos(a) * v,
              vy: Math.sin(a) * v,
              t: 0,
              c: col,
            });
          }
        }
        for (var j = fw.length - 1; j >= 0; j--) {
          var p = fw[j];
          p.t += dt;
          p.vy += 120 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.98;
          if (p.t > 1.6) fw.splice(j, 1);
        }
      },
      draw: function (g) {
        if (!fw.length) return;
        g.save();
        g.beginPath();
        g.rect(win[0], win[1], win[2], win[3]);
        g.clip();
        g.globalCompositeOperation = "lighter";
        fw.forEach(function (p) {
          g.globalAlpha = Math.max(0, 1 - p.t / 1.6);
          g.drawImage(C.glow(p.c), p.x - 10, p.y - 10, 20, 20);
        });
        g.restore();
      },
    });
    // flash y polaroid de la selfie (pantalla)
    N.add({
      scene: "lab",
      layer: "screen",
      update: function (dt) {
        if (polaroid > 0) polaroid -= dt;
      },
      draw: function (g) {
        if (polaroid <= 0) return;
        var k = 3.5 - polaroid,
          F = N.UI;
        if (k < 0.4) {
          g.fillStyle = "rgba(255,255,255," + (1 - k / 0.4) + ")";
          g.fillRect(0, 0, N.CW, N.CH);
        }
        var a = Math.min(1, polaroid / 0.5);
        g.save();
        g.globalAlpha = a;
        var m = 30 * F;
        g.strokeStyle = "#fbfaf6";
        g.lineWidth = m * 2;
        g.strokeRect(m, m, N.CW - m * 2, N.CH - m * 2);
        g.fillStyle = "#fbfaf6";
        g.fillRect(0, N.CH - 120 * F, N.CW, 120 * F);
        g.fillStyle = "#3a2a22";
        g.font =
          "italic 700 " + Math.round(44 * F) + "px 'Trebuchet MS', sans-serif";
        g.textAlign = "center";
        g.fillText("Lab — Navidad 2026", N.CW / 2, N.CH - 50 * F);
        g.restore();
      },
    });
    N.freezeLeft = function (dt) {
      if (freeze > 0) {
        freeze -= dt;
        return true;
      }
      return false;
    };
  };
  X.dropPaper = function (x, y) {
    var t0 = N.time,
      rot = N.rnd(-0.6, 0.6),
      dx = N.rnd(-30, 30);
    N.add({
      x: x,
      z: y - 30,
      draw: function (g) {
        var k = N.time - t0;
        if (k > 25) {
          this.dead = true;
          return;
        }
        g.save();
        g.globalAlpha = Math.min(1, (25 - k) / 2);
        N.clay.draw(g, N.PROPS.paper, x + dx, y - 6, rot + 1.5, 520);
        g.restore();
      },
    });
  };
  X.poof = function (p, txt) {
    for (var i = 0; i < 14; i++)
      FX().add({
        type: "smoke",
        x: p.x + N.rnd(-60, 60),
        y: p.y - p.hw * N.rnd(0.2, 0.8),
        vx: N.rnd(-40, 40),
        vy: N.rnd(-60, -20),
        s: N.rnd(18, 30),
        life: 0.9,
        a: 0.8,
        c: "rgba(255,255,255,0.6)",
      });
    N.music.sfx("pop");
    if (txt) N.bubble(p, txt, 1.8);
  };
})();
