// VIBE BEANS 원두 광고 소개 페이지
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ========== 첫 화면: 추출법 이름이 바뀌고 봉투가 흔들립니다 ==========
const names = ["핸드드립", "모카포트", "에스프레소"];
let turn = 0;
if (!calm) {
    setInterval(() => {
        turn = (turn + 1) % names.length;
        $("way").textContent = names[turn];
        $("way").classList.toggle("long", names[turn].length > 4);
        $("way").classList.remove("swap");
        void $("way").offsetWidth;
        $("way").classList.add("swap");
    }, 2200);
    $("hero").addEventListener("pointermove", (e) => $("hero").style.setProperty("--tilt", e.clientX / innerWidth));
}

// ========== 추출법 고르기 [이름, 느낌, 시작, 끝] ==========
const brews = [
    ["핸드드립", "천천히, 맑게. 얇은 물줄기와 긴 컷", 9.6, 16.1],
    ["모카포트", "끓어올라, 진하게. 어두운 화면에서 차오르는 커피", 16.2, 20.2],
    ["에스프레소", "짧고, 강하게. 짧은 컷과 짧은 문장", 20.3, 21.9],
];
$("ways").innerHTML = brews
    .map(([name, text, start, end]) => `<button type="button" aria-pressed="false"><span><b>${name}<i class="fst-normal">약 ${Math.round(end - start)}초</i></b>${text}</span></button>`)
    .join("");
const clip = $("clip");
const wayBtns = [...$("ways").children];
let now = 0;
let seen = false;
clip.muted = true;
function brew(i) {
    now = i;
    wayBtns.forEach((btn, n) => {
        btn.setAttribute("aria-pressed", n === i);
        btn.style.setProperty("--fill", 0);
    });
    clip.currentTime = brews[i][2];
    if (seen) clip.play().catch(() => {});
}
wayBtns.forEach((btn, i) => btn.addEventListener("click", () => {
    seen = true;
    brew(i);
}));
// 한 장면이 끝나면 다음 추출법으로 넘어갑니다
clip.addEventListener("timeupdate", () => {
    const [, , start, end] = brews[now];
    const done = (clip.currentTime - start) / (end - start);
    wayBtns[now].style.setProperty("--fill", Math.min(1, Math.max(0, done)));
    if (done >= 1 && !clip.seeking) brew((now + 1) % brews.length);
});
new IntersectionObserver(([box]) => {
    seen = box.isIntersecting;
    if (!seen) return clip.pause();
    if (clip.currentTime < brews[now][2]) brew(now);
    else clip.play().catch(() => {});
}, { threshold: 0.35 }).observe(clip);

// ========== 문장: 화면 가운데에 온 줄의 장면을 보여 줍니다 ==========
const script = [
    [10, "오늘은 <em>어떻게 마실까?</em>"],
    [11, "내리는 법은 <em>달라도</em>"],
    [12, "시작은 <em>같은 원두</em>"],
    [13, "모든 맛은 <em>여기서부터</em>"],
    [15, "향은 <em>부풀고</em>"],
    [16, "맛은 <em>스며들고</em>"],
    [18, "밖에서도 <em>깊게</em>"],
    [20, "그래서 오늘도 <em>좋은 한 잔</em>"],
    [21, "어떻게 내려도, <em>VIBE BEANS</em>"],
];
$("script").innerHTML = script.map(([, text]) => `<button type="button">${text}</button>`).join("");
const lines = [...$("script").children];
function read(i) {
    lines.forEach((line, n) => line.classList.toggle("on", n === i));
    $("lineImg").src = `images/${script[i][0]}.webp`;
    $("lineImg").alt = `자막 "${lines[i].textContent}"이 나오는 장면`;
}
lines.forEach((line, i) => {
    line.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && read(i));
    line.addEventListener("click", () => read(i));
});
const reader = new IntersectionObserver((list) => list.forEach((box) => box.isIntersecting && read(lines.indexOf(box.target))), { rootMargin: "-58% 0px -36%" });
lines.forEach((line) => reader.observe(line));
read(0);

// ========== 자막 수정 전과 후 ==========
$("pairs").innerHTML = [
    [22, 23, "컵과 손을 비켜 아래로 옮겼습니다."],
    [24, 25, "입가를 덮던 자막을 벽면으로 옮겼습니다."],
    [26, 27, "글자 뒤에만 그림자를 깔아 또렷하게 했습니다."],
].map(([before, after, text]) => `<div class="col-md-4"><div class="shot"><img src="images/${before}.webp" alt="수정 전 자막" loading="lazy"><img src="images/${after}.webp" alt="수정 후 자막" loading="lazy"></div>${text}</div>`).join("");
const showAfter = () => {
    $("pairs").classList.toggle("is-after", $("after").checked);
    $("afterText").textContent = $("after").checked ? "수정 후" : "수정 전";
};
$("after").addEventListener("change", showAfter);
showAfter();

// ========== 색 ==========
$("colors").innerHTML = [
    ["White", "#FFFFFF", "#120E0B", 90, "기본 자막"],
    ["Crema Yellow", "#FFE500", "#120E0B", 130, "핵심 단어, 라벨"],
    ["Kraft", "#CCB087", "#120E0B", 170, "봉투"],
    ["Dark Roast", "#120E0B", "#FFFFFF", 230, "배경"],
].map(([name, code, ink, tall, use]) => `<div style="--tall:${tall};background:${code};color:${ink}"><b>${name}</b>${code}<span>${use}</span></div>`).join("");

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
