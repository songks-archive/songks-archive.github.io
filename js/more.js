// 작품 페이지 맨 아래: 같은 카테고리의 다른 작품을 이미지와 함께 보여 줍니다
{
    // [폴더 이름(주소), 이미지, 이름, 설명, 다른 폴더에 있으면 그 폴더]. 순서대로 돌아가며 다음 작품이 나옵니다
    const GROUPS = {
        브랜딩: [
            ["한입조선", "hanip", "한입조선", "한국 특산물 디저트 로고·패키지 브랜딩"],
            ["젤라또", "gelato", "SOLEIL GLACÉ", "젤라또 브랜딩과 홍보 영상"],
            ["캐릭터", "friends", "Leafy Leafy Friends", "캐릭터 네 마리와 굿즈"],
            ["언제나", "always_photo", "언제나", "디저트 브랜드 패키지"],
        ],
        그래픽: [
            ["타이난카드뉴스", "../tainan", "타이난 여행 카드뉴스", "맛집 편과 호텔 편"],
            ["콤부차카드뉴스", "kombucha", "슬로운 콤부차 카드뉴스", "집에서 만드는 콤부차 키트"],
            ["북커버", "../h-book", "캣칭 파이어 북커버", "헝거게임 2권 표지 리디자인"],
            ["삼성생명포스터", "../samsung", "삼성생명 배드민턴 페스티벌", "포스터 공모전 참가작"],
            ["녹두깨찰떡", "tteok", "녹두 깨찰떡 상세페이지", "떡집 상품 상세페이지"],
        ],
        앱상세: [
            ["오늘한끼", "hankki", "오늘 한끼", "상황에 맞는 한 끼를 골라 주는 앱"],
            ["한입조선웹사이트", "hanip_web", "한입조선 브랜드 사이트", "전통 디저트 브랜드 웹사이트", "../웹"],
        ],
        영상: [
            ["대성에너지", "v_daesung", "얼어붙은 취업 전쟁", "공모전 참가작, AI 애니메이션"],
            ["스트로커스", "v_strokus", "스트로커스 브랜드 필름", "배드민턴 브랜드 광고"],
            ["닥터지", "v_drg", "닥터지 선크림", "직접 촬영한 제품 광고"],
            ["영화의전당", "v_cinema", "영화보다 더 영화 같은 하루", "영화의전당 라이브러리 홍보영상"],
            ["원두광고", "v_coffee", "VIBE BEANS", "가상의 원두 브랜드 광고"],
            ["경륜경정", "v_keirin", "경륜·경정 사건 파일", "숏폼 공모전 참가작"],
            ["센텀직업전문학교", "v_centum", "센텀직업전문학교 홍보영상", "처음으로 직접 찍고 편집한 영상"],
        ],
    };
    const TITLE = { 브랜딩: "다른 브랜딩 작업", 그래픽: "다른 그래픽 작업", 앱상세: "다른 앱·웹 작업", 영상: "다른 영상 작업" };

    // 주소에서 카테고리와 지금 작품을 알아냅니다: …/작업/영상/닥터지/닥터지.html
    const [group, folder] = decodeURIComponent(location.pathname).split("/").slice(-3).map((name) => name.normalize("NFC"));
    const works = GROUPS[group];
    const here = works.findIndex((work) => work[0] === folder);
    const others = [1, 2, 3].slice(0, works.length - 1).map((step) => works[(here + step) % works.length]);

    const box = document.createElement("div");
    box.className = "container same-box";
    box.innerHTML = `
        <section class="same same-${others.length}" aria-label="${TITLE[group]}">
            <p class="same-title">${TITLE[group]}</p>
            <ul>${others.map(([name, photo, title, about, group = "."]) => `
                <li><a href="../${group}/${name}/${name}.html">
                    <span class="same-photo"><img src="../../../images/chess/${photo}.webp" alt="" loading="lazy"></span>
                    <span><b>${title}</b><small>${about}</small></span>
                </a></li>`).join("")}
            </ul>
        </section>`;
    // "작업을 마치고" 바로 위에 붙입니다. 마무리 글이 언제나 맨 아래에 옵니다
    const done = document.querySelector(".done, .after-row");
    const footer = document.querySelector("footer");
    if (footer?.contains(done)) {
        done.closest(".container").before(box);
    } else if (footer) {
        // 마무리 글이 따로 색칠된 칸에 있으면, 바닥글과 같은 색의 칸을 그 위에 만듭니다
        const band = document.createElement("div");
        const { backgroundColor, color } = getComputedStyle(footer);
        Object.assign(band.style, { backgroundColor, color });
        band.append(box);
        done.closest("section").before(band);
    } else {
        box.classList.remove("container");
        done.before(box);
    }
}
