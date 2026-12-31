// 닥터지 선크림 소개 페이지
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ========== 태양: 햇살 스물네 줄을 그리고 스크롤에 맞춰 돌립니다 ==========
$("rays").innerHTML = Array.from({ length: 24 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    const far = i % 2 ? 470 : 500;
    return `<line x1="${Math.cos(a) * 425}" y1="${Math.sin(a) * 425}" x2="${Math.cos(a) * far}" y2="${Math.sin(a) * far}"/>`;
}).join("");
const hero = $("hero");
if (!calm) {
    const start = performance.now();
    const rise = (now) => {
        const t = Math.min(1, (now - start) / 1400);
        hero.style.setProperty("--up", 1 - Math.pow(1 - t, 3));
        if (t < 1) requestAnimationFrame(rise);
    };
    requestAnimationFrame(rise);
    addEventListener("scroll", () => scrollY < innerHeight && hero.style.setProperty("--turn", scrollY / 8), { passive: true });
}

// ========== 영상 장면 고르기 [그림, 시작, 이름] ==========
const video = $("video");
const shots = [
    ["c01", 0, "로고"],
    ["c02", 2.2, "제품명"],
    ["c04", 6.1, "맑은 피부"],
    ["c05", 8.2, "크림 제형"],
    ["c07", 12.2, "톤업 질감"],
    ["c10", 20.2, "사용 제안"],
];
$("shots").innerHTML = shots.map(([img, , name]) => `<button type="button"><img src="images/${img}.webp" alt="" loading="lazy">${name}</button>`).join("");
const shotBtns = [...$("shots").children];
shotBtns.forEach((btn, i) => btn.addEventListener("click", () => {
    video.currentTime = shots[i][1];
    video.play().catch(() => {});
}));
video.addEventListener("timeupdate", () => {
    let now = 0;
    shots.forEach(([, start], i) => video.currentTime >= start - 0.1 && (now = i));
    shotBtns.forEach((btn, i) => btn.classList.toggle("on", i === now));
});

// ========== 배경색 고르기 ==========
const rooms = [
    ["c03", "#ee7a12", "주황 배경에 세운 선크림 세 개", "영상의 시작과 끝을 묶습니다."],
    ["c08", "#d6d4cf", "회색 배경에 세운 흰 선크림 튜브", "흰 튜브와 자막이 또렷해집니다."],
    ["c09", "#e8d2a6", "따뜻한 조명 아래 비스듬히 놓인 선크림", "후반의 분위기를 바꿉니다."],
];
const picks = document.querySelectorAll(".picker button");
picks.forEach((btn, i) => btn.addEventListener("click", () => {
    const [img, color, alt, text] = rooms[i];
    picks.forEach((b, n) => {
        b.classList.toggle("on", n === i);
        b.setAttribute("aria-pressed", n === i);
    });
    $("tone").style.setProperty("--room", color);
    $("toneImg").src = `images/${img}.webp`;
    $("toneImg").alt = alt;
    $("toneText").textContent = text;
}));

// ========== AI 컷 찾기 ==========
document.querySelectorAll(".card-q").forEach((card) => card.addEventListener("click", () => {
    $("quiz").classList.add("open");
    document.querySelectorAll(".card-q").forEach((c) => (c.querySelector("span").textContent = c.dataset.ai === "1" ? "AI 제작" : "직접 촬영"));
    $("answer").textContent = (card.dataset.ai === "1" ? "맞았습니다. " : "그쪽은 직접 찍은 컷입니다. ") + "직접 찍은 크림의 베이지색에 맞춰, 펴 바르는 동작 다음에 자연스럽게 이어 붙였습니다.";
}));

// ========== 자막: 보이면 저절로 넘어가고, 누르면 멈춥니다 ==========
const titles = [
    ["a", "떠오르는 제품명", "제품명 아래에서 태양이 떠오릅니다."],
    ["b", "튀어 오르는 '톤업!'", "두 글자가 양쪽에서 튀어 들어옵니다."],
    ["d", "크림을 가리키는 선", "글자에서 나온 선이 크림을 짚어 줍니다."],
];
$("titles").innerHTML = titles
    .map(([key, name, text]) => `
        <div class="col-lg-4">
            <button type="button" class="reel" aria-label="${name} 움직임 재생과 멈춤">${[1, 2, 3, 4].map((n) => `<img src="images/${key}${n}.webp" alt="" class="${n === 4 ? "on" : ""}">`).join("")}<i class="bi bi-play-fill" aria-hidden="true"></i></button>
            <h3>${name}</h3>${text}
        </div>`)
    .join("");
document.querySelectorAll(".reel").forEach((reel) => {
    const imgs = reel.querySelectorAll("img");
    let timer = 0;
    let step = 3;
    let stopped = calm;
    const run = (on) => {
        clearInterval(timer);
        timer = 0;
        reel.querySelector(".bi").className = `bi ${on ? "bi-pause-fill" : "bi-play-fill"}`;
        if (on) timer = setInterval(() => {
            step = (step + 1) % 7; // 마지막 장면은 조금 더 머뭅니다
            imgs.forEach((img, n) => img.classList.toggle("on", n === Math.min(step, 3)));
        }, 380);
    };
    reel.addEventListener("click", () => {
        stopped = !!timer;
        run(!timer);
    });
    new IntersectionObserver(([box]) => run(box.isIntersecting && !stopped), { threshold: 0.4 }).observe(reel);
});

// ========== 색 ==========
$("colors").innerHTML = [
    ["Sun Orange", "#DC6507", "#1c0d02", 100],
    ["Shade Red", "#9E2605", "#fff", 62],
    ["Tube White", "#E6E2DF", "#2b1206", 86],
    ["Set Gray", "#C5C1B6", "#2b1206", 54],
    ["Cream", "#CFBE9F", "#2b1206", 74],
].map(([name, code, ink, len]) => `<div style="--len:${len};background:${code};color:${ink}"><b>${name}</b>${code}</div>`).join("");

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

// ========== 결과 영상: 보이면 자동 재생, 벗어나면 멈춤 ==========
let touched = -9999; // 보는 사람이 마지막으로 누른 때
["pointerdown", "keydown"].forEach((type) => addEventListener(type, () => (touched = performance.now()), true));
document.querySelectorAll("video[data-auto]").forEach((film) => {
    let byHand = false; // 직접 멈춘 영상은 다시 틀지 않습니다
    film.muted = true;
    new IntersectionObserver(([box]) => {
        if (!box.isIntersecting) film.pause();
        else if (!byHand) film.play().catch(() => {});
    }, { threshold: 0.35 }).observe(film);
    film.addEventListener("pause", () => (byHand = performance.now() - touched < 800));
    film.addEventListener("play", () => (byHand = false));

    const sound = film.parentElement.querySelector(".sound");
    if (!sound) return;
    const label = () => (sound.innerHTML = film.muted
        ? '<i class="bi bi-volume-mute" aria-hidden="true"></i> 소리 켜기'
        : '<i class="bi bi-volume-up" aria-hidden="true"></i> 소리 끄기');
    sound.addEventListener("click", () => {
        film.muted = !film.muted;
        if (film.paused) film.play().catch(() => {});
    });
    film.addEventListener("volumechange", label);
    label();
});

// ========== 맨 위로 ==========
$("topBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

// ========== 기획서: 펼치면 기획서로, 접으면 첫 화면으로 ==========
$("brief").addEventListener("shown.bs.collapse", () => $("brief").scrollIntoView({ behavior: "smooth" }));
$("brief").addEventListener("hidden.bs.collapse", () => scrollTo({ top: 0, behavior: "instant" }));
