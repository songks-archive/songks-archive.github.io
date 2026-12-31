// SOLEIL GLACÉ 소개 페이지
const $ = (id) => document.getElementById(id);

// ========== 첫 화면: 스크롤하면 해가 집니다 ==========
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
addEventListener(
    "scroll",
    () => {
        if (!calm && scrollY < innerHeight) $("hero").style.setProperty("--sun", scrollY / innerHeight);
    },
    { passive: true }
);

// 마우스를 움직이면 해가 천천히 따라오고, 콘이 그쪽으로 기웁니다
if (!calm && matchMedia("(hover: hover)").matches) {
    let to = [0, 0], now = [0, 0], busy = 0;
    const follow = () => {
        now = now.map((v, i) => v + (to[i] - v) * 0.06);
        $("hero").style.setProperty("--x", now[0].toFixed(3));
        $("hero").style.setProperty("--y", now[1].toFixed(3));
        busy = Math.abs(to[0] - now[0]) + Math.abs(to[1] - now[1]) > 0.004 ? requestAnimationFrame(follow) : 0;
    };
    $("hero").addEventListener("pointermove", (e) => {
        to = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
        if (!busy) busy = requestAnimationFrame(follow);
    });
    $("concept").addEventListener("pointermove", (e) => {
        const box = $("cone").getBoundingClientRect();
        const lean = (e.clientX - box.left - box.width / 2) / innerWidth;
        $("cone").style.setProperty("--lean", Math.max(-1, Math.min(1, lean)) * 12);
    });
}

// ========== 콘셉트: 고른 낱말을 펼치고 바탕색을 바꿉니다 ==========
const words = [...$("words").children];
function showWord(n) {
    $("concept").dataset.tone = n;
    words.forEach((word, i) => {
        word.classList.toggle("on", i === n);
        word.firstElementChild.setAttribute("aria-expanded", i === n);
    });
}
words.forEach((word, i) => word.firstElementChild.addEventListener("click", () => showWord(i)));
showWord(0);

// ========== 로고: 종류를 고르거나 크기를 줄여 봅니다 ==========
const small = 120; // 이 너비(px)보다 작으면 글자가 읽히지 않아 심볼로 바꿉니다
let kind = "logo";
function showLogo() {
    const box = $("show");
    const most = { logo: 1, round: 0.75, mark: 0.68 }[kind] * Math.min(box.clientWidth - 48, (box.clientHeight - 48) * 1.3);
    const wide = Math.round(32 + (most - 32) * ($("size").value / 100));
    const seen = wide < small ? "mark" : kind;
    $("stage").dataset.kind = seen;
    box.style.setProperty("--w", `${wide}px`);
    $("px").textContent = `${wide}px`;
    [...$("kinds").children].forEach((b) => {
        b.classList.toggle("on", b.dataset.kind === seen);
        b.setAttribute("aria-pressed", b.dataset.kind === seen);
    });
}
$("size").addEventListener("input", showLogo);
$("kinds").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    kind = btn.dataset.kind;
    $("size").value = 100;
    showLogo();
});
addEventListener("resize", showLogo);
showLogo();

// ========== 영상 장면 [시작 초, 이름, 설명] ==========
const scenes = [
    [3.8, "산책", "골목을 걷다 가게를 발견합니다"],
    [9.6, "고르기", "진열대 앞에서 맛을 고릅니다"],
    [12.5, "만들기", "매일 만드는 모습을 보여 줍니다"],
    [19.9, "질감", "가까이에서 결을 느낍니다"],
    [26.6, "한 입", "햇살 아래에서 맛봅니다"],
];
const video = $("video");
$("scenes").innerHTML = scenes.map(([, name, text], i) => `<button type="button" data-n="${i}"><b>${name}</b>${text}</button>`).join("");
$("scenes").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    video.currentTime = scenes[btn.dataset.n][0];
    video.play();
});
video.addEventListener("timeupdate", () => {
    let now = -1;
    scenes.forEach(([start], i) => video.currentTime >= start - 0.1 && (now = i));
    [...$("scenes").children].forEach((b, i) => b.classList.toggle("on", i === now));
});

