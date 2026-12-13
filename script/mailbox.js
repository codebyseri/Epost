/* ==========================================================================
   내 우편함 — 최근 1개월 배송 카드 넘기기 (포트폴리오용 예시 데이터)
   ========================================================================== */
const parcelCard = document.querySelector("[data-parcel]");

if (parcelCard) {
  const parcels = [
    {
      date: "2026.03.18",
      type: "접수",
      state: "배송중",
      eta: "오늘(금) 도착 예정",
      icon: "fa-truck-fast",
      pay: "결제완료",
      name: "[화장품] 향기로운 퍼퓸 바디워시 & 로션 기프트 박스",
      people: "보내는 분 : 홍길동 → 받는 분 : 유**",
      location: "현재 위치 : 동서울우편집중국 (발송)",
    },
    {
      date: "2026.03.16",
      type: "접수",
      state: "접수완료",
      eta: "방문접수 3월 19일(목) 예정",
      icon: "fa-box",
      pay: "결제대기",
      name: "[도서] 개발 서적 3권",
      people: "보내는 분 : 홍길동 → 받는 분 : 김**",
      location: "현재 위치 : 나주우체국 (접수)",
    },
    {
      date: "2026.03.12",
      type: "수령",
      state: "배송완료",
      eta: "3월 13일(금) 도착",
      icon: "fa-house-circle-check",
      pay: "결제완료",
      name: "[식품] 제주 감귤 5kg",
      people: "보내는 분 : 박** → 받는 분 : 홍길동",
      location: "배달 장소 : 문 앞",
    },
  ];

  const get = (key) => parcelCard.querySelector(`[data-parcel-${key}]`);
  const fields = ["date", "type", "state", "eta", "name", "people", "location"];
  const pay = get("pay");
  const icon = get("icon");
  const count = get("count");
  let current = 0;

  const render = (index) => {
    current = (index + parcels.length) % parcels.length;
    const parcel = parcels[current];
    fields.forEach((key) => {
      get(key).textContent = parcel[key];
    });
    pay.textContent = parcel.pay;
    pay.classList.toggle("badge--wait", parcel.pay !== "결제완료");
    icon.className = `parcel__icon fa-solid ${parcel.icon}`;
    count.textContent = `${current + 1} / ${parcels.length}`;
  };

  get("prev").addEventListener("click", () => render(current - 1));
  get("next").addEventListener("click", () => render(current + 1));

  render(0);
}
