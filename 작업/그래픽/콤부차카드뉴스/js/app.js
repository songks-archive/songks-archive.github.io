// 슬로운 콤부차 카드뉴스 소개 페이지
const $ = (id) => document.getElementById(id);

// ========== 기포 ==========
$("bubbles").innerHTML = Array.from({ length: 22 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--s:${8 + ((i * 13) % 26)}px;--t:${8 + ((i * 5) % 9)}s;--d:-${(i * 7) % 15}s"></i>`).join("");

// ========== 여덟 장 ==========
const cards = [
    ["관심", "카페 콤부차를 집에서"],
    ["구성", "상자에 든 열 가지"],
    ["재료", "유기농 원당과 그린티"],
    ["방법", "여섯 단계"],
    ["안심", "실패를 막는 30°C"],
    ["후기", "16일의 기록"],
    ["응용", "오미자를 넣은 2차 발효"],
    ["행동", "지금 시작하기"],
];
const reel = $("reel");
reel.firstElementChild.innerHTML = cards.map(([name, text], i) => `<button type="button" class="swiper-slide" data-n="${i + 1}"><img src="images/card${i + 1}.webp" width="900" height="1125" style="height:auto" alt=""><b>${name}</b>${text}</button>`).join("");
// 손을 놓으면 미끄러지듯 멈추는 Swiper
new Swiper(reel, {
    slidesPerView: "auto",
    spaceBetween: 14,
    breakpoints: { 992: { spaceBetween: 22 } },
    speed: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500,
    freeMode: { enabled: true, sticky: true },
    grabCursor: true,
    mousewheel: { forceToAxis: true },
    navigation: { prevEl: "#prev", nextEl: "#next" },
    a11y: { prevSlideMessage: "이전 카드", nextSlideMessage: "다음 카드", slideRole: "" },
});

const big = new bootstrap.Modal($("big"));
reel.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    $("bigImg").src = `images/card${btn.dataset.n}.webp`;
    $("bigImg").alt = cards[btn.dataset.n - 1].join(", ");
    big.show();
});

// ========== 온도: 30도를 넘으면 기다리고, 30도 아래면 스코비를 넣습니다 ==========
function setTemp() {
    const t = Number($("temp").value);
    const ok = t <= 30;
    $("deg").textContent = t;
    // 사진 속 눈금의 위치(%): 10도, 20도, 30도, 40도. 그 사이는 나눠서 계산합니다
    const marks = [97, 75.8, 51.3, 22.9];
    const k = Math.min(2, Math.floor((t - 10) / 10));
    $("line").style.setProperty("--at", marks[k] + ((marks[k + 1] - marks[k]) * (t - 10 - k * 10)) / 10 + "%");
    $("heat").style.setProperty("--hot", ok ? "#2f5a48" : "#7a2234");
    $("heatTitle").textContent = ok ? "이제 스코비를 넣어요" : "아직 뜨거워요";
    $("heatText").textContent = ok ? "30°C 이하가 되면 스코비와 스타터액을 함께 넣습니다." : "30°C 이하로 식을 때까지 기다립니다.";
}
$("temp").addEventListener("input", setTemp);
setTemp();

// ========== 여섯 단계 ==========
const six = [
    ["용기 소독", "뜨거운 물이나 오븐으로"],
    ["찻잎 우리기", "그린티를 진하게"],
    ["원당 녹이기", "따뜻할 때 저어서"],
    ["30°C 이하로", "온도 스티커로 확인"],
    ["스코비 넣기", "스타터액까지 함께"],
    ["천 덮고 발효", "날짜 적고 기다리기"],
];
$("six").innerHTML = six.map(([name, text], i) => `<div class="col"><img src="images/s${i + 1}.webp" alt="${name}" loading="lazy"><b>${name}</b>${text}</div>`).join("");

// ========== 16일의 일기 ==========
function setDay() {
    const d = Number($("day").value);
    const n = d < 22 ? 0 : d < 26 ? 1 : 2;
    const text = [
        ["1차 발효", d === 10 ? "천을 덮고 병에 날짜를 적었습니다. 이제 기다리기만 하면 됩니다." : `발효를 시작한 지 ${d - 10}일째. 조용히 기다립니다.`],
        ["2차 발효, 오미자 20g", "병에 옮기며 오미자를 넣었더니 분홍빛이 되었습니다."],
        ["시원하게 한 잔", "얼음을 가득 담아 마십니다. 톡 쏘는 나만의 콤부차입니다."],
    ][n];
    $("date").textContent = "7/" + d;
    $("dayTitle").textContent = text[0];
    $("dayText").textContent = text[1];
    $("diary").style.setProperty("--day", ["#ecd592", "#f0b9a4", "#f3c7bd"][n]);
    [...$("jar").children].forEach((img, i) => img.classList.toggle("on", i === n));
}
$("day").addEventListener("input", setDay);
setDay();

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
    phones = small.matches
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
