import { useEffect, useRef, useState, type CSSProperties } from "react";
import { localAsset } from "../assets/Asset";
import "./nh-home-feed.css";

// 홈 아래쪽: 콕추천 ~ 콕금융생활 · 홈 화면 변경하기 (2026-12-03 녹화 2개, 영상2 0~18초).
// 흰 판 5장(모서리 둥근 구역, 사이 8dp 틈으로 바탕이 보임) + 맨 아래 '홈 화면 변경하기'. 흐름 배치(높이는 내용대로).
// 구역 안 자리는 녹화에서 잰 dp (영상 px ÷ 1.25, 구역 위 끝 = 0). 그림은 녹화에서 잘라 바탕을 투명하게 뺀 nh-hf-*.png
// (자리 [x, y, 폭, 높이] 는 그 카드 왼쪽 위 기준 — scratchpad 의 crops.py 가 잰 잉크 상자)

type Box = [number, number, number, number];

// 콕추천 10장 (영상2 9~14초에 차례로 지나간 것)
const REC: { title: string; desc: [string, string]; img: Box; ad?: boolean }[] =
  [
    {
      title: "MY 소비 다이어리",
      desc: ["소중한 추억을 기록하는", "소비 다이어리"],
      img: [172.8, 42.4, 61.6, 60],
    },
    {
      title: "공공서비스",
      desc: ["다양한 공공서비스를", "한곳에서 이용하기!"],
      img: [164, 31.2, 69.6, 72],
    },
    {
      title: "주식거래",
      desc: ["간편한 주식거래", "NH투자증권과 함께"],
      img: [174.4, 38.4, 52.8, 51.2],
      ad: true,
    },
    {
      title: "NH농협손해보험",
      desc: ["건강, 여행, 재산", "필요한 보험을 콕!"],
      img: [158.4, 26.4, 64.8, 70.4],
      ad: true,
    },
    {
      title: "NH농협생명",
      desc: ["내 보험고민", "농협생명에서 해결!"],
      img: [170.4, 36, 60.8, 55.2],
      ad: true,
    },
    {
      title: "NH콕! 운세",
      desc: ["술~술 풀리는", "인생 응원!"],
      img: [167.2, 36, 57.6, 56.8],
      ad: true,
    },
    {
      title: "농심천심키움적금",
      desc: ["콕콕농장 가꾸고", "우대금리 혜택까지"],
      img: [168, 23.2, 64, 79.2],
    },
    {
      title: "NH농협캐피탈",
      desc: ["장기렌터카", "초기부담없이!"],
      img: [165.6, 37.6, 62.4, 58.4],
      ad: true,
    },
    {
      title: "금현물 거래",
      desc: ["NH투자증권에서", "금 투자하기!"],
      img: [158.4, 28, 71.2, 77.6],
      ad: true,
    },
    {
      title: "알뜰폰 전용몰",
      desc: ["통신비를 절약하는", "최저가 요금제!"],
      img: [169.6, 40, 59.2, 48.8],
      ad: true,
    },
  ];

// 이벤트 배너 9장 (n/9 순서). 바탕색은 녹화에서 잰 값, 그림 자리는 배너 왼쪽 위 기준
const BANNERS: {
  bg: string;
  lines: [string, string, string];
  img: Box;
  ad?: boolean;
}[] = [
  {
    bg: "#f35556",
    lines: ["2027 갓생 스타트", "달력·다이어리", "증정 이벤트"],
    img: [153.6, 1.6, 168, 151.2],
  },
  {
    bg: "#231c6c",
    lines: ["콕뱅크가 준비한 연말 선물", "2026년", "콕! 감사제"],
    img: [153.6, 1.6, 168, 157.6],
  },
  {
    bg: "#f2634b",
    lines: ["신규서비스 신청하고 맞춤 알림 받기!", "국민비서 신규 서비스", "신청 이벤트"],
    img: [153.6, 1.6, 180, 164],
  },
  {
    bg: "#5276f3",
    lines: ["역대급 경품 대축제", "농심천심예적금", "출시 홍보 이벤트"],
    img: [193.6, 62.4, 128, 90.4],
  },
  {
    bg: "#009064",
    lines: ["증권추천 이벤트", "올해 마지막 콕! 추천", "쉬운 투자 시작!"],
    img: [172.8, 23.2, 152.8, 131.2],
    ad: true,
  },
  {
    bg: "#5175f2",
    lines: ["콕뱅크 회원을 위한 혜택", "손난로 보조배터리", "무료 증정!"],
    img: [153.6, 20, 161.6, 121.6],
  },
  {
    bg: "#00a282",
    lines: ["행운의 주인공 1000명!", "딱 21일,", "연말 저축대전"],
    img: [193.6, 53.6, 112, 88],
  },
  {
    bg: "#ec5a82",
    lines: ["최대 45% 특가, 농협맛선 김장대첩", "올해 김장 6만원대로 끝!", "배추부터 김치까지 한 번에"],
    img: [153.6, 1.6, 180, 151.2],
  },
  {
    bg: "#67ad30",
    lines: ["NH싱싱몰 샤인머스캣 상생행사", "고당도 샤인머스캣 사면", "쿵야스티커 증정"],
    img: [153.6, 2.4, 168, 156.8],
  },
];

