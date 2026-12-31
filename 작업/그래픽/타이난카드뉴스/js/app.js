// 타이난 여행 카드뉴스 소개 페이지
const $ = (id) => document.getElementById(id);

// ========== 등불 [가로 위치 %, 줄 길이 px, 크기 px, 색] ==========
const lamps = [
    [4, 60, 88, "#c8231c"],
    [17, 20, 66, "#1f6fae"],
    [30, 110, 76, "#fff3d3"],
    [45, 34, 96, "#c8231c"],
    [60, 130, 70, "#2b8a5a"],
    [71, 40, 84, "#fff3d3"],
    [85, 90, 104, "#c8231c"],
];
$("lamps").innerHTML = lamps
    .map(([x, y, s, c], i) => `<div class="lamp" style="--x:${x}%;--y:${y}px;--s:clamp(${s * 0.55}px,${s / 11}vw,${s * 1.3}px);--c:${c};--t:${2.6 + (i % 3) * 0.7}s"><i></i></div>`)
    .join("");

// ========== 카드 뭉치 ==========
const sets = {
    f: [
        ["표지", "등불이 켜진 골목 사진과 큰 제목으로 시선을 잡습니다."],
        ["도입", "본격적인 소개에 앞서 여행 분위기를 전합니다."],
        ["풍수반상", "현지인들도 자주 찾는 대만 가정식 식당입니다."],
        ["릴리 과일가게", "제철 과일 빙수와 푸딩을 파는 가게입니다."],
        ["도소월", "단자이멘으로 이름난 전통 면요리 가게입니다."],
        ["이트 업 버거", "트러플 소고기 버거를 추천한 수제버거 가게입니다."],
        ["푸제이 빵집", "30년 넘게 이어온 빵집입니다."],
        ["마무리", "다음 여행도 함께하자는 인사로 끝냅니다."],
    ],
    h: [
        ["외관", "골목에서 올려다본 프로빈티아 호텔로 시작합니다."],
        ["로비 라운지", "기타와 피아노가 있는 우드톤 로비입니다."],
        ["굿즈 진열장", "로비를 지나며 눈에 띄는 진열장입니다."],
        ["객실", "하루의 끝, 편안하게 눕는 순간을 담았습니다."],
        ["세면대", "객실 안쪽까지 차례로 보여 줍니다."],
        ["공용 라운지", "야시장에서 사 온 음식을 펼쳐 놓기 좋은 곳입니다."],
        ["세탁실과 피트니스", "오래 머물 때 필요한 시설을 모았습니다."],
        ["마무리", "맛집 편과 같은 인사로 끝냅니다."],
    ],
};
const pile = $("pile");
let set = "f";
let now = 0;

function makePile() {
    pile.innerHTML = sets[set].map(([name], i) => `<img src="images/${set}${i + 1}.webp" alt="${name} 카드" draggable="false">`).join("");
    now = 0;
    showCard();
}

function showCard() {
    [...pile.children].forEach((img, i) => {
        const back = (i - now + 8) % 8; // 맨 앞 카드가 0
        const tilt = back === 0 ? 0 : (back % 2 ? 1 : -1) * (2 + Math.min(back, 3) * 1.6);
        img.style.zIndex = 8 - back;
        img.style.transform = `translate(${back ? tilt * 1.4 : 0}px, ${Math.min(back, 3) * 5}px) rotate(${tilt}deg)`;
        img.setAttribute("aria-hidden", back !== 0);
    });
    $("cardName").textContent = sets[set][now][0];
    $("cardText").textContent = sets[set][now][1];
    $("count").textContent = `${now + 1} / 8`;
}

// 앞 카드를 옆으로 날린 뒤 다음 카드를 보여 줍니다
let busy = false;
function go(step, side = -step) {
    if (busy) return;
    if (step < 0) {
        now = (now + 7) % 8;
        return showCard();
    }
    busy = true;
    pile.children[now].style.transform = `translateX(${side * 130}%) rotate(${side * 18}deg)`;
    setTimeout(() => {
        now = (now + 1) % 8;
        showCard();
        busy = false;
    }, 260);
}
$("next").addEventListener("click", () => go(1));
$("prev").addEventListener("click", () => go(-1));
pile.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
});

// 끌어서 넘기기
let from = null;
pile.addEventListener("pointerdown", (e) => {
    if (busy) return;
    from = e.clientX;
    pile.classList.add("drag");
    pile.setPointerCapture(e.pointerId);
});
pile.addEventListener("pointermove", (e) => {
    if (from === null) return;
    const x = e.clientX - from;
    pile.children[now].style.transform = `translateX(${x}px) rotate(${x / 24}deg)`;
});
function drop(e) {
    if (from === null) return;
    const x = e.type === "pointerup" ? e.clientX - from : 0;
    from = null;
    pile.classList.remove("drag");
    if (Math.abs(x) > 70) go(1, Math.sign(x));
    else showCard();
}
pile.addEventListener("pointerup", drop);
pile.addEventListener("pointercancel", drop);

// 맛집 편, 호텔 편
document.querySelectorAll("[data-set]").forEach((btn) =>
    btn.addEventListener("click", () => {
        if (busy) return;
        set = btn.dataset.set;
        document.querySelectorAll("[data-set]").forEach((b) => {
            b.classList.toggle("active", b === btn);
            b.setAttribute("aria-pressed", b === btn);
        });
        makePile();
    })
);
makePile();

// ========== 정보 틀 ==========
const spots = [...$("spots").children];
function point(btn) {
    spots.forEach((b) => b.classList.toggle("on", b === btn));
    $("spot").style.setProperty("--top", btn.dataset.top + "%");
    $("spot").style.setProperty("--tall", btn.dataset.tall + "%");
}
spots.forEach((btn) => {
    btn.addEventListener("click", () => point(btn));
    btn.addEventListener("mouseenter", () => point(btn));
});
point(spots[0]);

$("shops").innerHTML = [3, 4, 5, 6, 7].map((n) => `<button type="button" data-n="${n}">${sets.f[n - 1][0]}</button>`).join("");
function pickShop(n) {
    $("shop").src = `images/f${n}.webp`;
    $("shop").alt = `${sets.f[n - 1][0]} 소개 카드`;
    [...$("shops").children].forEach((b) => b.classList.toggle("on", b.dataset.n == n));
}
$("shops").addEventListener("click", (e) => e.target.dataset.n && pickShop(e.target.dataset.n));
pickShop(3);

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

// ========== 피드: 휴대폰에서만 스와이프로 넘깁니다 ==========
const small = matchMedia("(max-width: 767.98px)");
let phones;
function setPhones() {
    phones?.destroy();
    phones = small.matches && window.Swiper
        ? new Swiper("#phones", {
            slidesPerView: "auto",
            centeredSlides: true,
            spaceBetween: 14,
            longSwipesRatio: 0.2, // 조금만 밀어도 넘어갑니다
            grabCursor: true,
            keyboard: { enabled: true },
            pagination: { el: "#phones .swiper-pagination", clickable: true },
        })
        : null;
}
small.addEventListener("change", setPhones);
setPhones();

// ========== 맨 위로 ==========
$("topBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
