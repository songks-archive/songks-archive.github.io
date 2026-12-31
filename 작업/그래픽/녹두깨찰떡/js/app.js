// 녹두 깨찰떡 상세페이지 소개
const $ = (id) => document.getElementById(id);

// ========== 첫 화면: 손잡이를 밀면 상세페이지가 내려갑니다 ==========
const strip = $("strip");
function scrollPhone() {
    const room = strip.scrollHeight - strip.parentElement.clientHeight;
    strip.style.transform = `translateY(${-room * ($("turn").value / 100)}px)`;
}
$("turn").addEventListener("input", scrollPhone);
addEventListener("resize", scrollPhone);

// ========== 흐름: [제목, 설명] ==========
const steps = [
    ["첫눈에 맛부터", "크게 쌓아 올린 떡 사진과 이름만 보여 줍니다. 긴 설명은 뒤로 미뤘습니다."],
    ["고민을 먼저 말하기", "손님이 망설이는 이유 세 가지를 짚습니다."],
    ["그래서 준비했습니다", "고민에 대한 답을 바로 이어 붙였습니다."],
    ["매력은 세 장으로", "쫀득함, 고소함, 든든함을 가까이 찍은 사진과 한 줄 설명으로 묶었습니다."],
    ["크기는 같은 틀로", "세 가지 크기를 같은 자리, 같은 순서로 놓아 헷갈리지 않고 비교합니다."],
    ["먹는 장면까지", "커피와 함께, 에이드와 함께, 전자레인지에 살짝. 사고 난 뒤의 모습을 그려 줍니다."],
    ["믿음으로 마무리", "1965년에 시작한 가게 이야기와 당일 제조, 배송과 보관 안내로 끝맺습니다."],
];
$("fold").innerHTML = steps.map(([title], n) => `<button type="button" data-n="${n}" aria-label="${title} 보기"><img src="images/scene${n + 1}.webp" alt=""></button>`).join("");
const cuts = [...$("fold").children];

function showScene(n) {
    const [title, text] = steps[n];
    cuts.forEach((b, i) => {
        b.classList.toggle("on", i === n);
        b.setAttribute("aria-pressed", i === n);
    });
    $("partImg").src = `images/scene${n + 1}.webp`;
    $("partImg").alt = `상세페이지 장면: ${title}`;
    $("partName").textContent = title;
    $("partText").textContent = text;
    $("foldRange").value = n + 1;
    $("foldRange").setAttribute("aria-valuetext", title);
}
$("fold").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) showScene(+b.dataset.n);
});
$("foldRange").addEventListener("input", (e) => showScene(e.target.value - 1));
showScene(0);

// ========== 색: [이름, 색, 글자색, 두께] 위에서부터 쌓습니다 ==========
$("cake").innerHTML = [
    ["녹두", "#F1C95B", "#2E211D", 74],
    ["크림", "#F8EEE3", "#2E211D", 66],
    ["깨", "#2E211D", "#FFFFFF", 60],
    ["", "#F8EEE3", "", 44],
    ["", "#F1C95B", "", 34],
    ["보자기", "#4F2450", "#FFFFFF", 64],
].map(([name, code, ink, h]) => `<div style="--h:${h}px;background:${code};color:${ink}">${name ? `<b>${name}</b><span>${code}</span>` : ""}</div>`).join("");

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

// ========== 상세 기획서: 펼치면 기획서로, 접으면 맨 위로 ==========
$("brief").addEventListener("shown.bs.collapse", () => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    $("brief").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
});
$("brief").addEventListener("hidden.bs.collapse", () => scrollTo({ top: 0, behavior: "instant" }));

// ========== 맨 위로 ==========
$("topBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
