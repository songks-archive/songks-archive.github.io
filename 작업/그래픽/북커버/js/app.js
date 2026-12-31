// 캣칭 파이어 북커버 소개 페이지
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ========== 책 돌리기: 슬라이더 또는 끌기 ==========
const book = $("book");
const turn = $("turn");
const setTurn = (deg) => book.style.setProperty("--turn", deg + "deg");
turn.addEventListener("input", () => setTurn(turn.value));
setTurn(turn.value);

let startX = null;
let startTurn = 0;
$("stage").addEventListener("pointerdown", (e) => {
    startX = e.clientX;
    startTurn = Number(turn.value);
    $("stage").setPointerCapture(e.pointerId);
});
$("stage").addEventListener("pointermove", (e) => {
    if (startX === null) return;
    let deg = startTurn + (e.clientX - startX) * 0.6;
    deg = ((((deg + 180) % 360) + 360) % 360) - 180; // -180도에서 180도 사이로
    turn.value = deg;
    setTurn(deg);
});
["pointerup", "pointercancel"].forEach((name) => $("stage").addEventListener(name, () => (startX = null)));

// ========== 불티: 첫 화면이 보일 때만 그립니다 ==========
const canvas = $("ember");
const ctx = canvas.getContext("2d");
let sparks = [];
let seen = true;

function sizeEmber() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    sparks = Array.from({ length: Math.min(90, canvas.width / 12) }, () => newSpark(true));
}

function newSpark(anywhere) {
    return {
        x: Math.random() * canvas.width,
        y: anywhere ? Math.random() * canvas.height : canvas.height + 10,
        r: 0.8 + Math.random() * 2.4,
        up: 0.4 + Math.random() * 1.5,
        wave: Math.random() * 6,
    };
}

function drawEmber() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    sparks.forEach((s, i) => {
        s.y -= s.up;
        s.wave += 0.03;
        s.x += Math.sin(s.wave) * 0.6;
        if (s.y < -10) sparks[i] = newSpark(false);
        ctx.globalAlpha = Math.min(1, (s.y / canvas.height) * 1.3);
        ctx.fillStyle = s.r > 2 ? "#ffb45c" : "#ff6a2b";
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, 7);
        ctx.fill();
    });
    if (seen && !calm) requestAnimationFrame(drawEmber);
}
sizeEmber();
drawEmber();
addEventListener("resize", sizeEmber);
new IntersectionObserver(([entry]) => {
    const again = !seen && entry.isIntersecting;
    seen = entry.isIntersecting;
    if (again) drawEmber();
}).observe(canvas);

// ========== 재킷: 부분 고르기와 날개 접기 ==========
const parts = [
    ["flap1", "앞날개", "작가 소개를 담았습니다. 금색 바탕에 가는 테두리와 깃털 하나만 두어 글이 편하게 읽힙니다."],
    ["back", "뒤표지", "줄거리와 핵심 카피를 놓았습니다. 로즈색은 주인공 캣니스의 감정과 부드러운 면을 나타냅니다."],
    ["spine", "책등", "불꽃 아이콘, 세로 제목, 원형 문양을 차례로 놓아 책장에서도 시리즈를 알아볼 수 있습니다."],
    ["front", "앞표지", "가장 큰 글자는 CATCHING FIRE입니다. 모킹제이와 불길은 제목을 받치는 배경이 됩니다."],
    ["flap2", "뒷날개", "세 권으로 이어지는 시리즈를 안내합니다. 앞날개와 같은 틀로 짝을 맞췄습니다."],
];
const panels = [...$("fold").children];

function showPart(n) {
    panels.forEach((p, i) => p.classList.toggle("on", i === n));
    $("partImg").src = `images/${parts[n][0]}.webp`;
    $("partName").textContent = parts[n][1];
    $("partText").textContent = parts[n][2];
}
panels.forEach((p, i) => p.addEventListener("click", () => showPart(i)));
showPart(3);

$("foldRange").addEventListener("input", (e) => $("fold").style.setProperty("--fold", (100 - e.target.value) * 1.5));

// ========== 여섯 가지 색 ==========
const colors = [
    ["블랙", "#0B0A0C", "앞표지, 책등", 3, "92%"],
    ["골드", "#C6A04F", "앞날개, 뒷날개", 2.4, "78%"],
    ["더스티 로즈", "#B79687", "뒤표지", 2.2, "86%"],
    ["딥 레드", "#761611", "깃털, 소제목", 1.6, "100%"],
    ["다크 브라운", "#43341D", "날개 글자", 1.3, "72%"],
    ["아이보리", "#EBDFD5", "제목", 1.5, "82%"],
];
$("books").innerHTML = colors
    .map(([name, code, use, wide, tall]) => {
        const ink = ["#C6A04F", "#B79687", "#EBDFD5"].includes(code) ? "#1a0d06" : "#fff";
        const edge = code === "#0B0A0C" ? "border:1px solid #ebdfd555" : "";
        return `<div style="--f:${wide};--h:${tall};background:${code};color:${ink};${edge}"><span>${name} ${code}<br>${use}</span></div>`;
    })
    .join("");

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

// ========== 맨 위로 ==========
$("topBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
