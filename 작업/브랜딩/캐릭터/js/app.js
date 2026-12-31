// 캐릭터 네 페이지가 함께 쓰는 자바스크립트
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// ========== 폴짝 뛰기 ==========
function hop(img) {
    if (calm.matches) return;
    img.classList.remove("hop");
    void img.offsetWidth; // 처음부터 다시 움직이게 합니다
    img.classList.add("hop");
}

// ========== 형광펜: 화면에 들어오면 칠합니다 ==========
const pen = new IntersectionObserver((list) => {
    list.forEach((box) => box.isIntersecting && box.target.classList.add("on"));
}, { threshold: 1 });
document.querySelectorAll(".pen").forEach((mark) => pen.observe(mark));

// ========== 표정: 고른 얼굴을 크게 보여 줍니다 ==========
const faces = document.querySelectorAll(".face");
faces.forEach((button) => {
    button.addEventListener("click", () => {
        faces.forEach((one) => one.setAttribute("aria-pressed", one === button));
        $("bigFace").src = button.querySelector("img").src;
        $("bigFace").alt = button.dataset.name + " 표정";
        $("faceName").textContent = button.dataset.name;
        hop($("bigFace"));
    });
});

// ========== 포즈: 화면에 들어오면 한 번, 마우스를 올리거나 누르면 다시 폴짝 ==========
const poses = document.querySelectorAll(".poses img, .views img, .colors img");
const seen = new IntersectionObserver((list) => {
    list.forEach((box) => {
        if (!box.isIntersecting) return;
        seen.unobserve(box.target);
        const order = [...box.target.closest("div").children].indexOf(box.target.parentElement);
        setTimeout(() => hop(box.target), order * 90);
    });
}, { threshold: 0.6 });
poses.forEach((img) => {
    seen.observe(img);
    img.addEventListener("pointerenter", () => hop(img));
});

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