const TILES: { sub: string; title: string; img: Box }[] = [
  { sub: "안전한 재테크", title: "금융상품몰", img: [88, 59.2, 60.8, 48.8] },
  { sub: "한정수량!", title: "특판상품", img: [112, 75.2, 33.6, 33.6] },
  { sub: "내게 딱맞는!", title: "예·적금 찾기", img: [88.8, 54.4, 56.8, 52.8] },
  { sub: "쉽고 빠른", title: "간편 대출", img: [107.2, 66.4, 41.6, 40.8] },
];

const LIFE: { sub: string; title: [string, string]; img: Box }[] = [
  {
    sub: "현명한 투자의 시작!",
    title: ["NH투자증권", "주식거래"],
    img: [32.8, 42.4, 63.2, 48.8],
  },
  {
    sub: "NH포인트 혜택 누리기!",
    title: ["NH멤버스", "서비스 알아보기"],
    img: [28.8, 41.6, 73.6, 50.4],
  },
  {
    sub: "내 보험 간편 조회",
    title: ["NH농협", "보험 알아보기"],
    img: [28.8, 44.8, 46.4, 36.8],
  },
];

export function NhHomeFeed({ go }: { go: (to: string) => void }) {
  void go; // 영상에 나오는 이동이 없음 (누르면 눌림 표시만)
  return (
    <div className="nh-hf">
      {/* ---------- 콕추천 + 이벤트 배너 ---------- */}
      <section className="nh-hf__sec nh-hf__sec--rec">
        <RecCarousel />
        <Banners />
      </section>

      {/* ---------- 콕모임 ---------- */}
      <section className="nh-hf__sec nh-hf__sec--moim">
        <Heading text="모임" />
        <button className="nh-hf__more">
          <PeopleIcon />
          모임 홈
        </button>
        <button className="nh-hf__card nh-hf__moim">
          <span className="nh-hf__moim-1">함께 쓰고 함께 즐기는</span>
          <span className="nh-hf__moim-2">
            콕모임을
            <br />
            시작해 볼까요?
          </span>
          <Pic name="nh-hf-moim" at={[136, 1.6, 197.6, 164.8]} />
        </button>
      </section>

      {/* ---------- 콕금융상품 ---------- */}
      <section className="nh-hf__sec nh-hf__sec--fin">
        <Heading text="금융상품" />
        <button className="nh-hf__card nh-hf__wcard nh-hf__notice">
          <Pic name="nh-hf-notice" at={[20.8, 32, 51.2, 44]} />
          <b>농협 생활 백서</b>
          <span>농협과 함께 든든하게 혜택은 더 크게</span>
        </button>
        <Savings />
        {TILES.map((t, k) => (
          <button
            key={t.title}
            className="nh-hf__card nh-hf__wcard nh-hf__tile"
            style={{ left: k % 2 ? 198 : 24, top: k < 2 ? 408 : 544 }}
          >
            <span>{t.sub}</span>
            <b>{t.title}</b>
            <Pic name={`nh-hf-tile-${k + 1}`} at={t.img} />
          </button>
        ))}
      </section>

      {/* ---------- 콕마이데이터(자산관리) ---------- */}
      <section className="nh-hf__sec nh-hf__sec--my">
        <Heading text="마이데이터(자산관리)" />
        <button className="nh-hf__card nh-hf__mydata">
          <span className="nh-hf__my-1">데이터 분석 기반</span>
          <b>나를 위한 맞춤자산관리</b>
          <span className="nh-hf__my-3">
            진단 받고 자산관리 시작
            <Chevron />
          </span>
          <Pic name="nh-hf-mydata" at={[164.8, 40.8, 170.4, 140.8]} />
        </button>
      </section>

      {/* ---------- 콕금융생활 ---------- */}
      <section className="nh-hf__sec nh-hf__sec--life">
        <Heading text="금융생활" />
        <button className="nh-hf__card nh-hf__farm">
          <span className="nh-hf__farm-1">콕콕농장!</span>
          <b>
            농사체험 게임하고
            <br />
            다양한 혜택 받으세요!
          </b>
          <Pic name="nh-hf-farm" at={[185.6, 35.2, 139.2, 140.8]} />
        </button>
        <Dots n={2} i={0} top={252.8} />
        <LifeRow />
      </section>

      <div className="nh-hf__end">
        <button className="nh-hf__home-edit">홈 화면 변경하기</button>
      </div>
    </div>
  );
}

