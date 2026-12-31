// 삼성생명 배드민턴 페스티벌 포스터 소개 페이지
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ========== 첫 화면: 마우스를 따라 경기장이 움직이고, 스크롤하면 셔틀콕이 날아갑니다 ==========
const hero = $("hero");
if (!calm) {
    hero.addEventListener("pointermove", (e) => hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5) * 2));
    addEventListener("scroll", () => scrollY < innerHeight * 1.2 && hero.style.setProperty("--fly", scrollY / innerHeight), { passive: true });
}

// ========== 포스터 기울이기 ==========
const tilt = $("tilt");
if (!calm) {
    tilt.addEventListener("pointermove", (e) => {
        const box = tilt.getBoundingClientRect();
        tilt.style.setProperty("--rx", ((e.clientX - box.left) / box.width - 0.5) * 2);
        tilt.style.setProperty("--ry", ((e.clientY - box.top) / box.height - 0.5) * 2);
    });
    tilt.addEventListener("pointerleave", () => {
        tilt.style.setProperty("--rx", 0);
        tilt.style.setProperty("--ry", 0);
    });
}

// ========== 스케치와 완성본 비교 ==========
const wipe = $("wipe");
const box = $("wipeBox");
function setWipe(value) {
    wipe.value = value;
    box.style.setProperty("--w", wipe.value + "%");
}
wipe.addEventListener("input", () => setWipe(wipe.value));
function dragWipe(e) {
    const r = box.getBoundingClientRect();
    setWipe(((e.clientX - r.left) / r.width) * 100);
}
box.addEventListener("pointerdown", (e) => {
    box.setPointerCapture(e.pointerId);
    dragWipe(e);
});
box.addEventListener("pointermove", (e) => e.buttons && dragWipe(e));

// ========== 색 ==========
const colors = [
    ["Deep Navy", "#1C265C", "#fff"],
    ["Royal Blue", "#24438D", "#fff"],
    ["Court Blue", "#2766AF", "#fff"],
    ["Sky Blue", "#88B1D9", "#1C265C"],
    ["Ice White", "#F4F7FC", "#1C265C"],
];
$("colors").innerHTML = colors
    .map(([name, code, ink]) => `<div style="background:${code};color:${ink};${code === "#F4F7FC" ? "box-shadow:inset 0 0 0 2px #88b1d9" : ""}"><span><b>${name}</b><br>${code}</span></div>`)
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
