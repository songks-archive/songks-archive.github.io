// 실제 사이트를 PC, 태블릿, 휴대폰 폭으로 바꿔 보여 줍니다
const box = document.getElementById("window");
const frame = box.querySelector("iframe");
const buttons = [...document.querySelectorAll(".sizes button")];
const phone = matchMedia("(max-width: 767.98px)");
let width = 1280;

function fit() {
    if (phone.matches) { // 휴대폰에서는 화면 그대로
        box.style.width = frame.style.width = frame.style.height = frame.style.transform = "";
        return;
    }
    const scale = Math.min(1, box.parentElement.querySelector(".live-top").clientWidth / width);
    box.style.width = width * scale + "px";
    frame.style.width = width + "px";
    frame.style.height = 100 / scale + "%";
    frame.style.transform = `scale(${scale})`;
}

buttons.forEach((button) => button.addEventListener("click", () => {
    width = +button.dataset.width;
    buttons.forEach((b) => b.setAttribute("aria-pressed", b === button));
    fit();
}));
addEventListener("resize", fit);
fit();

// 맨 위로
document.getElementById("topBtn").addEventListener("click", () => scrollTo({ top: 0 }));
