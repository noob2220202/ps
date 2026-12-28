import { createPortal } from "react-dom";
import "./hana-restrict.css";

// 하나은행 '거래제한 안내' 팝업 (🔔 관리 패널 '거래제한' 걸기 — profile.suspended, 연습용).
// 걸려 있으면 홈 · 보내기 화면에 들어올 때 뜨고, 출금가능금액은 0원으로 보임 (잔액은 그대로). 서버도 출금을 403 으로 막음
export function HanaRestrict({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  const phone = document.querySelector(".phone");
  const el = (
    <div className="hrx" role="alertdialog" aria-modal="true" aria-labelledby="hrx-title" aria-describedby="hrx-desc">
      <div className="hrx__box">
        <svg className="hrx__icon" width="44" height="44" viewBox="0 0 44 44" aria-hidden>
          <circle cx="22" cy="22" r="20" fill="#ffefe8" />
          <path d="M22 12.5v12" stroke="#f05a28" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="22" cy="30.5" r="2" fill="#f05a28" />
        </svg>
        <h2 id="hrx-title" className="hrx__title">
          거래제한 안내
        </h2>
        <p id="hrx-desc" className="hrx__desc">
          고객님의 계좌는 사고신고(지급정지) 접수로
          <br />
          출금 및 이체 거래가 제한되었습니다.
        </p>
        <dl className="hrx__info">
          <div>
            <dt>제한사유</dt>
            <dd>사고계좌 지급정지</dd>
          </div>
          <div>
            <dt>제한내용</dt>
            <dd>출금 · 이체 · 해지 불가</dd>
          </div>
        </dl>
        <p className="hrx__note">자세한 사항은 가까운 영업점 또는 고객센터로 문의해 주시기 바랍니다.</p>
        <button className="hrx__ok" onClick={onClose}>
          확인
        </button>
      </div>
    </div>
  );
  return phone ? createPortal(el, phone) : el;
}
