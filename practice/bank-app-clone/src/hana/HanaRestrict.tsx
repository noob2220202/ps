import { Dialog } from "../components/Sheet";

// 하나은행 거래제한 안내 (🔔 관리 패널 '거래제한' 걸기 — profile.suspended, 연습용).
// 실제 앱의 지급정지 팝업 캡처는 공개된 게 없어서, 생김새는 하나원큐 녹화에서 잰 알림창 그대로(흰 상자 · 왼쪽 정렬 16px · 초록 '확인', hana.css .dialog),
// 문구는 하나은행 공식 안내의 용어(사고신고 · 지급정지 · 출금거래 정지 · 영업점/고객센터 문의)로 씀.
// 걸려 있으면 홈 · 보내기 화면에 들어올 때 뜨고, 출금가능금액은 0원 (잔액은 그대로). 서버도 출금을 403 으로 막음
export const HANA_RESTRICT_MSG =
  "고객님의 계좌는 사고신고(지급정지) 등록으로 출금거래가 제한된 계좌입니다.\n자세한 사항은 가까운 영업점 또는 고객센터(1599-1111)로 문의하시기 바랍니다.";

export function HanaRestrict({ open, onClose }: { open: boolean; onClose: () => void }) {
  return <Dialog message={open ? HANA_RESTRICT_MSG : null} onClose={onClose} />;
}
