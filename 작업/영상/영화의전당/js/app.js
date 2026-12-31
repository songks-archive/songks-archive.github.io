// 영화의전당 라이브러리 소개 페이지
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ========== 13컷 [시작, 장소] ==========
const cuts = [
    [0, "영화의전당 외관"],
    [4.04, "라이브러리 간판"],
    [5.77, "영화 포스터"],
    [9.38, "비디오테이프 전시"],
    [10.58, "열람실"],
    [13.88, "서가"],
    [17.15, "해외 원서"],
    [20.59, "시나리오"],
    [23.12, "멀티미디어실"],
    [25.63, "카드로 채운 벽"],
    [28.19, "음악자료 열람실"],
    [30.66, "서가 전경"],
    [33.3, "다시 간판 앞으로"],
];
const LENGTH = 43.4;

// ========== 영상 아래 컷 막대 ==========
const video = $("video");
$("score").innerHTML = cuts
    .map(([start, name], i) => {
        const end = i < 12 ? cuts[i + 1][0] : LENGTH;
        return `<button type="button" style="flex:${(end - start).toFixed(2)};--c:${i >= 7 ? "#d80088" : "#342d8e"}" aria-label="${Math.floor(start)}초, ${name}" title="${name}"></button>`;
    })
    .join("");
const bars = [...$("score").children];
bars.forEach((bar, i) => bar.addEventListener("click", () => {
    video.currentTime = cuts[i][0] + 0.05;
    video.play().catch(() => {});
}));
video.addEventListener("timeupdate", () => {
    let now = 0;
    cuts.forEach(([start], i) => video.currentTime >= start && (now = i));
    bars.forEach((bar, i) => bar.classList.toggle("on", i === now));
});

// ========== 기획: 스크롤한 만큼 문이 열리고 글이 한 줄씩 또렷해집니다 ==========
const door = document.querySelector(".door");
const says = document.querySelectorAll(".say p");
function openDoor() {
    const box = door.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    const open = Math.min(1, Math.max(0, (innerHeight * 0.85 - middle) / (innerHeight * 0.4)));
    door.style.setProperty("--open", calm ? 1 : open);
    says.forEach((p) => p.classList.toggle("on", calm || p.getBoundingClientRect().top < innerHeight * 0.72));
}
addEventListener("scroll", openDoor, { passive: true });
addEventListener("resize", openDoor);
openDoor();

// ========== 산책 ==========
const walk = $("walk");
$("view").innerHTML = cuts.map(([, name], i) => `<img src="images/${i + 1}.webp" alt="${name}">`).join("");
$("path").innerHTML = cuts.map(([, name], i) => `<button type="button" aria-label="${i + 1}번째 장면, ${name}"></button>`).join("");
const views = [...$("view").children];
const dots = [...$("path").children];
let here = -1;
function step() {
    const long = walk.offsetHeight - innerHeight;
    const gone = Math.min(0.9999, Math.max(0, -walk.getBoundingClientRect().top / long)) * cuts.length;
    const now = Math.floor(gone);
    views[now].style.setProperty("--near", gone - now); // 한 장면 안에서 천천히 다가갑니다
    if (now === here) return;
    here = now;
    views.forEach((img, i) => img.classList.toggle("on", i === now));
    dots.forEach((dot, i) => dot.classList.toggle("on", i <= now));
    $("place").textContent = cuts[now][1];
    $("count").textContent = `13컷 가운데 ${now + 1}번째`;
}
addEventListener("scroll", step, { passive: true });
addEventListener("resize", step);
step();
dots.forEach((dot, i) => dot.addEventListener("click", () => {
    const long = walk.offsetHeight - innerHeight;
    scrollTo({ top: walk.offsetTop + (long * (i + 0.3)) / cuts.length, behavior: calm ? "auto" : "smooth" });
}));

// ========== 숫자 올라가기 ==========
if (!calm) {
    const counter = new IntersectionObserver((list) => list.forEach((box) => {
        if (!box.isIntersecting) return;
        counter.unobserve(box.target);
        const goal = +box.target.dataset.n;
        const start = performance.now();
        const run = (time) => {
            const t = Math.min(1, (time - start) / 1300);
            box.target.textContent = Math.round(goal * (1 - Math.pow(1 - t, 4))).toLocaleString("ko-KR");
            if (t < 1) requestAnimationFrame(run);
        };
        requestAnimationFrame(run);
    }), { threshold: 0.6 });
    document.querySelectorAll("[data-n]").forEach((b) => counter.observe(b));
}

// ========== 방법: 모바일은 카드가 쌓이고, PC는 길이 이어지며 장면에 다가갑니다 ==========
const guide = new IntersectionObserver((list) => list.forEach((box) => box.target.classList.toggle("on", box.isIntersecting)), { threshold: 0.3 });
document.querySelectorAll(".deck article").forEach((card, i) => {
    card.style.setProperty("--i", i);
    guide.observe(card);
});
document.querySelectorAll(".beat i").forEach((bar, i) => bar.style.setProperty("--n", i));

// ========== 색 ==========
$("books").innerHTML = [
    ["Cinema Navy", "#342D8E", "#fff", 1.5, 1],
    ["Logo Magenta", "#D80088", "#fff", 0.9, 0.86],
    ["Caption Yellow", "#F5E616", "#1a1650", 1.2, 0.94],
    ["White", "#FFFFFF", "#1a1650", 0.8, 0.8],
].map(([name, code, ink, w, h], i) => `<div class="${i === 3 ? "lean" : ""}" style="--w:${w};--h:${h};background:${code};color:${ink}"><b>${name}</b><span>${code}</span></div>`).join("");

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
$("brief").addEventListener("shown.bs.collapse", () => $("brief").scrollIntoView({ behavior: calm ? "auto" : "smooth" }));
$("brief").addEventListener("hidden.bs.collapse", () => scrollTo({ top: 0, behavior: "instant" }));
