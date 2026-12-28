package dev.answerkey.toss;

import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.PixelFormat;
import android.graphics.drawable.Drawable;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebView;
import androidx.annotation.NonNull;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

/**
 * 토스 (연습용, 배포하지 않음). 웹 앱(apk-toss/www)을 Capacitor 웹뷰로 띄운다 — 서버 없이 폰 안에서만 돈다
 * (서버 코드를 웹뷰 안에서 돌리고, 데이터는 웹뷰 IndexedDB 의 SQLite 바이트: bank-app-clone/src/apk/).
 *
 * 상태바 · 내비 바: Capacitor SystemBars(insetsHandling native) — 웹뷰는 기기마다 다른 상태바 · 내비 바(제스처 / 3버튼 · 노치) 높이만큼
 * 안쪽에만 그려져 겹치지 않는다. 그 띠의 색은 웹이 TossBars 플러그인으로 알려 주는 지금 화면의 맨 위 · 맨 아래 색
 * (src/apk/tossBars.ts) — 화면마다 바탕이 달라도 띠가 이어져 보이게. 아이콘 밝기도 그 색에 맞춤.
 * 시작 화면: 시스템 시작 화면은 그림 없이 바탕색만 (styles.xml) — 토스 로고는 웹의 시작화면에서 한 번만 나온다.
 */
public class MainActivity extends BridgeActivity {

    /** 위 절반은 상태바 색, 아래 절반은 내비 바 색 (가운데는 웹뷰가 덮음) */
    private static final class BarsDrawable extends Drawable {
        final Paint top = new Paint();
        final Paint bottom = new Paint();

        @Override
        public void draw(@NonNull Canvas c) {
            int w = getBounds().width(), h = getBounds().height();
            c.drawRect(0, 0, w, h / 2f, top);
            c.drawRect(0, h / 2f, w, h, bottom);
        }

        @Override public void setAlpha(int a) {}
        @Override public void setColorFilter(ColorFilter f) {}
        @Override public int getOpacity() { return PixelFormat.OPAQUE; }
    }

    private final BarsDrawable bars = new BarsDrawable();

    private static boolean isLight(int color) {
        double l = 0.299 * Color.red(color) + 0.587 * Color.green(color) + 0.114 * Color.blue(color);
        return l > 150;
    }

    void setBars(int top, int bottom) {
        bars.top.setColor(top);
        bars.bottom.setColor(bottom);
        View decor = getWindow().getDecorView();
        // SystemBars 플러그인이 시작 · 테마 바뀔 때 바탕을 창 기본색으로 덮어씀 → 부를 때마다 다시 이 Drawable 로
        if (decor.getBackground() != bars) decor.setBackground(bars);
        bars.invalidateSelf();
        decor.invalidate();
        WindowInsetsControllerCompat ctl = WindowCompat.getInsetsController(getWindow(), decor);
        ctl.setAppearanceLightStatusBars(isLight(top));
        ctl.setAppearanceLightNavigationBars(isLight(bottom));
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(TossBarsPlugin.class);
        super.onCreate(savedInstanceState);
        if (getBridge() == null || getBridge().getWebView() == null) return;
        WebView web = getBridge().getWebView();
        // 시스템 글꼴 크기를 웹뷰 글자 확대로 따르지 않는다: 화면이 dp 기준 절대 위치라 글자만 커지면 겹치고 잘린다.
        web.getSettings().setTextZoom(100);

        int bg = getResources().getColor(R.color.toss_bg, getTheme());
        bars.top.setColor(bg);
        bars.bottom.setColor(bg);
        getWindow().getDecorView().setBackground(bars);
        // 웹뷰를 감싼 부모들은 투명하게 → 띠 자리에 위 Drawable 이 보임
        for (View v = (View) web.getParent(); v != null && v != getWindow().getDecorView(); v = v.getParent() instanceof View ? (View) v.getParent() : null) {
            v.setBackgroundColor(Color.TRANSPARENT);
        }
    }
}
