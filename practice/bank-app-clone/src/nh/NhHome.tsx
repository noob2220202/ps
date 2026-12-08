import { useRef, useState } from "react";
import { paths } from "../api/endpoints";
import type { Account, HomeData } from "../api/types";
import { useApi } from "../api/useApi";
import { localAsset } from "../assets/Asset";
import { DevPanel } from "../dev-panel/DevPanel";
import { nhAccountLine } from "./banks";
import { NhAccountIcon, NhMenuIcon } from "./common";
import { NhHomeFeed } from "./NhHomeFeed";
import { useNhGo } from "./loading";
import "./nh-home.css";
import { useNhStatusBar } from "./theme";

// 콕뱅크 '일반' 홈 — 2026-12-03 녹화(영상1 0~6.5초, 영상2 0~19초 스크롤)의 새 모양. 480px = 384dp (1dp 1.25px)
//   위 고정 줄: 큰글 스위치 · 검색·알림·메뉴 (MY 아이콘 없어짐). 내리면 반투명(흐림) 바탕이 깔리고 내용이 그 밑으로 지나감
//   이준영님 > · 전체계좌 >  /  폴더 탭(NH농협 | 다른금융 | +) 붙은 계좌 카드  /  카드 밑 청록 띠(< 1/1 > 등록계좌 ⚙)
//   바로가기 칩(가로 스크롤) + 오른쪽 둥근 +  /  흰 판(콕추천~끝, NhHomeFeed.tsx)
//   아래 탭바(반투명): 아래로 내리면 숨고 위로 올리면 다시 나옴. 조금 내리면 오른쪽 아래 ↑(맨 위로)
// 예전의 '접힌 작은 계좌 카드' 머리는 새 녹화에 없어서 없앰

const TABS = ["상품", "마이데이터", "콕팜", "콕쇼핑", "콕혜택"];
const CHIPS: { label: string; to?: string }[] = [
  { label: "콕지갑" },
  { label: "콕콕농장" },
  { label: "카드명세" },
  { label: "계좌등록", to: "/register" },
  { label: "공과금" },
  { label: "환전" },
];
const TOP_BTN_AT = 240; // 이만큼 내리면 ↑ (영상2: 1.5초엔 없고 2초엔 있음)

