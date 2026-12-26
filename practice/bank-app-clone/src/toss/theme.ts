// 토스 다크 · 라이트 (테마는 앱을 열 때 한 번 정해짐 — platform/theme.ts. 바꾸면 다시 불러옴)
// 화면 코드에 박힌 색: tc(다크, 라이트) 로 둘 다 적거나, ink · surf · press 로 다크 색을 라이트 짝으로 (lightColor.ts)
import { THEME } from "../platform/theme";
import { lightColor } from "./lightColor";

export const TOSS_LIGHT = THEME === "light";
export const tc = <T,>(dark: T, light: T): T => (TOSS_LIGHT ? light : dark);
// 글자 · 아이콘 잉크
export const ink = (c: string) => (TOSS_LIGHT ? lightColor(c, "ink") : c);
// 바탕 칠
export const surf = (c: string) => (TOSS_LIGHT ? lightColor(c, "surface") : c);
// 누름 덧칠
export const press = (c: string) => (TOSS_LIGHT ? lightColor(c, "press") : c);
