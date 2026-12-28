package dev.answerkey.toss;

import android.graphics.Color;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * 웹이 지금 화면의 맨 위 · 맨 아래 색을 알려 주면(src/apk/tossBars.ts) 상태바 · 내비 바 띠를 그 색으로 칠한다.
 * Capacitor 플러그인이라 웹뷰가 처음 페이지를 열 때부터 쓸 수 있다 (addJavascriptInterface 는 다음 페이지부터라 첫 실행에 안 됐음).
 */
@CapacitorPlugin(name = "TossBars")
public class TossBarsPlugin extends Plugin {

    @PluginMethod
    public void set(PluginCall call) {
        final int top, bottom;
        try {
            top = Color.parseColor(call.getString("top", "#ffffff"));
            bottom = Color.parseColor(call.getString("bottom", "#ffffff"));
        } catch (IllegalArgumentException e) {
            call.reject("bad color");
            return;
        }
        getActivity().runOnUiThread(() -> {
            ((MainActivity) getActivity()).setBars(top, bottom);
            call.resolve();
        });
    }
}