export function NhHome() {
  // 영상의 상태바는 흰색 (그라데이션은 상태바 아래부터)
  useNhStatusBar("#17161b", { light: "#ffffff" });
  const go = useNhGo();
  const home = useApi<HomeData>(paths.home);
  const [panelOpen, setPanelOpen] = useState(false);
  const [bigText, setBigText] = useState(false);
  const [other, setOther] = useState(false); // 다른금융 탭
  const [hidden, setHidden] = useState(false); // 잔액 숨김 (🔒)
  const [scrollY, setScrollY] = useState(0);
  const [barHidden, setBarHidden] = useState(false); // 아래 탭바: 내리면 숨고 올리면 나옴
  const lastY = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const accounts = (home.data?.accounts ?? []).filter(
    (a) => a.bank.code === "nh" || a.kind === "main",
  );
  const [index, setIndex] = useState(0);
  const loading = home.status !== "error" && !home.data;
  const name = home.data?.profile.userName ?? "";

  const page = (d: number) => {
    const n = accounts.length;
    if (!n) return;
    const i = Math.max(0, Math.min(n - 1, index + d));
    setIndex(i);
    const el = cardsRef.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const onScroll = (y: number) => {
    const dy = y - lastY.current;
    lastY.current = y;
    setScrollY(y);
    if (y < 40) setBarHidden(false);
    else if (dy > 4) setBarHidden(true);
    else if (dy < -4) setBarHidden(false);
  };

  return (
    <div className="nh nh-gh-wrap">
      <div
        className="screen nh nh-gh"
        ref={scroller}
        onScroll={(e) => onScroll(e.currentTarget.scrollTop)}
      >
        <div className="nh-gh__page">
          {/* ---------- 맨 위 영역 (바탕 그라데이션은 .nh-gh-wrap) ---------- */}
          <section className="nh-gh__top">
            <button
              className="nh-gh__user"
              onClick={() => go("/accounts")}
              aria-label="내 정보"
            >
              {loading ? (
                <i className="nh-gh__skel nh-gh__skel--user" />
              ) : (
                <>
                  <b>{name}</b>님
                  <Chevron />
                </>
              )}
            </button>
            <button className="nh-gh__all" onClick={() => go("/accounts")}>
              전체계좌
              <Chevron />
            </button>

            {/* 폴더 탭: 고른 탭은 카드와 같은 색으로 붙고, 나머지는 반투명 */}
            <div className="nh-gh__ftabs">
              <button
                className={other ? "" : "on"}
                onClick={() => setOther(false)}
              >
                NH농협
              </button>
              <button
                className={other ? "on" : ""}
                onClick={() => setOther(true)}
              >
                다른금융
              </button>
              <button aria-label="추가" onClick={() => go("/register")}>
                +
              </button>
            </div>

            {/* 청록 띠 (카드 아래로 비죽 나옴) */}
            <div className="nh-gh__strip">
              {!other && !loading && accounts.length > 0 && (
                <>
                  <button
                    className="nh-gh__arrow"
                    aria-label="이전 계좌"
                    onClick={() => page(-1)}
                  >
                    <ArrowIcon dir={-1} />
                  </button>
                  <span className="nh-gh__count">
                    {Math.min(index, accounts.length - 1) + 1}/{accounts.length}
                  </span>
                  <button
                    className="nh-gh__arrow"
                    aria-label="다음 계좌"
                    onClick={() => page(1)}
                  >
                    <ArrowIcon dir={1} />
                  </button>
                </>
              )}
              <button className="nh-gh__reg" onClick={() => go("/accounts")}>
                등록계좌
                <GearIcon />
              </button>
            </div>

            <div className={`nh-gh__card${other ? " nh-gh__card--other" : ""}`}>
              {other ? (
                <div className="nh-gh__empty">
                  <p>
                    다른 금융기관 계좌를
                    <br />
                    콕뱅크에서 한번에 조회하세요
                  </p>
                  <button onClick={() => go("/accounts")}>계좌 연결하기</button>
                </div>
              ) : home.status === "error" ? (
                // 불러오기 실패: 카드 자리에 안내 + 다시 시도
                <div className="nh-gh__empty">
                  <p>
                    일시적인 오류가 발생했어요
                    <br />
                    계좌 정보를 불러오지 못했어요
                  </p>
                  <button onClick={home.retry}>다시 시도</button>
                </div>
              ) : loading ? (
                <Skeleton />
              ) : !accounts.length ? (
                <div className="nh-gh__empty">
                  <p>등록된 농협 계좌가 없어요</p>
                  <button onClick={() => go("/register")}>계좌 등록하기</button>
                </div>
              ) : (
                <div
                  className="nh-gh__cards"
                  ref={cardsRef}
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    const i = Math.round(el.scrollLeft / el.clientWidth);
                    if (i !== index)
                      setIndex(Math.max(0, Math.min(accounts.length - 1, i)));
                  }}
                >
                  {accounts.map((a) => (
                    <AccountBody
                      key={a.id}
                      a={a}
                      hidden={hidden}
                      onHide={() => setHidden((h) => !h)}
                      go={go}
                      onRefresh={home.retry}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 바로가기 칩 (가로 스크롤) + 오른쪽 고정 + */}
          <div className="nh-gh__chips">
            <div className="nh-gh__chips-row">
              {CHIPS.map((c) => (
                <button key={c.label} onClick={() => c.to && go(c.to)}>
                  {c.label}
                </button>
              ))}
            </div>
            <button className="nh-gh__chips-add" aria-label="바로가기 추가">
              <PlusIcon />
            </button>
          </div>

          {/* ---------- 아래 흰 판: 콕추천부터 끝까지 (NhHomeFeed.tsx, 흐름 배치) ---------- */}
          <div className="nh-gh__feed">
            <NhHomeFeed go={go} />
          </div>
        </div>
      </div>

      {/* ---------- 위 고정 줄: 큰글 · 검색 · 알림 · 메뉴 ---------- */}
      <div className={`nh-gh__head${scrollY > 0 ? " nh-gh__head--scrolled" : ""}`}>
        <button
          className={`nh-gh__big${bigText ? " on" : ""}`}
          onClick={() => setBigText((v) => !v)}
          aria-pressed={bigText}
        >
          <i />
          큰글
        </button>
        <span className="nh-gh__icon nh-gh__icon--search">
          <SearchIcon />
        </span>
        <button
          className="nh-gh__icon nh-gh__icon--bell"
          aria-label="관리 패널"
          onClick={() => setPanelOpen(true)}
        >
          <BellIcon />
        </button>
        <button
          className="nh-gh__icon nh-gh__icon--menu"
          aria-label="메뉴"
          onClick={() => go("/accounts")}
        >
          <NhMenuIcon />
        </button>
      </div>

      {/* ---------- 아래 탭바 (반투명) / ↑ 버튼 ---------- */}
      <nav className={`nh-gh__tabbar${barHidden ? " nh-gh__tabbar--hide" : ""}`}>
        {TABS.map((t, k) => (
          <button key={t}>
            <i
              style={{
                ["--m" as string]: `url("${localAsset(`nh-gh-tab-${k + 1}`) ?? ""}")`, // 따옴표: 빌드 때 작은 SVG 는 data: 주소로 박혀서(작은따옴표 포함) 없으면 무효
              }}
            />
            {t}
          </button>
        ))}
      </nav>
      <button
        className={`nh-gh__top-btn${scrollY > TOP_BTN_AT ? " on" : ""}${barHidden ? "" : " nh-gh__top-btn--bar"}`}
        aria-label="맨 위로"
        onClick={() =>
          scroller.current?.scrollTo({ top: 0, behavior: "smooth" })
        }
      >
        <svg
          viewBox="0 0 24 24"
          width="24"
          height="24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden
        >
          <path d="M5 3.5h14M12 21V8.5M6.5 14 12 8.5l5.5 5.5" />
        </svg>
      </button>
      <DevPanel open={panelOpen} onClose={() => setPanelOpen(false)} />
    </div>
  );
}

// 계좌 카드 속: 아이콘 + 이름 ⌄ + ⋮ / 번호 + 복사 / 🔓 잔액 ↻ / 선 / ATM | 거래내역 | 송금
function AccountBody({
  a,
  hidden,
  onHide,
  go,
  onRefresh,
}: {
  a: Account;
  hidden: boolean;
  onHide: () => void;
  go: (to: string) => void;
  onRefresh: () => void;
}) {
  const line = nhAccountLine(a.bank, a.number ?? "");
  return (
    <div className="nh-gh__acc">
      <span className="nh-gh__acc-icon">
        <NhAccountIcon size={24} logo={a.logo} />
      </span>
      <button className="nh-gh__name" onClick={() => go(`/history/${a.id}`)}>
        {a.label}
        <SmallChevron />
      </button>
      <span className="nh-gh__more">
        <MoreIcon />
      </span>
      <span className="nh-gh__num">
        {line}
        <button
          className="nh-gh__copy"
          aria-label="계좌번호 복사"
          onClick={() => {
            navigator.clipboard
              ?.writeText((a.number ?? "").replace(/\D/g, ""))
              .catch(() => {});
          }}
        >
          <CopyIcon />
        </button>
      </span>
      <div className="nh-gh__bal">
        <button
          className="nh-gh__lock"
          aria-label={hidden ? "잔액 보이기" : "잔액 숨기기"}
          onClick={onHide}
        >
          <LockIcon locked={hidden} />
        </button>
        <b onClick={() => go(`/history/${a.id}`)}>
          {hidden ? "잔액보기" : `${a.balance.toLocaleString("ko-KR")}원`}
        </b>
        <button
          className="nh-gh__refresh"
          aria-label="새로고침"
          onClick={onRefresh}
        >
          <RefreshIcon />
        </button>
      </div>
      <i className="nh-gh__line" />
      <div className="nh-gh__acts">
        <button>ATM</button>
        <i />
        <button onClick={() => go(`/history/${a.id}`)}>거래내역</button>
        <i />
        <button onClick={() => go(`/send?from=${a.id}`)}>송금</button>
      </div>
    </div>
  );
}

// 불러오는 중 (영상1 37초): 회색 둥근 막대들, 버튼 자리엔 가운데 짧은 세로선만
function Skeleton() {
  return (
    <div className="nh-gh__acc nh-gh__acc--skel">
      <i className="nh-gh__skel nh-gh__skel--icon" />
      <i className="nh-gh__skel nh-gh__skel--name" />
      <i className="nh-gh__skel nh-gh__skel--num" />
      <i className="nh-gh__skel nh-gh__skel--bal" />
      <i className="nh-gh__line" />
      <i className="nh-gh__skel-sep" />
    </div>
  );
}

// ---------- 아이콘 ----------
function Chevron() {
  return (
    <svg
      className="nh-gh__chev"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <path d="m5.6 2.4 5.6 5.6-5.6 5.6" />
    </svg>
  );
}
function SmallChevron() {
  return (
    <svg
      className="nh-gh__schev"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
    >
      <path d="m3 5.8 5 5 5-5" />
    </svg>
  );
}
function ArrowIcon({ dir }: { dir: 1 | -1 }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={dir < 0 ? "M10 2.8 4.8 8l5.2 5.2" : "m6 2.8 5.2 5.2L6 13.2"} />
    </svg>
  );
}
function GearIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="19"
      height="19"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M10.2 2.8h3.6l.6 2.6 1.9 1.1 2.5-.8 1.8 3.1-1.9 1.8v2.2l1.9 1.8-1.8 3.1-2.5-.8-1.9 1.1-.6 2.6h-3.6l-.6-2.6-1.9-1.1-2.5.8-1.8-3.1 1.9-1.8v-2.2L3.4 8.8l1.8-3.1 2.5.8 1.9-1.1Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      aria-hidden
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
function CopyIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden
    >
      <rect x="3.2" y="6" width="9.6" height="11" rx="2" />
      <path d="M7 3.4h7.6a2 2 0 0 1 2 2V14" />
    </svg>
  );
}
function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
    >
      <circle cx="11" cy="11" r="7.6" />
      <path d="m16.6 16.6 4.6 4.6" />
    </svg>
  );
}
function BellIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M6.7 9.4a5.3 5.3 0 0 1 10.6 0v2.9l2.4 5.4H4.3l2.4-5.4Z" />
      <path d="M9.2 18.5a2.8 2.25 0 0 0 5.6 0" />
    </svg>
  );
}
function RefreshIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
    >
      <path d="M19.4 13.6A7.6 7.6 0 1 1 18.2 8.6" />
      <path d="M19 4.6v4.2h-4.2" />
    </svg>
  );
}
function MoreIcon() {
  return (
    <svg
      viewBox="0 0 4 18"
      width="4"
      height="18"
      fill="currentColor"
      aria-hidden
    >
      <circle cx="2" cy="2.4" r="1.5" />
      <circle cx="2" cy="9" r="1.5" />
      <circle cx="2" cy="15.6" r="1.5" />
    </svg>
  );
}
function LockIcon({ locked }: { locked: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden
    >
      <rect x="5.2" y="10.6" width="13.6" height="9.4" rx="2.7" />
      <path
        d={
          locked
            ? "M8.6 10.6V8a3.4 3.4 0 0 1 6.8 0v2.6"
            : "M8.6 10.6V8.3a3.4 3.4 0 0 1 6.65-1"
        }
      />
      <path d="M12 13.8v3" />
    </svg>
  );
}
