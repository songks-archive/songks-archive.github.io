// 언제나 페이지
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches; // 움직임을 줄인 화면
const icon = (name) => `<i class="bi bi-${name}" aria-hidden="true"></i>`;

// ========== 로고: 누른 부분만 밝게 ==========
{
    const buttons = [...$("parts").children];
    const pick = (now) => {
        buttons.forEach((button) => button.setAttribute("aria-pressed", button === now));
        $("bigPart").setAttribute("clip-path", `url(#clip-${now.dataset.part})`);
    };
    buttons.forEach((button) => button.addEventListener("click", () => pick(button)));
    pick(buttons[2]);
}

// ========== 브랜드 색: 누르면 색상 코드 복사 ==========
{
    const colors = [
        ["버건디", "#831B4F", "#FFFFFF"],
        ["플럼", "#6B485C", "#FFFFFF"],
        ["화이트", "#FFFFFF", "#4B3040"],
    ];

    $("colors").innerHTML = colors.map(([name, back, text]) => `
        <button type="button" data-code="${back}" style="background:${back};color:${text}" aria-label="${name} ${back} 복사하기">
            <svg viewBox="0 0 400 400" aria-hidden="true"><use href="#emblem"/></svg>
            <span><b>${name}</b>${back} ${icon("copy")}</span>
        </button>`).join("");

    $("colors").addEventListener("click", async (e) => {
        const button = e.target.closest("button");
        if (!button) return;
        const code = button.dataset.code;
        let message = code;
        try {
            await navigator.clipboard.writeText(code);
            message = code + " 복사했습니다";
        } catch { /* 복사할 수 없는 브라우저에서는 코드만 보여 줍니다 */ }
        $("toast").firstElementChild.textContent = message;
        bootstrap.Toast.getOrCreateInstance($("toast")).show();
    });
}

// ========== 스티커: 이름을 누르면 사진이 바뀝니다 ==========
{
    const buttons = [...$("sticker").querySelectorAll("button")];
    const photos = [...$("sticker").querySelectorAll(".sticker-photos img")];
    const pick = (now) => {
        buttons.forEach((button, i) => button.setAttribute("aria-pressed", i === now));
        photos.forEach((photo, i) => {
            photo.classList.toggle("on", i === now);
            photo.setAttribute("aria-hidden", i !== now);
        });
    };
    buttons.forEach((button, i) => button.addEventListener("click", () => pick(i)));
    pick(0);
}

// ========== 옆으로 넘기는 디저트 ==========
{
    const sweets = [
        ["choux", "슈"],
        ["mad", "마들렌"],
        ["tigre", "티그레"],
        ["tart", "딸기 타르트"],
        ["cup", "딸기 컵 케이크"],
        ["pud", "바나나 푸딩과 휘낭시에"],
        ["nougat", "누가"],
        ["dubai", "초콜릿 디저트"],
    ];
    $("counter").firstElementChild.innerHTML = sweets.map(([file, name]) => `
        <figure class="swiper-slide"><img src="images/${file}.webp" alt="" loading="lazy"><figcaption>${name}</figcaption></figure>`).join("");
    new Swiper("#counter", {
        slidesPerView: "auto",
        spaceBetween: 16,
        freeMode: true,
        grabCursor: true,
        keyboard: { enabled: true },
        mousewheel: { forceToAxis: true },
    });
}

// ========== 스크롤과 마우스에 반응하는 움직임 ==========
if (!calm) {
    document.documentElement.classList.add("moving");

    // 화면에 들어오면 나타납니다
    const see = new IntersectionObserver((boxes) => boxes.forEach((box) => {
        if (box.isIntersecting) box.target.classList.add("in");
    }), { threshold: 0.05 });
    document.querySelectorAll(".rise").forEach((el) => see.observe(el));

    // 첫 화면 뒤의 심볼이 마우스를 따라 움직입니다
    const hero = $("top");
    hero.addEventListener("pointermove", (e) => {
        hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
        hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
    });

    const slow = [...document.querySelectorAll(".slow")];
    const symbol = $("bigSymbol");
    const limit = (value, low, high) => Math.min(high, Math.max(low, value));
    let waiting = false;

    function move() {
        waiting = false;
        // 화면 가득 사진은 조금 천천히 따라옵니다
        slow.forEach((photo) => {
            const box = photo.parentElement.getBoundingClientRect();
            const middle = (box.top + box.height / 2 - innerHeight / 2) / ((innerHeight + box.height) / 2);
            photo.style.setProperty("--v", limit(middle, -1, 1).toFixed(3));
        });
        // 심볼은 내려온 만큼 그려집니다
        const top = symbol.parentElement.getBoundingClientRect().top;
        symbol.style.setProperty("--q", limit((innerHeight * 0.95 - top) / (innerHeight * 0.6), 0, 1).toFixed(3));
    }
    addEventListener("scroll", () => {
        if (!waiting) requestAnimationFrame(move);
        waiting = true;
    }, { passive: true });
    addEventListener("resize", move);
    move();
}

// ========== 맨 위로 ==========
$("topBtn").addEventListener("click", () => scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }));

// ========== PC에서 줄을 바꿀 수 있게 문장을 나눠 둡니다 ==========
document.querySelectorAll("main p, main dd").forEach((p) => {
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

// ========== 기획서: 펼치면 기획서로, 접으면 버튼이 있던 곳으로 ==========
$("brief").addEventListener("shown.bs.collapse", () => $("brief").scrollIntoView({ behavior: calm ? "auto" : "smooth" }));
$("brief").addEventListener("hidden.bs.collapse", () => $("plan").scrollIntoView({ behavior: "instant" }));