// ========== 여덟 가지 표정 ==========
const faces = [
    ["미소", "가게로 걸어갈 때"],
    ["놀람", "가게를 발견할 때"],
    ["고민", "맛을 고를 때"],
    ["기대", "진열대를 볼 때"],
    ["음미", "맛을 볼 때"],
    ["기쁨", "젤라또를 받을 때"],
    ["만족", "한 입 먹은 뒤"],
    ["여유", "다시 산책할 때"],
];
$("faces").innerHTML = faces.map(([name], i) => `<button type="button" data-n="${i}" aria-label="${name}"><img src="images/e${i + 1}.webp" alt=""></button>`).join("");
function showFace(n) {
    $("face").src = `images/e${n + 1}.webp`;
    $("face").alt = `${faces[n][0]} 표정`;
    $("faceName").textContent = faces[n][0];
    $("faceText").textContent = faces[n][1];
    [...$("faces").children].forEach((b, i) => b.classList.toggle("on", i === n));
}
$("faces").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (btn) showFace(Number(btn.dataset.n));
});
showFace(0);

// 고르기 전까지는 표정이 저절로 바뀝니다. 한 번 누르면 멈춥니다
if (!calm) {
    let n = 0, seen = false;
    const turn = setInterval(() => seen && showFace((n = (n + 1) % faces.length)), 2200);
    new IntersectionObserver(([box]) => (seen = box.isIntersecting), { threshold: 0.6 }).observe($("face"));
    ["pointerdown", "keydown"].forEach((type) => $("faces").addEventListener(type, () => clearInterval(turn)));
}

// ========== 색 [이름, 색, 로고 색, 비율, 어디서 왔고 어디에 쓰는지, 사진, 사진 위치] ==========
const tones = [
    ["Butter Yellow", "#EAD091", "#462920", 40, "원피스, 대표 색", "neck", "50% 90%"],
    ["Sky Blue", "#98B4CF", "#462920", 25, "니트, 보조 색", "back", "50% 27%"],
    ["Espresso", "#462920", "#EAD091", 15, "머리카락, 글자와 로고", "back", "50% 13%"],
    ["Waffle Brown", "#AA7A52", "#24120C", 10, "라탄 가방, 받치는 색", "bag", "50% 50%"],
    ["Pistachio", "#C5C77B", "#462920", 5, "젤라또, 맛 표시", "gelato", "50% 8%"],
    ["Strawberry", "#EAA3A5", "#462920", 5, "젤라또, 맛 표시", "gelato", "50% 26%"],
];
$("tones").innerHTML = tones.map(([name, color, ink, , text, img, at], i) => `
    <button type="button" data-n="${i}">
        <img src="images/${img}.webp" alt="" loading="lazy" style="object-position:${at}">
        <i style="background:${color};color:${ink}"></i>
        <span><b>${name}</b>${color}<br>${text}</span>
    </button>`).join("");
$("bar").innerHTML = tones.map(([, color, ink, n]) => `<span style="--n:${n};background:${color};color:${ink}">${n}</span>`).join("");
function showTone(n) {
    $("color").style.setProperty("--bg", tones[n][1]);
    $("color").style.setProperty("--ink", tones[n][2]);
    [...$("tones").children].forEach((b, i) => {
        b.classList.toggle("on", i === n);
        b.setAttribute("aria-pressed", i === n);
    });
}
$("tones").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (btn) showTone(Number(btn.dataset.n));
});
showTone(0);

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

// ========== 스크롤하면 글이 떠오르고, 비율 막대가 펼쳐지고, 적용 사진이 다가옵니다 ==========
if (!calm) {
    const show = new IntersectionObserver((list) => list.forEach((box) => {
        if (!box.isIntersecting) return;
        box.target.classList.remove("wait");
        show.unobserve(box.target);
    }), { rootMargin: "0px 0px -8%" });
    [...document.querySelectorAll("[data-in]"), $("bar")].forEach((el) => {
        if (el.getBoundingClientRect().top < innerHeight) return;
        el.classList.add("wait");
        show.observe(el);
    });

    const photos = [...document.querySelectorAll("#use img")];
    const zoom = () => photos.forEach((img) => {
        const box = img.parentElement.getBoundingClientRect();
        if (box.top > innerHeight || box.bottom < 0) return;
        img.style.setProperty("--p", Math.max(0, Math.min(1, (innerHeight - box.top) / (innerHeight + box.height * 0.3))).toFixed(3));
    });
    addEventListener("scroll", zoom, { passive: true });
    zoom();
}

// ========== 맨 위로 ==========
$("topBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));

// ========== 기획서: 펼치면 기획서로, 접으면 첫 화면으로 ==========
$("brief").addEventListener("shown.bs.collapse", () => $("brief").scrollIntoView({ behavior: calm ? "auto" : "smooth" }));
$("brief").addEventListener("hidden.bs.collapse", () => scrollTo({ top: 0, behavior: "instant" }));