// 구역 제목: '콕' 글자는 녹화에서 잘라 낸 모양(점 달린 콕)을 마스크로 — 글자색(currentColor)으로 칠해져 다크에서도 맞음
function Heading({ text }: { text: string }) {
  const src = localAsset("nh-hf-kok");
  return (
    <h2 className="nh-hf__h2">
      <i
        className="nh-hf__kok"
        aria-hidden
        style={{ ["--m" as string]: `url("${src ?? ""}")` }}
      />
      <span className="nh-hf__sr">콕</span>
      {text}
    </h2>
  );
}

// 콕추천: 카드 248 × 115.2, 사이 16, 왼쪽 24에 맞춰 멈춤(스크롤 스냅). 위 숫자는 멈춘 카드
function RecCarousel() {
  const [i, setI] = useState(0);
  return (
    <>
      <Heading text="추천" />
      <span className="nh-hf__count">
        <b>{i + 1}</b>/{REC.length}
      </span>
      <div
        className="nh-hf__rec"
        onScroll={(e) => {
          const el = e.currentTarget;
          const max = el.scrollWidth - el.clientWidth;
          const k =
            el.scrollLeft >= max - 2
              ? REC.length - 1
              : Math.round(el.scrollLeft / REC_STEP);
          setI(Math.max(0, Math.min(REC.length - 1, k)));
        }}
      >
        {REC.map((r, k) => (
          <button key={r.title} className="nh-hf__reccard">
            <b>{r.title}</b>
            <span>
              {r.desc[0]}
              <br />
              {r.desc[1]}
            </span>
            {r.ad && <em className="nh-hf__ad">AD</em>}
            <Pic name={`nh-hf-rec-${k + 1}`} at={r.img} />
          </button>
        ))}
      </div>
    </>
  );
}
const REC_STEP = 248 + 16;

