// 센텀직업전문학교 홍보영상 소개 페이지
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ========== 15컷 [이름, 찍기 전에 쓴 메모] ==========
const cuts = [
    ["건물", "학원 건물 확대"],
    ["하늘", "회전하는 하늘과 구름"],
    ["로비", "학원 이름이 적힌 간판"],
    ["횡단보도", "길 건너는 사람들 하이퍼랩스"],
    ["조명", "학원 안 조명 확대 샷"],
    ["상담실", "통유리창으로 만들어진 상담실"],
    ["휴게공간", "휴게공간 정수기와 탁자들"],
    ["506호", "교실 문을 확대 샷으로"],
    ["컴퓨터", "켜져 있는 컴퓨터 1대 확대 샷"],
    ["강의실", "위에서 아래로 보는 교실 전체"],
    ["프로젝터", "빔프로젝터 확대 샷"],
    ["강의", "강의하는 선생님"],
    ["수강", "수강하는 학생"],
    ["이동", "야외에서 걷는 신발 확대 샷"],
    ["옥상 정원", "도심을 바라보며 찍는 학생"],
];
const LENGTH = 4; // 한 컷은 4초

const video = $("video");

// ========== 영상 아래: 지금 나오는 장면 이름 ==========
$("cuts").innerHTML = cuts.map(([name], i) => `<button type="button" data-cut="${i}">${name}</button>`).join("");
const cutBtns = [...$("cuts").children];
let now = -1;
function follow() {
    const cut = Math.min(cuts.length - 1, Math.floor((video.currentTime + 0.05) / LENGTH));
    if (cut === now) return;
    now = cut;
    cutBtns.forEach((btn, i) => btn.toggleAttribute("aria-current", i === cut));
    const row = $("cuts");
    row.scrollTo({ left: cutBtns[cut].offsetLeft - row.offsetLeft - row.clientWidth / 2 + cutBtns[cut].offsetWidth / 2, behavior: calm ? "auto" : "smooth" });
}
video.addEventListener("timeupdate", follow);
video.addEventListener("seeked", follow);
follow();
document.querySelectorAll("[data-cut]").forEach((btn) => btn.addEventListener("click", () => {
    video.currentTime = btn.dataset.cut * LENGTH + 0.1;
    video.play().catch(() => {});
}));

// ========== 기획: 메모를 한 줄씩 짚으며 완성한 장면을 켭니다 ==========
$("note").innerHTML = cuts.map(([, memo]) => `<li><button type="button">${memo}</button></li>`).join("");
const lines = [...$("note").querySelectorAll("button")];
let turn; // 저절로 넘어가는 시계
let picked = false; // 직접 고르면 멈춥니다
let line = 0;
function light(i) {
    line = i;
    lines.forEach((btn, n) => btn.toggleAttribute("aria-current", n === i));
    $("shot").src = `images/${i + 1}.webp`;
    $("shot").alt = `완성한 장면: ${cuts[i][0]}`;
    if (!calm) $("shot").animate([{ opacity: .2, filter: "brightness(2.4)" }, { opacity: 1, filter: "none" }], 420);
}
lines.forEach((btn, i) => btn.addEventListener("click", () => {
    picked = true;
    clearInterval(turn);
    light(i);
}));
light(0);
new IntersectionObserver(([box]) => {
    clearInterval(turn);
    if (box.isIntersecting && !picked && !calm) turn = setInterval(() => light((line + 1) % cuts.length), 1600);
}, { threshold: 0.3 }).observe($("note"));

// ========== 자막의 네 자리 [이름, 설명, 왼쪽, 위, 너비, 높이(%)] ==========
const spots = [
    ["왼쪽 위 로고", "두 번째 컷부터 끝까지 켜 둡니다.", 3.2, 3.6, 16.5, 9],
    ["가운데 문장", "장면이 바뀔 때 함께 나타나고 사라집니다.", 25, 43.5, 50, 12],
    ["왼쪽 아래 공간 이름", "어느 공간인지 바로 알려 줍니다.", 3.2, 87.5, 15, 9],
    ["오른쪽 아래 주소", "글자 사이를 넓혀 작아도 읽힙니다.", 58.5, 88, 40, 8.5],
];
$("spots").innerHTML = spots.map(([name, text]) => `<button type="button"><b>${name}</b><span>${text}</span></button>`).join("");
const spotBtns = [...$("spots").children];
function point(i) {
    const [, , x, y, w, h] = spots[i];
    const mark = $("frame").querySelector("i");
    mark.style.cssText = `--x:${x}%;--y:${y}%;--w:${w}%;--h:${h}%`;
    spotBtns.forEach((btn, n) => btn.setAttribute("aria-pressed", n === i));
}
spotBtns.forEach((btn, i) => btn.addEventListener("click", () => point(i)));
point(1);

// ========== 보정 전후 ==========
const rooms = [["lobby", "로비"], ["consult", "상담실"], ["rest", "휴게공간"]];
$("slide").addEventListener("input", (e) => $("compare").style.setProperty("--cut", e.target.value + "%"));
$("rooms").innerHTML = rooms.map(([, name], i) => `<button type="button" aria-pressed="${!i}">${name}</button>`).join("");
const roomBtns = [...$("rooms").children];
roomBtns.forEach((btn, i) => btn.addEventListener("click", () => {
    const [file, name] = rooms[i];
    $("after").src = `images/${file}.webp`;
    $("after").alt = `보정한 뒤의 ${name} 장면`;
    $("before").src = `images/${file}_raw.webp`;
    $("before").alt = `보정하기 전의 ${name} 장면`;
    roomBtns.forEach((other) => other.setAttribute("aria-pressed", other === btn));
}));

// ========== PC에서 줄을 바꿀 수 있게 문장을 나눠 둡니다 ==========
document.querySelectorAll("main p").forEach((p) => {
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

// ========== 기획서: 펼치면 기획서로, 접으면 버튼이 있던 곳으로 ==========
$("brief").addEventListener("shown.bs.collapse", () => $("brief").scrollIntoView({ behavior: calm ? "auto" : "smooth" }));
$("brief").addEventListener("hidden.bs.collapse", () => $("pick").scrollIntoView({ behavior: "instant" }));
