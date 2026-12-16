package dev.answerkey.sol;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Window;
import androidx.core.view.WindowCompat;
import com.getcapacitor.BridgeActivity;

/**
 * 신한 SOL 답지 (연습용, 배포하지 않음). 웹 앱(frontend/dist-apk)을 Capacitor 웹뷰로 띄운다.
 *
 * 가장자리 그리기(edge-to-edge)를 모든 안드로이드 버전에서 켠다. Android 15+ 는 원래 켜져 있지만 14 이하에선 꺼져 있어
 * 웹뷰가 진짜 상태바·내비 바 사이에만 놓이는데도 Capacitor SystemBars(insetsHandling 'css')는 --safe-area-inset-* 에
 * 바 높이를 넣는다 → 앱(SolNativeChrome.ts)이 바 높이를 한 번 더 빼서 화면 전체가 작아지고 둘레에 검은 띠가 생겼다.
 * 켜면 어느 버전이든 웹뷰가 바 밑까지 그리고, 바 뒤는 앱이 화면 색으로 칠한다.
 */
public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Window window = getWindow();
        WindowCompat.setDecorFitsSystemWindows(window, false);
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            // 3버튼 내비 바에 시스템이 반투명 막을 덧씌우지 않게 (앱이 칠한 색 그대로 보이게)
            window.setNavigationBarContrastEnforced(false);
            window.setStatusBarContrastEnforced(false);
        }
        // 시스템 글꼴 크기를 웹뷰 글자 확대로 따르지 않는다: 화면이 360 기준 절대 위치라 글자만 커지면 겹치고 잘린다.
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().getSettings().setTextZoom(100);
        }
    }
}
