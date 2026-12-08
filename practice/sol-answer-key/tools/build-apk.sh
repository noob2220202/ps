#!/usr/bin/env bash
# 슈퍼SOL 답지 APK (연습용, 배포하지 않음) — woori-answer-key/tools/build-apk.sh 를 참고했지만
# 서버·로컬 모드 플래그가 없다: 모든 데이터가 SolData.ts 의 고정 상수라 평범한 웹 빌드 하나로 충분하다.
#
#   bash tools/build-apk.sh            # → tools/out/apk/SOL-answer-key-debug.apk
#
# 1) 웹 빌드        npm run build → frontend/dist
# 2) npx cap sync android          (dist → android/app/src/main/assets/public, 플러그인 @capacitor/app)
# 3) gradle assembleDebug          (frontend/android, --max-workers=$SOL_GRADLE_WORKERS 기본 2,
#                                   versionCode = 빌드 시각의 2025-01-01 00:00 UTC 부터 분 — woori 와 같은 방식)
# 4) 복사 → tools/out/apk/SOL-answer-key-debug.apk (gitignore)
#
# 필요: Node 22, JDK 21, Android SDK (platforms;android-36 · build-tools;35.0.0, 라이선스 수락) — ANDROID_HOME (기본 /opt/android-sdk).
# Gradle: PATH 의 gradle 이 래퍼와 같은 버전이면 그걸, 아니면 ./gradlew (처음 한 번 배포본을 받는다).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FE="$ROOT/frontend"
OUT_DIR="$ROOT/tools/out/apk"
APK_NAME="SOL-answer-key-debug.apk"
WORKERS="${SOL_GRADLE_WORKERS:-2}"

export ANDROID_HOME="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-/opt/android-sdk}}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
if [ ! -d "$ANDROID_HOME/platforms" ] || [ ! -d "$ANDROID_HOME/build-tools" ]; then
  echo "Android SDK 가 없다: $ANDROID_HOME (platforms;android-36, build-tools;35.0.0)" >&2
  exit 1
fi

cd "$FE"
if [ ! -d node_modules/@capacitor/cli ]; then
  echo "== npm install (frontend)"
  npm install
fi

echo "== 1/4 웹 빌드 (→ dist)"
npx vite build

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
# versionCode = 빌드 시각의 2025-01-01 00:00 UTC 부터 분 (새 빌드가 이전 설치 위로 덮어 깔리게 — woori-answer-key/tools/build-apk.sh 와 같은 시계·단위)
VERSION_EPOCH=1735689600
VERSION_CODE="$(( ($(date +%s) - VERSION_EPOCH) / 60 ))"
echo "   versionCode $VERSION_CODE"
"$GRADLE" --no-daemon --max-workers="$WORKERS" -PsolVersionCode="$VERSION_CODE" assembleDebug

echo "== 4/4 복사"
mkdir -p "$OUT_DIR"
cp app/build/outputs/apk/debug/app-debug.apk "$OUT_DIR/$APK_NAME"
ls -la "$OUT_DIR/$APK_NAME"
sha256sum "$OUT_DIR/$APK_NAME"
