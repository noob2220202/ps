#!/usr/bin/env bash
# WON 답지 APK (연습용, 배포하지 않음) — 서버·PC·네트워크 없이 폰 혼자 도는 로컬 모드 빌드.
#
#   bash tools/build-apk.sh            # → tools/out/apk/WON-answer-key-debug.apk
#
# 1) 웹 빌드  VITE_WOORI_LOCAL=1 vite build → frontend/dist-apk  (backend 순수 로직을 sql.js 위에서 앱 안에 품는다 — frontend/src/WooriLocal.ts)
# 2) npx cap sync android              (dist-apk → android/app/src/main/assets/public, 플러그인 @capacitor/app)
# 3) gradle assembleDebug              (frontend/android, --max-workers=$WOORI_GRADLE_WORKERS 기본 2,
#                                       versionCode = 빌드 시각(2025-01-01 UTC 부터 분, build.gradle 기본값과 같다), 서명 = 저장소의 고정 연습용 키
#                                       frontend/android/app/woori-debug.keystore)
# 4) 복사 → tools/out/apk/WON-answer-key-debug.apk (gitignore)
#
# 필요: Node 22, JDK 21, Android SDK (platforms;android-36 · build-tools;35.0.0, 라이선스 수락) — ANDROID_HOME (기본 /opt/android-sdk).
# Gradle: PATH 의 gradle 이 래퍼와 같은 버전이면 그걸, 아니면 ./gradlew (처음 한 번 배포본을 받는다).
# 웹 답지(dist/, Express 백엔드)는 건드리지 않는다.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FE="$ROOT/frontend"
OUT_DIR="$ROOT/tools/out/apk"
APK_NAME="WON-answer-key-debug.apk"
# WOORI_APK_EMPTY=1 → 개인 거래 명세(backend/data/statement.json)를 빼고 통장 0원으로 시작하는 빈 APK (WON-empty-debug.apk). 데이터는 🔔 관리 패널 '거래내역 붙여넣기'로
EMPTY="${WOORI_APK_EMPTY:-0}"
if [ "$EMPTY" = "1" ]; then
  APK_NAME="WON-empty-debug.apk"
fi
WORKERS="${WOORI_GRADLE_WORKERS:-2}"

export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/opt/android-sdk}}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
if [ ! -d "$ANDROID_HOME/platforms" ] || [ ! -d "$ANDROID_HOME/build-tools" ]; then
  echo "Android SDK 가 없다: $ANDROID_HOME (platforms;android-36, build-tools;35.0.0 — frontend/README.md 'APK')" >&2
  exit 1
fi

cd "$FE"
if [ ! -d node_modules/@capacitor/cli ] || [ ! -d node_modules/sql.js ]; then
  echo "== npm install (frontend)"
  npm install
fi

echo "== 1/4 웹 빌드 (로컬 모드, VITE_WOORI_LOCAL=1 → dist-apk)"
if [ "$EMPTY" = "1" ]; then
  # 명세 파일을 잠깐 치워 두고 빌드한다 (import.meta.glob 이 번들에 넣지 못하게). 끝나면 — 실패해도 — 제자리로
  STMT="$ROOT/backend/data/statement.json"
  STMT_HOLD="$STMT.apk-empty-hold"
  if [ -f "$STMT" ]; then mv "$STMT" "$STMT_HOLD"; trap '[ -f "$STMT_HOLD" ] && mv "$STMT_HOLD" "$STMT"' EXIT; fi
  VITE_WOORI_EMPTY=1 VITE_WOORI_LOCAL=1 npx vite build
else
  VITE_WOORI_LOCAL=1 npx vite build
fi

echo "== 2/4 cap sync android"
npx cap sync android

echo "== 3/4 gradle assembleDebug (workers $WORKERS)"
cd "$FE/android"
printf 'sdk.dir=%s\n' "$ANDROID_HOME" > local.properties
WANT="$(sed -n 's/.*gradle-\([0-9.]*\)-.*/\1/p' gradle/wrapper/gradle-wrapper.properties)"
GRADLE="./gradlew"
if command -v gradle >/dev/null 2>&1 && gradle --version 2>/dev/null | grep -q "^Gradle $WANT\$"; then
  GRADLE="gradle"
fi
# versionCode = 빌드 시각의 2025-01-01 00:00 UTC 부터 분 (새 빌드가 이전 설치 위로 덮어 깔리게). build.gradle 이 -P 없이 쓰는 값과 같은 시계·단위라
# 이 스크립트 · Android Studio · ./gradlew 직접 중 어느 길로 빌드해도 나중 빌드가 늘 더 크다 (옛 커밋을 다시 빌드하면 더 커질 뿐 — 해 없음).
# 예전 값은 '낮은 버전'으로 거절될 때가 있었다 (지우고 깔면 폰에 저장된 잔액·거래내역이 사라진다): 커밋 수(rev-list --count)는 얕은 클론에서 줄고,
# HEAD 커밋 시각(%ct)은 같은 커밋을 gradle 로 먼저 빌드해 깐 APK 보다 작다. 예전 값(커밋 수 150 남짓)보다 늘 크고 Android 한도 2100000000 보다 한참 작다
VERSION_EPOCH=1735689600
VERSION_CODE="$(( ($(date +%s) - VERSION_EPOCH) / 60 ))"
echo "   versionCode $VERSION_CODE"
"$GRADLE" --no-daemon --max-workers="$WORKERS" -PwooriVersionCode="$VERSION_CODE" assembleDebug

echo "== 4/4 복사"
mkdir -p "$OUT_DIR"
cp app/build/outputs/apk/debug/app-debug.apk "$OUT_DIR/$APK_NAME"
ls -la "$OUT_DIR/$APK_NAME"
sha256sum "$OUT_DIR/$APK_NAME"
