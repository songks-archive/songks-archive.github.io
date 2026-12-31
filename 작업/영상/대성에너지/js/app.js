{
  const $ = (i) => document.getElementById(i),
    v = $("v");
  // 영상 장면 목록: [시작 초, 이름, 그림]
  const ch = [
    [0, "할아버지의 은퇴", "s2"],
    [13.3, "한파 면접", "s3"],
    [23, "또 떨어지면 어떡하지", "s4"],
    [29.4, "추워도 합격", "s5"],
    [36, "첫 출근", "s6"],
    [40.6, "선배의 인사", "s7"],
    [45.8, "따뜻한 집", "s8"],
  ];
  $("ch").innerHTML = ch
    .map(
      (c, i) =>
        `<button type="button" style="--n:${((ch[i + 1] || [57.25])[0] - c[0]).toFixed(1)}"><i style="background-image:url(images/${c[2]}.webp)"></i>${c[1]}</button>`,
    )
    .join("");
  const bs = [...$("ch").children];
  const seek = (t) => {
    v.currentTime = t;
    v.play().catch(() => {});
  };
  // 중간 이동이 안 되는 곳에서는 영상을 통째로 받아서 이동
  let want = 0,
    got = null;
  const jump = async (t) => {
    want = t;
    v.play().catch(() => {});
    if (!v.readyState) await new Promise((r) => v.addEventListener("loadedmetadata", r, { once: true }));
    const k = v.seekable;
    if (k.length && k.end(k.length - 1) >= t) return seek(want);
    got ??= fetch("images/film.mp4")
      .then((r) => r.blob())
      .then(
        (b) =>
          new Promise((ok, no) => {
            v.addEventListener("loadedmetadata", ok, { once: true });
            v.addEventListener("error", no, { once: true });
            v.src = URL.createObjectURL(b);
          }),
      );
    try {
      await got;
      seek(want);
    } catch {
      if (v.error) {
        v.src = "images/film.mp4";
        v.play().catch(() => {});
      }
    }
  };
  bs.forEach((b, i) => (b.onclick = () => jump(ch[i][0] + 0.05)));
  v.ontimeupdate = () => {
    const n = ch.findLastIndex((c) => v.currentTime >= c[0]);
    bs.forEach((b, i) => b.classList.toggle("on", i === n && v.currentTime > 0));
  };

  // 첫 화면에서 스크롤을 내리면 영상 자리로 가서 바로 재생, 2초 뒤부터 더 내려갈 수 있음
  const film = $("film"),
    HOLD = 2000;
  let armed = !matchMedia("(prefers-reduced-motion:reduce)").matches,
    until = 0;
  const play = async () => {
    try {
      await v.play();
    } catch (e) {
      if (e.name !== "NotAllowedError") return;
      v.muted = true;
      $("snd").hidden = false;
      v.play().catch(() => {});
    }
  };
  const start = () => {
    armed = false;
    until = performance.now() + HOLD;
    film.scrollIntoView();
    play();
  };
  const down = (e) => {
    if (performance.now() < until) {
      if (e.cancelable) e.preventDefault();
      return;
    }
    if (armed && !$("brief").matches(".show, .collapsing") && scrollY < film.offsetTop - 4) {
      if (e.cancelable) e.preventDefault();
      start();
    }
  };
  addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey && (e.deltaY > 0 || performance.now() < until)) down(e);
    },
    { passive: false },
  );
  let ty = 0;
  addEventListener(
    "touchstart",
    (e) => {
      ty = e.touches[0].clientY;
    },
    { passive: true },
  );
  addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length === 1 && (e.touches[0].clientY < ty || performance.now() < until)) down(e);
    },
    { passive: false },
  );
  addEventListener("keydown", (e) => {
    if (["ArrowDown", "PageDown", " "].includes(e.key) && !e.target.closest("a,button,input,video")) down(e);
  });
  v.addEventListener("play", () => {
    armed = false;
  });
  v.addEventListener("volumechange", () => {
    if (!v.muted) $("snd").hidden = true;
  });
  $("snd").onclick = () => {
    v.muted = false;
    v.play().catch(() => {});
  };
  // 기획서를 펼치면 기획서로, 접으면 첫 화면으로
  $("brief").addEventListener("shown.bs.collapse", () => $("brief").scrollIntoView());
  $("brief").addEventListener("hidden.bs.collapse", () => scrollTo({ top: 0, behavior: "instant" }));
  // 스크롤 막대로 내려온 때에도 재생하고, 영상이 화면에서 사라지면 멈춤
  new IntersectionObserver(
    (es) => {
      const r = es.at(-1).intersectionRatio;
      if (armed && r > 0.6) play();
      else if (!r && performance.now() > until && !document.pictureInPictureElement) v.pause();
    },
    { threshold: [0, 0.6] },
  ).observe(v);

  // 이야기 장면: [그림 또는 영상, 배경, 글자색, 제목, 설명, 그림 설명]
  const st = [
    [
      "s1.webp",
      "#0a1729",
      "#fff",
      "제목부터 꽁꽁 얼었습니다",
      "얼음 글자 속으로 들어가면 불이 켜진 집이 나옵니다. 차가움 안에 온기가 있다는 이야기의 예고입니다.",
      "얼음으로 만든 제목 글자",
    ],
    [
      "s2.webp",
      "#5a3a22",
      "#fff",
      "“이제 나도 후임을 뽑아야지”",
      "삼십 년 동안 집을 데운 할아버지 보일러가 은퇴를 결심합니다. 강아지가 곁에서 듣고 있습니다.",
      "거실에서 강아지와 이야기하는 할아버지 보일러",
    ],
    [
      "s3.webp",
      "#2c4f73",
      "#fff",
      "“저는... 한파주의보요”",
      "면접 대기실에 모인 지원자는 하나같이 춥습니다. 마지막 지원자가 입을 열자 의자까지 얼어붙습니다.",
      "수험번호를 단 바람 지원자들",
    ],
    [
      "s4.webp",
      "#18304f",
      "#fff",
      "“내가 너무 추운가?”",
      "면접이 끝나고 눈 내리는 회사 앞으로 나옵니다. 커다란 건물 옆에서 신입이 더 작아 보입니다.",
      "회사 문을 나서는 파란 바람",
    ],
    [
      "s5.webp",
      "#3b3f63",
      "#fff",
      "“추워도 괜찮아, 합격!”",
      "먼저 입사한 선배가 소식을 전합니다. 화면에 처음으로 따뜻한 빛이 들어옵니다.",
      "합격 소식을 전하는 선배 바람",
    ],
    [
      "c4.mp4",
      "linear-gradient(90deg,#8fc3e6,#ffc56e)",
      "#10233f",
      "파란 바람이 주황 바람이 되는 순간",
      "“첫 출근입니다!” 환풍 날개 속으로 뛰어든 바람이 따뜻해져 나옵니다. 히트펌프의 원리를 한 장면으로 보여 줍니다.",
      "환풍 날개를 지나 주황색으로 변하는 바람",
    ],
    [
      "s7.webp",
      "#ffb85c",
      "#10233f",
      "“이제 자네가 데워주게”",
      "상자와 꽃다발을 든 할아버지가 새 식구의 머리를 쓰다듬습니다. 낡은 것을 버리는 대신 자리를 물려줍니다.",
      "신입의 머리를 쓰다듬으려는 할아버지 보일러",
    ],
    [
      "s8.webp",
      "#ffd9a3",
      "#10233f",
      "“드디어 왔구나, 신입!”",
      "강아지가 따뜻한 바닥에 드러눕습니다. 추위를 걱정하던 바람이 이제 집을 데웁니다.",
      "거실 바닥에 누운 강아지",
    ],
  ];
  const vid = (f, p, a) =>
    `<video src="images/${f}" poster="images/${p}.webp" muted loop playsinline preload="none" aria-label="${a}"></video>`;
  $("story").innerHTML = st
    .map(
      (s, i) =>
        `<section class="sc" style="background:${s[1]};color:${s[2]}"><div class="container"><div class="row align-items-center"><figure class="col-md-7 ${i % 2 ? "order-md-1" : ""}">${s[0].endsWith("mp4") ? vid(s[0], "s6", s[5]) : `<img src="images/${s[0]}" alt="${s[5]}" loading="lazy">`}</figure><div class="col-md-5"><h2>${s[3]}</h2><p>${s[4]}</p></div></div></div></section>`,
    )
    .join("");

  // 이야기 흐름: [이름, 그림, 이동할 장면 번호]
  $("flow").innerHTML = [
    ["은퇴", "s2", 1],
    ["면접", "s3", 2],
    ["좌절", "s4", 3],
    ["합격", "s5", 4],
    ["첫 출근", "s6", 5],
    ["따뜻한 집", "s8", 7],
  ]
    .map(
      (f) =>
        `<button type="button" class="on" data-n="${f[2]}"><i style="background-image:url(images/${f[1]}.webp)"></i>${f[0]}</button>`,
    )
    .join("");
  const steps = [...$("flow").children],
    scenes = [...document.querySelectorAll(".sc")];
  steps.forEach((b) => (b.onclick = () => scenes[b.dataset.n].scrollIntoView({ block: "center" })));

  const mk = [
    [
      "b1",
      "c1",
      "합격 소식",
      "카메라가 천천히 다가가고, 선배가 엄지를 내밀며 말합니다. 놀란 신입의 얼굴이 눈물 맺힌 웃음으로 바뀝니다.",
    ],
    [
      "b2",
      "c2",
      "선배의 인사",
      "카메라를 고정하고 둘의 대화에 집중했습니다. 신입이 인사하면 할아버지가 머리를 쓰다듬습니다.",
    ],
  ];
  $("make").innerHTML = mk
    .map(
      (m) =>
        `<div class="row pair"><div class="col-6"><img src="images/${m[0]}.webp" alt="${m[2]} 원화" loading="lazy"><small>원화</small></div><div class="col-6">${vid(m[1] + ".mp4", m[0], m[2] + " 완성 장면")}<small>영상</small></div><h3 class="col-12 col-sm-6">${m[2]}</h3><p class="col-12 col-sm-6">${m[3]}</p></div>`,
    )
    .join("");

  $("rng").oninput = (e) => $("cmp").style.setProperty("--p", e.target.value + "%");

  $("sw").innerHTML = [
    ["밤 남색", "#10233F", 1.5, 1],
    ["눈 그림자", "#8AA3B9", 1],
    ["얼음 하늘", "#CFE6F5", 1.2],
    ["회사 문 빨강", "#C4182B", 0.8, 1],
    ["바람 주황", "#CE7D3B", 1.2],
    ["불빛", "#FFA63D", 1.2],
    ["거실 크림", "#FFF4E2", 1],
  ]
    .map(
      (c) =>
        `<div style="background:${c[1]};--n:${c[2]};color:${c[3] ? "#fff" : "#10233f"}"><b>${c[0]}</b>${c[1]}</div>`,
    )
    .join("");

  // 소리 없는 장면은 보일 때만 재생
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting && !calm) e.target.play().catch(() => {});
        else e.target.pause();
      }),
    { threshold: 0.25 },
  );
  document.querySelectorAll("video[loop]").forEach((x) => {
    if (calm) x.controls = true;
    io.observe(x);
  });

  // 스크롤과 마우스에 반응하는 움직임
  if (!calm) {
    document.documentElement.classList.add("mo");
    const seen = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            seen.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    const show = (el, d = 0, x, y) => {
      el.classList.add("rv");
      el.style.setProperty("--d", d + "s");
      if (x) el.style.setProperty("--x", x);
      if (y) el.style.setProperty("--y", y);
      seen.observe(el);
    };
    const all = (q, f) => document.querySelectorAll(q).forEach(f);
    scenes.forEach((c, i) => {
      const side = i % 2 ? "70px" : "-70px";
      show(c.querySelector("figure"), 0, side, "0px");
      show(c.querySelector("h2"), 0.12);
      show(c.querySelector("p"), 0.24);
    });
    all("section:not(.sc) h2", (e) => show(e));
    all("section:not(.sc) h2+p", (e) => show(e, 0.12));
    all(".cards", (w) => [...w.children].forEach((e, i) => show(e, i * 0.1)));
    all(".plan dl div,.redo dl div", (e, i) => show(e, (i % 3) * 0.13, "60px", "0px"));
    all(".app li", (e, i) => show(e, i * 0.15, "50px", "0px"));

    const pics = [...document.querySelectorAll(".sc figure>*,.sq figure>img")];
    pics.forEach((p) => {
      p.classList.add("tl");
      const box = p.parentElement;
      box.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "mouse") return;
        const b = box.getBoundingClientRect();
        p.style.setProperty("--ry", ((e.clientX - b.left) / b.width - 0.5) * 12 + "deg");
        p.style.setProperty("--rx", (0.5 - (e.clientY - b.top) / b.height) * 10 + "deg");
      });
      box.addEventListener("pointerleave", () => {
        p.style.removeProperty("--rx");
        p.style.removeProperty("--ry");
      });
    });

    const plan = document.querySelector(".plan"),
      flow = $("flow");
    let due = false;
    const move = () => {
      due = false;
      const h = innerHeight;
      const k = Math.min(1, Math.max(0, (h * 0.95 - flow.getBoundingClientRect().top) / (h * 0.5)));
      plan.style.setProperty("--k", k.toFixed(3));
      steps.forEach((b, i) => b.classList.toggle("on", k >= (i + 0.3) / 6));
      for (const p of pics) {
        const b = p.parentElement.getBoundingClientRect();
        if (b.bottom > 0 && b.top < h) p.style.setProperty("--s", (((b.top + b.height / 2) / h) * -2 + 1).toFixed(3));
      }
    };
    const ask = () => {
      if (!due) {
        due = true;
        requestAnimationFrame(move);
      }
    };
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    move();
  }


  // 첫 화면 눈
  const cv = $("snow"),
    cx = cv.getContext("2d");
  let on = true,
    fl = [];
  const fit = () => {
    cv.width = cv.clientWidth;
    cv.height = cv.clientHeight;
    fl = Array.from({ length: Math.min(90, (cv.width / 12) | 0) }, () => [
      Math.random() * cv.width,
      Math.random() * cv.height,
      Math.random() * 2.4 + 0.8,
    ]);
  };
  const draw = () => {
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.fillStyle = "#ffffffb0";
    for (const f of fl) {
      f[1] += f[2] * 0.45;
      f[0] += Math.sin(f[1] / 60) * 0.4;
      if (f[1] > cv.height) f[1] = -5;
      cx.beginPath();
      cx.arc(f[0], f[1], f[2], 0, 7);
      cx.fill();
    }
    if (on && !calm) requestAnimationFrame(draw);
  };
  fit();
  draw();
  addEventListener("resize", fit);
  const so = new IntersectionObserver((e) => {
    const w = on;
    on = e[0].isIntersecting;
    if (on && !w && !calm) draw();
  });
  so.observe(cv);
}

/* 맨 위로 버튼 */
document.getElementById("topBtn").onclick = () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });

// ========== PC에서 줄을 바꿀 수 있게 문장을 나눠 둡니다 ==========
document.querySelectorAll("p:not([id]), dd, .accordion-body").forEach((p) => {
    if (p.children.length) return;
    const list = p.textContent.trim().replace(/\s+/g, " ").replace(/([.?!]) /g, "$1\n").split("\n");
    if (list.length < 2) return;
    p.replaceChildren(...list.flatMap((text) => {
        const line = document.createElement("span");
        line.className = "sentence";
        line.textContent = text;
        return [line, " "];
    }));
});
