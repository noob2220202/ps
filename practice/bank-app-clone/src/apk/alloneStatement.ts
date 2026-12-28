// 올원 APK 의 은행 거래내역 기본 데이터 (server/allone-statement.json, 비공개 · 없으면 예시 그대로). local.ts 가 올원 빌드에서만 import
import { setAlloneStatement } from "../../server/allone-seed.mjs";

export function loadAlloneStatement() {
  setAlloneStatement(Object.values(import.meta.glob("../../server/allone-statement.json", { eager: true, import: "default" }))[0] ?? null);
}