// 이벤트 배너: 3초마다 다음 장(마지막 다음은 처음으로), 손으로도 넘김. ⏸ 누르면 멈춤
function Banners() {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = BANNERS.length;
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      const el = ref.current;
      if (!el) return;
      const cur = Math.round(el.scrollLeft / BANNER_STEP);
      el.scrollTo({ left: ((cur + 1) % n) * BANNER_STEP, behavior: "smooth" });
    }, 3000);
    return () => clearInterval(t);
  }, [paused, n]);
  return (
    <>
      <div
        className="nh-hf__banners"
        ref={ref}
        onScroll={(e) =>
          setI(
            Math.max(
              0,
              Math.min(n - 1, Math.round(e.currentTarget.scrollLeft / BANNER_STEP)),
            ),
          )
        }
      >
        {BANNERS.map((b, k) => (
          <button
            key={k}
            className="nh-hf__banner"
            style={{ background: b.bg }}
          >
            <Pic name={`nh-hf-banner-${k + 1}`} at={b.img} />
            <em className="nh-hf__event">이벤트</em>
            <span className="nh-hf__banner-1">{b.lines[0]}</span>
            <b>
              {b.lines[1]}
              <br />
              {b.lines[2]}
            </b>
            {b.ad && <em className="nh-hf__ad nh-hf__ad--banner">AD</em>}
          </button>
        ))}
      </div>
      <div className="nh-hf__pager">
        <span>
          <b>{i + 1}</b>/{n}
        </span>
        <button
          className="nh-hf__pause"
          aria-label={paused ? "재생" : "일시정지"}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? (
            <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden>
              <path d="M3 1.5v9l7.5-4.5Z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12" width="11" height="11" aria-hidden>
              <rect x="2.6" y="2" width="2.3" height="8" rx="0.6" fill="currentColor" />
              <rect x="7.1" y="2" width="2.3" height="8" rx="0.6" fill="currentColor" />
            </svg>
          )}
        </button>
        <button className="nh-hf__all">
          전체
          <Chevron />
        </button>
      </div>
    </>
  );
}
const BANNER_STEP = 336 + 24;

// 금융상품 적금 카드 (점 4개 = 4장, 손으로 넘김)
const SAVINGS = 4;
function Savings() {
  const [i, setI] = useState(0);
  return (
    <>
      <div
        className="nh-hf__savings"
        onScroll={(e) =>
          setI(Math.round(e.currentTarget.scrollLeft / (336 + 24)))
        }
      >
        {Array.from({ length: SAVINGS }, (_, k) => (
          <button key={k} className="nh-hf__card nh-hf__saving">
            <span className="nh-hf__saving-1">적금</span>
            <b>
              매월 일정한 금액을 예금하시면 만기에
              <br />
              목돈을 드리는 편리한 적금
            </b>
            <span className="nh-hf__saving-3">정기적금</span>
            <Pic name="nh-hf-saving" at={[193.6, 83.2, 141.6, 115.2]} />
          </button>
        ))}
      </div>
      <Dots n={SAVINGS} i={i} top={380.8} />
    </>
  );
}

// 금융생활 작은 카드 줄 + 오른쪽 둥근 > 버튼 (누르면 한 장씩 넘김)
function LifeRow() {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <>
      <div className="nh-hf__life" ref={ref}>
        {LIFE.map((c, k) => (
          <button key={k} className="nh-hf__card nh-hf__wcard nh-hf__lifecard">
            <Pic name={`nh-hf-life-${k + 1}`} at={c.img} />
            <span>{c.sub}</span>
            <b>
              {c.title[0]}
              <br />
              {c.title[1]}
            </b>
          </button>
        ))}
      </div>
      <button
        className="nh-hf__next"
        aria-label="다음"
        onClick={() =>
          ref.current?.scrollBy({ left: 130 + 12.8, behavior: "smooth" })
        }
      >
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
          <path
            d="M9.5 6l6 6-6 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </>
  );
}

function Dots({ n, i, top }: { n: number; i: number; top: number }) {
  return (
    <div className="nh-hf__dots" style={{ top }}>
      {Array.from({ length: n }, (_, k) => (
        <i key={k} className={k === i ? "on" : ""} />
      ))}
    </div>
  );
}

function Pic({ name, at: [x, y, w, h] }: { name: string; at: Box }) {
  const src = localAsset(name);
  if (!src) return null;
  const style: CSSProperties = { left: x, top: y, width: w, height: h };
  return (
    <img className="nh-hf__pic" src={src} alt="" style={style} draggable={false} />
  );
}

function Chevron() {
  return (
    <svg
      className="nh-hf__chev"
      viewBox="0 0 16 16"
      width="14"
      height="14"
      aria-hidden
    >
      <path
        d="M6 3.5l4.5 4.5L6 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PeopleIcon() {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <circle cx="7.6" cy="6.6" r="3" />
        <path d="M2.2 16.4c.5-3 2.6-4.6 5.4-4.6s4.9 1.6 5.4 4.6" />
        <path d="M12.6 3.8a2.9 2.9 0 0 1 0 5.6" />
        <path d="M14.6 11.9c1.6.6 2.8 2.1 3.2 4.5" />
      </g>
    </svg>
  );
}
