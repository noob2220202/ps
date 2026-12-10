// SolProductSection — 상품 탭(모든상품 메가메뉴) 9개 화면이 전부 재사용하는 "섹션" 블록.
//   헤더(리딩 글리프 + 제목 + 카운트 + 트레일링) → 칩 줄(발견) → CTA 박스(들) → 툴바 → 행 리스트 → 그룹들 →
//   더보기/접기 → 리스트 뒤 CTA(들). 249개 항목 전수 추출 JSON(megamenu_data/*.json)을 각 탭 화면이 "읽어서"
//   데이터만 넘긴다 — 이 파일 자체는 어느 탭의 실제 상품 데이터도 갖지 않는다. 치수 근거(영상 초 + 실측값)는 CSS 주석.
//
// ════════════════════════════════════ API ════════════════════════════════════
//
//   ■ 렌더 경로는 `look` 하나로 정한다(명시적 스위치)
//     look 없음      v1 레거시 경로 — 지금 9개 탭의 호출 그대로(title · count · cta · items[{ icon: 문자열 키, name,
//                    subtitle, badge: 문자열 }]). 예전 마크업·CSS 그대로 렌더한다(9개 경로 top/mid/bottom 27장 픽셀 동일).
//                    v2 전용 섹션 prop(leading 등)을 look 없이 넘기면 타입 오류다. 항목의 v2 전용 필드(rate 등)는 v1 이 그리지 않는다.
//     look='list'    v2 "전폭 네이비" 섹션 — 입출금/저축/카드/대출/외환/투자/퇴직연금/보험 탭. 섹션이 전폭(360)으로 깔리고
//                    좌우 인셋을 스스로 가진다(행 20, CTA 박스 15.7). 페이지 바탕은 탭 몫(#0a0f1c). 탭은 섹션을 세로로 쌓기만
//                    하면 된다 — 위/아래 꼬리 여백이 섹션 안에 있다(마지막 행 부제 잉크 밑 → 다음 띠 48.5, CTA 박스로
//                    끝나면 박스 밑 → 띠 40.3, 화살표 목록이면 43.7, 더보기/접기·띠 CTA 로 끝나면 그 블록 몫).
//                    위 여백은 앞에 무엇이 오는지에 따라 둘 중 하나다:
//                      · 탭 맨 위 배너(캐러셀) 바로 뒤 첫 섹션 → afterBanner (위 29.6: 배너 밑 → 제목 잉크 34.95, 탭 8개 공통)
//                      · 그 밖(앞 섹션의 띠 CTA 뒤, 또는 separator 띠 뒤) → 기본 위 37 (띠 밑 → 제목 잉크 42.1)
//     look='discover' v2 발견 탭 카드 — 섹션이 카드 자체(x 12~348, 바탕 #0a0f1c, 모서리 24, 안쪽 좌우 19.8)를 그린다.
//                    페이지 바탕(검정)과 카드 사이 8 간격은 탭 몫. 19.2px/600 밝은 제목, 48 타일 아이콘 + 회색 화살표 행.
//
//   ■ <SolProductSection> props — look='list'
//     look: 'list'                        필수(v2 스위치).
//     title: string                       섹션 제목 19.35px/600 #e4e5ec, 줄 높이 28. '(' ')' 는 앱처럼 좁혀 그린다.
//     count?: number                      제목 뒤 공백 + 파란 숫자(19.5px #4f7bfe).
//     leading?: ReactNode                 헤더 왼쪽 26x26 글리프 칸(x 19.2~45.2, 제목은 x=52). <img {...solArtImg(key)} />(아래 '그림 슬롯').
//                                         예) 카드 신용 다이얼·체크·프리미엄 트로피, 입출금 노란 동전 + 교환 화살표(deposit.json
//                                         33행), 증권계좌(신한) 빨강/파랑 촛대(165행), 외환 sections[].headerIcon.
//     trailing?: ReactNode                헤더 오른쪽(오른쪽 인셋 16, 여러 개면 사이 8.75), 제목 줄에 세로 가운데. 아래 표시용
//                                         컴포넌트는 헤더 높이를 늘리지 않는다(알약은 위아래로 넘침 — 177.3·178.8초 실측).
//                                         예) <SolProductFilterIcon/>(카드), <SolProductHeaderPill>…</SolProductHeaderPill>(투자).
//     cta?: SolProductCta                 v1 과 같은 { title, rows? } — 아이콘 없는 1행 CTA 박스(rows 라벨을 줄바꿈으로 이은 부제).
//     ctas?: SolProductCtaBlock[]         리스트 앞 CTA 블록들. 박스형 { rows: [{ icon?, title, subtitle? }, …] } — 행 여러 개면
//                                         행 사이 1px 구분선(#373c50). 영상의 CTA 는 전부 "박스 하나에 행 여러 개"라 박스를
//                                         연달아 두는 간격은 실측이 없다(두 번째 박스도 위 18.3 그대로). 띠형도 받는다(아래).
//     toolbar?: ReactNode                 CTA 와 리스트 사이 오른쪽 정렬 줄. 예) <SolProductSortLabel label="추천순"/>(저축 100.0초).
//     items?: SolProductItem[]            행 목록(groups 만 쓰는 섹션은 생략).
//     groups?: SolProductGroup[]          서브헤딩 그룹들(items 다음). 라벨 12.85px/600 #848a9c(x=20), 그룹 사이(또는 items 뒤)
//                                         1px 구분선(#1c2130, 좌우 19.7 인셋). 예) 신한은행 / 신한투자증권.
//     collapsedCount?: number             items 를 이 개수만 보이고 가운데 '더보기 ⌄'(15.05px #ced1dd). 누르면 전부 + '접기 ⌃'.
//                                         이것만 실제로 동작하는 버튼(aria-expanded).
//     defaultExpanded?: boolean           처음부터 펼친 상태(items 와 모든 그룹). 기본 false.
//     moreLabel?: string                  기본 '더보기'.
//     lessLabel?: string | null           기본 '접기'. null 이면 펼친 뒤 버튼을 없앤다.
//     moreIcon?: ReactNode                '더보기' 뒤 ⌄ 자리(10x6 칸)에 기본 그림 대신 넣을 그림(<img {...solArtImg(key)} /> — 제 크기로
//                                         칸 가운데, 아래 '그림 슬롯'). 생략하면 공용 크롭 'product-shared.more-chevron'(12x8, 85.4초).
//     lessIcon?: ReactNode                '접기' 뒤 ⌃ 자리(10x6 칸). 생략하면 공용 크롭 'product-shared.less-chevron'(12x8, 123.3초).
//     ctasAfter?: SolProductCtaBlock[]    리스트(와 더보기) 뒤 CTA 블록들 — 띠형 { variant: 'band', title, link?, art? }
//                                         (전폭 #0f1727, 높이 120): 보험 '서비스 안내'(197.7초), 카드 '카드사별 카드 비교'(123.3초),
//                                         퇴직연금 '퇴직연금 운용상품몰'(189.5초). 띠 위 간격은 앞 리스트 종류를 따라 자동
//                                         (간격 목록 뒤 = 다음 띠 자리, 화살표 목록 뒤, 더보기 버튼 뒤).
//     iconVariant?: SolProductIconVariant 행 아이콘 모양: 'bare'(기본, 24 상자) | 'tile'(48 타일) | 'plate'(카드 실물 자리 52x82,
//                                         r2) | 'none'(아이콘 칸 없음).
//     chevron?: boolean                   행 오른쪽 '>' — 기본 false(입출금/저축/카드/대출/외환), 보험·투자처럼 화살표가
//                                         보이는 목록만 true.
//     chevronIcon?: ReactNode             그 '>' 자리(24x24 칸)에 기본 그림 대신 넣을 그림(<img {...solArtImg(key)} />, 칸 가운데).
//                                         섹션의 모든 화살표 행(그룹 포함)에 같이 쓴다. 생략하면 공용 크롭 'product-shared.row-chevron'
//                                         (24x24, 196.5초 보험 '보장').
//     rowGap?: 'spaced' | 'tight'         행 사이 8px 간격 유무. 기본: chevron 목록 'tight', 그 외 'spaced'
//                                         (더보기로 펼쳐진 행끼리는 항상 간격 없음 — 86.9초 실측).
//     separator?: boolean                 섹션 맨 위 10px 띠(#17202e, 전폭) + 띠 밑 37. 첫 섹션엔 보통 안 씀.
//     afterBanner?: boolean               탭 맨 위 배너(캐러셀) 바로 뒤의 첫 섹션 — 위 여백 37 대신 29.6 (배너 밑변 → 제목 첫 글자
//                                         잉크 윗변 34.58~35.61: 82.3 입출금 · 100.0 적금 · 114.0 카드 · 135.0 대출 · 160.0 외환 ·
//                                         176.0 투자 · 187.5 퇴직연금 · 192.5초 보험). 이 8개 탭의 첫 섹션에 준다. separator 와
//                                         같이 주면 separator 가 이긴다(띠 밑 37).
//
//   ■ <SolProductSection> props — look='discover'
//     look: 'discover'                    필수.
//     title?: string                      카드 제목 19.2px/600 #f9f8fd(줄 높이 26). 생략하면 헤더 없이 칩/리스트부터.
//     chips?: ReactNode                   제목 밑 칩 줄 자리 — 카드 전폭(x 12~348)으로 깔린다. 칩 줄 컴포넌트가 스스로 가진
//                                         왼쪽 여백(19.75)으로 첫 칩이 x 31.8. 위아래 여백 없는 'wrap' 칩 줄 기준 자리이고,
//                                         'scroll' 칩 줄(위아래 16 여백)을 넣으면 그 16 은 섹션이 상쇄한다(74.5·76.6초 둘 다
//                                         제목 잉크 밑 → 칩 윗변 21).
//                                         예) <SolProductChipRow variant="wrap" …/>(요즘 내 관심사는?), <SolProductChipRow more …/>
//                                         (내 또래 인기상품).
//     items?: SolProductItem[]            카드 행(기본 48 타일 + '>' 화살표). 순위 행은 항목에 rank.
//     groups?: SolProductGroup[]          카드 안 그룹 — 구분선 없음. variant 'panel' 은 밝은 안쪽 판(#192532, 모서리 15,
//                                         x 27.8~332.3)에 라벨(x 47.7) + 판 타일(#262f3b) 행, 'plain'(기본)은 라벨(x 31.8) + 행.
//                                         예) 요즘 내 관심사는? → [{ label: '여행 준비 필수템 모음', variant: 'panel', … },
//                                         { label: '함께하면 좋은 상품', iconVariant: 'bare', … }] (chevron 은 섹션에서 false).
//     iconVariant?: SolProductIconVariant 기본 'tile'.
//     chevron?: boolean                   기본 true(특화 ZONE·통합 금융·상품 비교하기). 관심사/또래 카드는 false.
//     chevronIcon?: ReactNode             '>' 자리(24x24 칸)에 기본 그림 대신 넣을 그림 — list 와 같다. 생략하면 공용 크롭
//                                         'product-shared.row-chevron-discover'(24x24, 72.0초 특화 ZONE — 카드 바탕).
//     moreIcon? · lessIcon?: ReactNode    그룹 collapsedCount 의 더보기/접기 화살표 — list 와 같다(영상의 발견 카드엔 그 버튼이 없어
//                                         기본은 list 와 같은 공용 크롭).
//     (count·leading·trailing·cta·ctas·toolbar·ctasAfter·collapsedCount·rowGap·separator·afterBanner 는 발견 카드에 없어서
//      타입 오류. look 없는 v1 호출에 chevronIcon·moreIcon·lessIcon 을 넘겨도 타입 오류)
//
//   ■ SolProductItem
//     icon?: string | ReactElement        요소 = <img {...solArtImg(key)} />(아래 '그림 슬롯' — bare 24x24, tile 48 타일 전체 48x48).
//                                         v2에서 문자열 카테고리 키는 v1 호환용 — 기존 18종(bank, savings, …) CSS 그림을 그대로
//                                         그릴 뿐 영상 그림이 아니다(새 v2 호출은 크롭 <img> 를 넘길 것).
//                                         undefined(생략)면 빈 칸 — 칸 자리·크기는 그대로(bare 는 빈 24 칸, tile 은 CSS 타일 바탕
//                                         #171c29 · 판 #262f3b 만), 기본 그림을 채우지 않는다(v1 경로만 'bank' 로 채움).
//                                         'plate' 행: 요소(카드 앞면 중립 대체 <img> — 카드 앞면은 자르지 않는다, '그림 슬롯')를
//                                         52x82 칸에 꽉 채우고, 없거나 문자열이면 빈 칸(페이지 바탕 그대로 — 카드 그림이 영상에
//                                         없던 14개, 118.0·119.0·124.6·128.3초).
//     iconVariant?: SolProductIconVariant 이 행만 다른 아이콘 모양.
//     rank?: number                       순위 행 — 아이콘 칸 대신 파란 순위 숫자(이름 글꼴, #4f7bfe), 이름은 x 50
//                                         (발견 '내 또래 인기상품' 76.6초).
//     name: string                        17.25px/600 #e4e5ec, 줄 높이 25. 줄바꿈은 어절 단위(keep-all), '\n' 은 강제 줄바꿈.
//                                         글자/숫자와 '(' · ')' 사이, 글자와 한자 사이는 줄을 바꾸지 않는다 — 그 글자 묶음을
//                                         white-space: nowrap 칸(CSS __nobr)으로 감싼다(보이지 않는 글자 U+2060 을 끼우지 않음 —
//                                         복사·검색 텍스트 그대로; 129.3초 '신한카드 SOL트래블 / 체크(ISIC국제학생증)', 129.6초).
//                                         라틴·숫자는 별칭 글꼴(SolProductFont.css — 600 요청에 wght 520 ·
//                                         98%, 소문자 s 는 470 · 94%)로 앱 폭에 맞춘다.
//     nameAccent?: string                 이름 앞부분(name 의 접두어)을 파랑(#4f7bfe)으로 — 발견 '함께하면 좋은 상품'
//                                         { name: '신한카드 Air One 신한카드', nameAccent: '신한카드' } (75.5초).
//     wrap?: 'word' | 'char'              'char' 면 이름·부제를 음절 단위로 줄바꿈(75.5초 '신한EZ손해보험 신한SOL처음해외여 / 행보험').
//                                         기본 'word'.
//     subtitle?: string                   12.8px/400 #81889a, 줄 높이 20.6. '\n' 은 강제 줄바꿈 — 예) 입출금 'SOL LINK' 는
//                                         '증권 거래 수수료가 낮은\n은행·증권 통합계좌'(83.5초 2줄, JSON 은 줄바꿈 유실).
//                                         숫자 '1' 은 앱처럼 좌우 여백을 넓혀 그린다(자동 — CSS __one, 114.5초 '…적립에 10%').
//     badge?: string | SolProductBadge    이름 줄 오른쪽 알약(11.75px/600, 높이 23, 라틴은 별칭 글꼴) 하나. tone 생략 시 라벨로 추론:
//                                         추천/인기/NEW = 'red'(#51232b 바탕 #f46262 글자), 전용/한정 = 'blue'(#072253 바탕 #507af6 글자),
//                                         그 밖 red.
//     rate?: ReactNode                    파란 금리/기간 줄(15.1px/475 #4f7bfe, 줄 높이 23.8). 문자열은 **굵게**(600)와 '\n'(강제
//                                         줄바꿈) 지원하고, 숫자는 앱처럼 고정폭(8.51)·숫자 사이 소수점은 앱처럼 좁게('7.' '9.' 는 더
//                                         붙게)·'~' 는 앱 폭으로 맞춘다(문자열일 때만 — 요소를 넘기면 그대로). 굵게 구간 경계가 숫자
//                                         사이 소수점을 가르면('**7**.19') 그 소수점은 보정하지 않는다 — 금리는 덩어리째 굵게 넘길 것.
//                                         외환은 굵은 구간이 줄마다 다르다(166.9·168.0초: '가입기간 최대
//                                         **12개월** 가입금액 최소 **미화 1,000불 상당액 이상**' 인데 'USD 1' 줄은 '**최소 USD 1**').
//                                         undefined/null/false/true/''/0/NaN 은 줄 자체를 안 그린다(rate={n && '…'} 에서 n=0 이어도
//                                         '0' 줄이 생기지 않음). 예) 저축 '36개월 기준, 연 5.00% ~
//                                         **8.00%**', 대출 147.4초 '신한 My플러스 대출' = '최대 **보증보험 증권**\n**발급 금액 범위내**
//                                         연 **5.29% ~ 6.6%**'(1줄째 '증권' 뒤), 148.1초 '서울보증보험증권 담보대출' = '최대 **보증보험
//                                         증권 발급**\n**금액 범위내** 연 **4.41% ~ 6.5%**'(1줄째 '발급' 뒤).
//     links?: string[]                    rate 와 같은 모양의 파란 링크 줄들(표시용 <button type="button" aria-disabled="true">,
//                                         onClick 없음·눌러도 밝기 그대로, 숫자 처리도 rate 와 같다).
//                                         예) 대출 ['직장인, 공무원, 전문직 15개 상품', '한도조회'].
//     blankLines?: number                 행 맨 아래 빈 줄(1줄 = 20.6). 앱이 빈 줄을 하나 더 그리는 행 재현용 — 투자 '전문가 추천
//                                         이달의 펀드'(178.0초), '사이버증권거래저축예금'(90.8초), 'KRX 금'(182.8초).
//
//   ■ SolProductGroup  { label, items, variant?, iconVariant?, collapsedCount?, chevron?, rowGap? }
//     variant?: 'plain' | 'panel'         'panel' = 발견 카드의 밝은 안쪽 판(list 에선 plain 과 같게 그린다). 기본 'plain'.
//     iconVariant?: SolProductIconVariant 이 그룹 행들의 아이콘 모양(항목 iconVariant 가 우선).
//     chevron?: boolean                   이 그룹만 화살표 유무를 섹션과 다르게(179.6초 ISA: 신한은행 행 '>' 있음,
//                                         신한투자증권 행 없음 → { label: '신한투자증권', chevron: false, … }).
//     rowGap?: 'spaced' | 'tight'         list 전용. 생략 시 그룹 chevron 을 줬으면 그 기준(화살표 'tight', 아니면 'spaced'),
//                                         안 줬으면 섹션 값.
//     (펼침 상태는 '순서 + 라벨'로 기억한다 — 칩 전환 등으로 그룹이 바뀌면 새 그룹은 접힌 상태(defaultExpanded)에서 시작)
//
//   ■ SolProductCtaBlock = SolProductCtaBox | SolProductCtaBand
//     SolProductCtaBox  { variant?: 'box', rows: SolProductCtaBoxRow[] }
//     SolProductCtaBoxRow { icon?: ReactNode(44 칸 — <img {...solArtImg(key)} />, 높이 44 · 너비는 그림 비율대로), title: string(17.25px/600),
//                         subtitle?: string(12.8px #838a9e, '\n' 줄바꿈) }
//     SolProductCtaBand { variant: 'band', title: string, link?: string, linkIcon?: ReactNode, art?: ReactNode(64 칸 — 띠 그림은
//                       프로모 그림이라 탭의 중립 대체 <img {...solArtImg(key)} />, '그림 슬롯') }
//                       높이 120, 내용 세로 가운데 — 세 띠 모두 같다(카드 123.3초 120.07, 보험 196.8~197.1초 119.8~120.07,
//                       퇴직연금 189.5·190.2초 120.2~120.4; 189.8~190.0초의 122.4~122.8 은 끝 스크롤 늘어남 프레임이라 버림).
//                       title 17.3px/600, '\n' 은 강제 줄바꿈 — 퇴직연금 189.5초 'IRP · DC 계좌로\n매수 가능한 모든 상품'.
//                       link 는 파란 13px/600 + '>'(표시용 버튼, 누를 수 없음). linkIcon 은 그 '>' 자리(5x9 칸)에 기본 그림 대신
//                       넣을 그림(<img {...solArtImg(key)} />, 칸 가운데). 생략하면 공용 크롭 'product-shared.band-link-chevron'
//                       (8x12, 123.3초 — 띠 바탕 #0f1727 이 구워져 있다: 세 띠 바탕이 같다).
//
//   ■ 함께 export 하는 표시용 컴포넌트 — 전부 <button type="button" aria-disabled="true">(onClick 없음, 눌러도 밝기 그대로;
//     영상에 다음 화면이 없다)
//     <SolProductHeaderPill>텍스트</SolProductHeaderPill>   투자 헤더 테두리 알약(높이 32.2, 12.9px/600, 테두리 #363b4e).
//     <SolProductFilterIcon icon?={…}/>                    카드 헤더 슬라이더(필터)아이콘 24x24 칸 (aria-label '필터'). 기본 그림 =
//                                                          공용 크롭 'product-shared.filter'(24x24, 114.5초); icon 을 주면 그 그림(칸 가운데).
//     <SolProductSortLabel label="추천순" icon?={…}/>       저축 정렬 라벨(15px/600 #d3d5e1) + 아래 화살표 ⌄(8x4.7 칸). 기본 그림 =
//                                                          공용 크롭 'product-shared.sort-chevron'(10x7, 100.0초); icon 을 주면 그 그림.
//     타입: SolProductSectionProps(= SolProductLegacySectionProps | SolProductListSectionProps |
//           SolProductDiscoverSectionProps) · SolProductItem · SolProductBadge · SolProductBadgeTone · SolProductIconVariant ·
//           SolProductGroup · SolProductCtaBlock · SolProductCtaBox · SolProductCtaBoxRow · SolProductCtaBand ·
//           SolProductCta · SolProductCtaRow.
//
//   ■ 그림 슬롯 — 그림 규칙(spec/README.md 3절)
//     leading · items[].icon(요소) · ctas[].rows[].icon · 띠 art · plate 칸 · 화살표/필터 칸(chevronIcon · moreIcon · lessIcon · linkIcon ·
//     SortLabel/FilterIcon icon)에는 SolArt 표(src/SolArt.ts — spec/<그룹>.assets.json → node tools/gen-from-spec.cjs 로 생성,
//     손으로 고치지 않는다)의 그림을 <img {...solArtImg('<그룹>.<name>')} /> 로 넣는다(제 크기 width/height · data-sol-art 키 ·
//     neutral 칸엔 data-sol-art-mask). 무엇을 넣나:
//       - 일반 아이콘·일반 UI 그림(은행 건물·돼지저금통·우산·차트·꺾쇠·⌄ 등 개념 아이콘과 그 타일) = 영상 프레임 크롭(kind 'crop' —
//         정지 구간 중앙값 크롭 + 업스케일 hq, woori-answer-key 와 같은 방식). 비교 때 다른 칸처럼 픽셀 비교.
//       - 로고(은행·계열사·제3자 브랜드)·카드 앞면·배너/프로모 그림(띠 art 포함)·캐릭터/마스코트 = 자르지 않는다 — 탭의 중립 대체
//         그림(kind 'neutral', category logo · card · promo · character · brand-other, mask:true: 같은 자리·크기·주요 색만 맞춘 독창 그림).
//         비교 때 그 칸은 뺀다(sol_tab_shots 가 [data-sol-art-mask] 상자를 마스크).
//       - 손으로 그린 일반 아이콘은 쓰지 않는다(spec 의 kind 'svg' 항목 — 근거가 적힌 것 — 만 예외).
//     칸 크기(각 칸 CSS; crop 상자를 이 크기로 자르면 solArtImg 의 크기와 같다):
//       leading 26x26 · bare 24x24 (이름 줄 25 세로 가운데) · tile 48x48 타일 전체 (타일 바탕·모서리까지 영상 그대로 자른다: 타일 안
//       그림이 가운데 30 칸을 2.5~3.4 넘는 타일이 있다 — 79.0초 '계좌신규서비스' NEW, '주식 정기투자 자문서비스', 'Eats More 포인트
//       재테크', 74.5초 판 '여행 테마 주식'; 타일 자리 = 72.0·79.0초 x 31.8~79.8, 판 74.5초 x 47.7~95.8) · CTA 행 icon 높이 44 · 너비는
//       그림 비율대로 — 칸 44 가운데에 그리고 넓으면 좌우로 넘친다(줄이지 않음, 글 자리는 그대로; 'ISA알아보기' 돋보기도 정지 프레임
//       180.0초에선 44 안 — 44x44 크롭) · 띠 art 64x64 (중립 대체) · plate 52x82 꽉 채움 (카드 앞면 중립 대체, 모서리 r2 는 칸이 자름).
//       화살표/필터 칸(item-chev 24x24 · more-chev 10x6 · sort-chev 8x4.7 · band-link-chev 5x9 · filter 24x24)은 글 흐름 자리를 정하는
//       칸이고, 그림은 줄이지 않고 제 크기로 칸 가운데에 놓는다(크롭은 잉크 흐림까지 담아 칸보다 크다 — 12x8 · 10x7 · 8x12).
//       기본은 공용 크롭(product-shared.*, spec/product-shared.assets.json)이고 크롭마다 영상 대조 보정(--sol-art-dx/dy)이 CSS 에 있다.
//       v1 호출과 문자열 아이콘 키는 예전 CSS/SVG 그림 그대로(v1 화면 호환). 칸의 `> svg` 규칙은 그 v1 그림 · 문자열 키
//       CategoryIcon(bare/tile) · 칸에 인라인 <svg> 를 넘긴 호출용이고, 화살표/필터 칸에는 이제 `> svg` 규칙이 없다(그림은 <img>).
//     그림 칸에는 이름·계좌번호·개인 거래 금액 같은 개인정보 글자가 들어가면 안 된다 — 아이콘·그림 영역만 자른다(옆의 이름·부제·금리
//     줄은 칸 밖). 영상에 그림이 없던 plate 행은 icon 을 비워 빈 칸으로 둔다.
//
//   ■ 사용 예 — art(k) = <img {...solArtImg(k)} /> (그림 슬롯; 아래 키 이름은 예시 — 탭 이관 때 spec 에서 정한다.
//     'card.plate-*' 카드 앞면 · '*.band-*' 띠 그림 · 카드/로고/캐릭터가 든 행 그림은 중립 대체 키, 나머지는 크롭 키)
//     <SolProductSection look="list" afterBanner title="입출금" count={14} leading={art('deposit.lead')}
//       ctas={[{ rows: [{ icon: art('deposit.cta-kids'), title: '우리아이 통장 만들기', subtitle: '영업점에 가지 않고도 간편하게 만드는 우리아이 통장' }] }]}
//       items={[{ icon: art('deposit.sol-link'), name: '신한 SOL LINK', subtitle: '증권 거래 수수료가 낮은\n은행·증권 통합계좌' },
//               { icon: art('deposit.main-bank'), name: '신한 주거래 우대통장(저축예금)', subtitle: '…', badge: '추천' },
//               { icon: art('deposit.living'), name: '신한 생계비계좌', subtitle: '…', badge: '전용' }, …]}
//       collapsedCount={6} />
//     <SolProductSection look="list" title="증권계좌(신한)" count={3} leading={art('deposit.lead-sec')} separator ctas={[{ rows: [ … ] }]}
//       groups={[{ label: '신한은행', items: [ … ] }, { label: '신한투자증권', items: [ … ] }]} />
//     <SolProductSection look="list" afterBanner title="적금" count={15} leading={art('savings.lead')}
//       ctas={[{ rows: [{ icon: …, title: '적금 찾기', subtitle: '…' }, { icon: …, title: '금융사별 적금 비교', subtitle: '…' }] }]}
//       toolbar={<SolProductSortLabel label="추천순" />}
//       items={[{ icon: art('savings.youth'), name: '신한 청년미래적금', subtitle: '…', rate: '36개월 기준, 연 5.00% ~ **8.00%**' }, …]}
//       collapsedCount={6} />
//     <SolProductSection look="list" afterBanner title="신용" count={34} leading={art('card.lead-credit')} trailing={<SolProductFilterIcon/>}
//       iconVariant="plate" items={CREDIT.map((c) => ({ ...c, icon: c.plate ? art(`card.plate-${c.plate}`) : undefined }))}   // 카드 앞면 = 중립 대체
//       collapsedCount={6} ctasAfter={[{ variant: 'band', title: '내게 제일 유리한 카드는?', link: '카드사별 카드 비교', art: art('card.band-compare') }]} />
//     <SolProductSection look="list" title="특화대출" count={9} leading={art('loan.lead-special')} separator collapsedCount={6}
//       items={[ …, { icon: …, name: '신한 My플러스 대출', subtitle: '보증보험 협약회사 직원, 비대면 전용',
//                     rate: '최대 **보증보험 증권**\n**발급 금액 범위내** 연 **5.29% ~ 6.6%**' }, …]} />
//     <SolProductSection look="list" afterBanner title="펀드" count={3} leading={art('invest.lead-fund')} chevron
//       trailing={<><SolProductHeaderPill>자주하는 질문</SolProductHeaderPill><SolProductHeaderPill>시작가이드</SolProductHeaderPill></>}
//       ctas={[{ rows: [ … ] }]}
//       items={[ …, { icon: …, name: '전문가 추천 이달의 펀드', subtitle: '매월 전문가가 선정한 펀드', blankLines: 1 }]} />
//     <SolProductSection look="list" afterBanner title="개인형 IRP" count={2} leading={art('pension.lead-irp')} ctas={[{ rows: [ … ] }]}
//       groups={[{ label: '신한은행', chevron: true, items: [ … ] }, { label: '신한투자증권', items: [ … ] }]}
//       ctasAfter={[{ variant: 'band', title: 'IRP · DC 계좌로\n매수 가능한 모든 상품', link: '퇴직연금 운용상품몰', art: art('pension.band-mall') }]} />
//     <SolProductSection look="list" afterBanner title="보장" count={7} leading={art('insurance.lead-cover')} chevron ctas={[{ rows: [ … ] }]} items={COVER}
//       ctasAfter={[{ variant: 'band', title: '보험, 가입절차와 이용안내\n확인하기', link: '서비스 안내', art: art('insurance.band-guide') }]} />
//     <SolProductSection look="discover" title="특화 ZONE" items={SPECIAL_ZONE} />
//     <SolProductSection look="discover" title="요즘 내 관심사는?" chevron={false}
//       chips={<SolProductChipRow variant="wrap" chips={INTEREST} active={k} onSelect={setK} />}
//       groups={[{ label: '여행 준비 필수템 모음', variant: 'panel', items: TRAVEL_PREP },
//                { label: '함께하면 좋은 상품', iconVariant: 'bare',
//                  items: [{ icon: art('discover.air-one'), name: '신한카드 Air One 신한카드', nameAccent: '신한카드', subtitle: '…' },
//                          { icon: art('discover.ez-travel'), name: '신한EZ손해보험 신한SOL처음해외여행보험', nameAccent: '신한EZ손해보험',
//                            wrap: 'char', subtitle: '…' }] }]} />
//     <SolProductSection look="discover" title="내 또래 인기상품" chevron={false}
//       chips={<SolProductChipRow more chips={PEER} active={p} onSelect={setP} />}
//       items={PEER_DEPOSIT.map((x, i) => ({ ...x, rank: i + 1 }))} />
//
//   ■ 다른 화면과의 관례
//     - 행·CTA·링크·알약·정렬은 비내비게이션(패턴#2) — onClick 없음, 눌러도 밝기 변화 없음. 더보기/접기만 실제 동작.
//     - 그림은 SolArt 표의 <img {...solArtImg(key)} />(위 '그림 슬롯'): 일반 아이콘 = 영상 프레임 크롭, 로고·카드 앞면·배너/프로모·
//       캐릭터/마스코트 = 탭의 중립 대체(spec neutral · mask:true — 비교에서 뺀다). 손으로 그린 일반 아이콘은 넣지 않는다(spec kind
//       'svg' 근거 항목만 예외). 그림 칸에 개인정보 글자가 들어가지 않게 그림 영역만 자른다.
//     - 레거시 클래스 훅 유지: .sol-product-section / __list / __item (v2 에도 그대로 달린다). 외환 탭의
//       `.sol-product-forex__exchange-wrap .sol-product-section__list` 래퍼 덮어쓰기는 v2 로 옮길 때 지워야 한다
//       (v2 CTA 박스가 그 둥근 틀을 스스로 그린다).
//     - 글꼴 차이(앱 글꼴 vs Pretendard): v2 의 제목·이름·카운트·CTA 제목·띠 제목·순위·부제·뱃지는 var(--sol-product-font)
//       (src/SolProductFont.css — 라틴 A-Z a-z·숫자 0-9 만 굵기·크기 보정한 별칭, 한글은 그대로)로 그리고, 600 글의 괄호는
//       그 파일의 보조 클래스(sol-product-font__po / __pc)로 좁힌다. 부제(행·CTA)의 숫자 '1' 은 __one 으로 좌우 여백을 넓히고,
//       금리/링크 줄은 Pretendard 그대로에 숫자 고정폭·소수점·물결만 맞춘다. 이 파일은 v2 경로에서만 그 변수를 쓴다(v1 규칙은 안 씀).
//       600 글(제목·카운트·이름·CTA 제목·띠 제목·뱃지)의 라틴·숫자는 글자별 간격 표(TRACK_AFTER_PX / TRACK_BEFORE_PX — 별칭 글꼴과
//       앱 글꼴의 글자마다 다른 폭)로 한 번 더 맞춘다 — 줄바꿈이 프레임과 같은 것이 먼저, 그 안에서 최대 차가 가장 작은 표: 라틴·숫자
//       든 600 줄 166개 단어 잉크 끝 차이 평균 0.86, 대개 1.5 이내. 줄바꿈은 프레임과 같다(75.0~75.9초 발견 '…신한SOL처음해외여 / 행보험',
//       123.3초 'SOL LINK 신한카드 Point Plan 체크' 한 줄, 121.5초 '(서울시 다둥이 / 행복카드)', 126.1초 '(일반/ / 미니언즈)', 129.3초
//       '체크(ISIC국제학생증)' 등). 2 넘게 남는 줄은 글꼴 한계(앱 글꼴의 'J' · '/' 폭 등) — 글자 하나씩 덧대는 보정은 하지 않고 표 주석
//       끝에 줄·초·차를 적었다(4차 재측정 — 단어 잉크 끝 반값 경계, 렌더 − 프레임: 600 129.5·129.8초 'CJ ONE' 'CJ' +3.39 · 'ONE'
//       +3.15~3.31, 184.8초 'ELS/DLS' 제목 줄 +2.86 · 이름 줄 +2.66, 123.8·125.3초 'SOL트래블 J' 'J' +2.91 · 2.92, 124.1초
//       'SOL트립앤J' +2.86; 한글만인 600 줄 108.4~109.0초 '세이프지수연동예금 삼성전자 보장강화' 줄 끝 −2.01~−2.03 — 한글 글자 폭 차).
//       한자(예: '한달愛(애)저금통' 의 '愛')는 Pretendard 에 없어 기기 대체 글꼴로 그려지므로 앱 폭 0.885em 칸(CSS __han)에 가운데로
//       넣는다(86.9·87.6초 줄 끝 +2.30 · +2.31 → +0.52 · +0.53, 78.0초 발견 +2.19 → +0.19). 400 부제의 라틴은 보정 없음.
//
// ════════════════════════════════════ v1 메모(레거시 경로) ════════════════════════════════════
//   v1 은 바깥 틀을 칠하지 않고(탭마다 다르게 보여 각 화면이 입힘), CTA 는 텍스트 전용, 카운트는 강조색 텍스트,
//   행은 비내비게이션 + 장식용 화살표. 아이콘: 249개 각각 고유 비트맵 대신 ~18개 재사용 카테고리 아이콘(키 목록:
//   bank · savings · percent · card · loan · home · car · business · forex · invest · fund · pension · insurance ·
//   health · family · gift · point · security). 목록에 없는 키나 icon 누락 시 'bank' 아이콘(크래시 방지).
import { Fragment, isValidElement, useState, type ReactElement, type ReactNode } from 'react'
import { solArtImg, type SolArtKey } from './SolArt.ts'
import './SolProductFont.css'
import './SolProductSection.css'

/* ───────────────────────── 타입 ───────────────────────── */

export interface SolProductCtaRow {
  label: string
}

/** v1 제목 + 줄글 CTA. look='list' 에선 아이콘 없는 1행 CTA 박스(제목 + 줄글을 부제 줄로)로 그린다. */
export interface SolProductCta {
  title: string
  rows?: SolProductCtaRow[]
}

export type SolProductBadgeTone = 'red' | 'blue'

export interface SolProductBadge {
  label: string
  tone?: SolProductBadgeTone
}

export type SolProductIconVariant = 'bare' | 'tile' | 'plate' | 'none'

export interface SolProductItem {
  /** 문자열 = 카테고리 키(v1), 요소 = <img {...solArtImg(key)} />(v2 — 일반 아이콘 크롭 · 로고/카드 앞면/캐릭터는 중립 대체, 헤더 주석
   *  '그림 슬롯'). 'plate' 행은 요소만 그린다(없으면 빈 칸) */
  icon?: string | ReactElement
  iconVariant?: SolProductIconVariant
  /** 순위 행 — 아이콘 칸 대신 파란 순위 숫자 */
  rank?: number
  name: string
  /** name 의 접두어 — 그 부분만 파랑 */
  nameAccent?: string
  /** 'char' 면 음절 단위 줄바꿈(기본 'word' = 어절 단위) */
  wrap?: 'word' | 'char'
  subtitle?: string
  badge?: string | SolProductBadge
  /** 파란 금리/기간 줄 — 문자열이면 **굵게**·'\n' 지원. false/null/'' 은 줄 없음 */
  rate?: ReactNode
  /** 파란 인라인 링크 줄들(표시용, 누를 수 없음) */
  links?: readonly string[]
  /** 행 맨 아래 빈 줄 개수(한 줄 = 부제 줄 높이 20.6). 앱이 보이지 않는 줄을 하나 더 그리는 행 재현용 —
   *  178.0초 '전문가 추천 이달의 펀드'(화살표가 부제 줄 높이로 내려감), 90.8초 '사이버증권거래저축예금'·
   *  182.8초 'KRX 금'(다음 띠까지 +20.3~21.2) */
  blankLines?: number
}

export interface SolProductCtaBoxRow {
  /** 44x44 칸 — <img {...solArtImg(key)} /> (일반 아이콘 크롭 · 캐릭터/로고면 중립 대체) */
  icon?: ReactNode
  title: string
  subtitle?: string
}

export interface SolProductCtaBox {
  variant?: 'box'
  rows: readonly SolProductCtaBoxRow[]
}

export interface SolProductCtaBand {
  variant: 'band'
  /** '\n' 은 강제 줄바꿈 */
  title: string
  link?: string
  /** 링크 뒤 '>' 자리(5x9 칸) — 크롭 <img {...solArtImg(key)} />. 생략하면 공용 크롭 'product-shared.band-link-chevron'(8x12) */
  linkIcon?: ReactNode
  /** 64x64 칸 — 띠 그림은 프로모 그림이라 탭의 중립 대체 <img {...solArtImg(key)} /> (mask) */
  art?: ReactNode
}

export type SolProductCtaBlock = SolProductCtaBox | SolProductCtaBand

export interface SolProductGroup {
  label: string
  items: readonly SolProductItem[]
  /** 'panel' = 발견 카드의 밝은 안쪽 판 */
  variant?: 'plain' | 'panel'
  iconVariant?: SolProductIconVariant
  collapsedCount?: number
  /** 이 그룹만 화살표 유무를 섹션과 다르게(179.6초 ISA: 신한은행 행은 '>' 있음, 신한투자증권 행은 없음) */
  chevron?: boolean
  /** 이 그룹만 행 간격을 섹션과 다르게(list). 생략 시 그룹 chevron 기준(화살표 'tight', 아니면 'spaced') */
  rowGap?: 'spaced' | 'tight'
}

/** v1 레거시 호출(look 없음) — v2 전용 prop 은 never(넘기면 타입 오류) */
export interface SolProductLegacySectionProps {
  look?: undefined
  title: string
  count?: number
  cta?: SolProductCta
  items?: readonly SolProductItem[]
  leading?: never
  trailing?: never
  chips?: never
  ctas?: never
  toolbar?: never
  groups?: never
  collapsedCount?: never
  defaultExpanded?: never
  moreLabel?: never
  lessLabel?: never
  ctasAfter?: never
  iconVariant?: never
  chevron?: never
  chevronIcon?: never
  moreIcon?: never
  lessIcon?: never
  rowGap?: never
  separator?: never
  afterBanner?: never
}

/** v2 전폭 네이비 섹션 */
export interface SolProductListSectionProps {
  look: 'list'
  title: string
  count?: number
  leading?: ReactNode
  trailing?: ReactNode
  cta?: SolProductCta
  ctas?: readonly SolProductCtaBlock[]
  toolbar?: ReactNode
  items?: readonly SolProductItem[]
  groups?: readonly SolProductGroup[]
  collapsedCount?: number
  defaultExpanded?: boolean
  moreLabel?: string
  lessLabel?: string | null
  ctasAfter?: readonly SolProductCtaBlock[]
  iconVariant?: SolProductIconVariant
  chevron?: boolean
  /** 행 '>' 자리(24 상자)에 넣을 그림 — 크롭 <img {...solArtImg(key)} />. 생략하면 공용 크롭 'product-shared.row-chevron' */
  chevronIcon?: ReactNode
  /** '더보기' 뒤 '⌄' 자리(10x6 칸) — 크롭 <img>. 생략하면 공용 크롭 'product-shared.more-chevron'(12x8) */
  moreIcon?: ReactNode
  /** '접기' 뒤 '⌃' 자리(10x6 칸) — 크롭 <img>. 생략하면 공용 크롭 'product-shared.less-chevron'(12x8) */
  lessIcon?: ReactNode
  rowGap?: 'spaced' | 'tight'
  separator?: boolean
  /** 탭 맨 위 배너(캐러셀) 바로 뒤 첫 섹션 — 위 여백이 띠 뒤(37)보다 좁다 */
  afterBanner?: boolean
  chips?: never
}

/** v2 발견 카드 — 영상의 발견 카드에 없는 요소는 never */
export interface SolProductDiscoverSectionProps {
  look: 'discover'
  title?: string
  chips?: ReactNode
  items?: readonly SolProductItem[]
  groups?: readonly SolProductGroup[]
  iconVariant?: SolProductIconVariant
  chevron?: boolean
  /** 행 '>' 자리(24 상자)에 넣을 그림 — 크롭 <img {...solArtImg(key)} />. 생략하면 공용 크롭 'product-shared.row-chevron-discover' */
  chevronIcon?: ReactNode
  /** 그룹 collapsedCount 의 '더보기' 뒤 '⌄' 자리 — list 와 같다(영상의 발견 카드엔 더보기 버튼이 없다) */
  moreIcon?: ReactNode
  /** 그룹 collapsedCount 의 '접기' 뒤 '⌃' 자리 — list 와 같다 */
  lessIcon?: ReactNode
  count?: never
  leading?: never
  trailing?: never
  cta?: never
  ctas?: never
  toolbar?: never
  collapsedCount?: never
  defaultExpanded?: never
  moreLabel?: never
  lessLabel?: never
  ctasAfter?: never
  rowGap?: never
  separator?: never
  afterBanner?: never
}

export type SolProductSectionProps = SolProductLegacySectionProps | SolProductListSectionProps | SolProductDiscoverSectionProps

/* ───────────────────────── 진입점: look 으로 v1/v2 분기 ───────────────────────── */

export default function SolProductSection(props: SolProductSectionProps) {
  if (props.look === undefined) {
    return <LegacySection title={props.title} count={props.count} cta={props.cta} items={props.items ?? []} />
  }
  return <SectionV2 {...props} />
}

/* ───────────────────────── v1 레거시 경로(마크업 그대로) ───────────────────────── */

function LegacySection({
  title,
  count,
  cta,
  items,
}: {
  title: string
  count?: number
  cta?: SolProductCta
  items: readonly SolProductItem[]
}) {
  return (
    <section className="sol-product-section">
      <header className="sol-product-section__head">
        <h2 className="sol-product-section__title">
          {title}
          {typeof count === 'number' && <span className="sol-product-section__count"> {count}</span>}
        </h2>
      </header>

      {cta && (
        <div className="sol-product-section__cta">
          <p className="sol-product-section__cta-title">{cta.title}</p>
          {cta.rows?.map((row, i) => (
            <p className="sol-product-section__cta-row" key={`${i}-${row.label}`}>
              {row.label}
            </p>
          ))}
        </div>
      )}

      <div className="sol-product-section__list">
        {items.map((item, i) => (
          <div className="sol-product-section__item" key={`${i}-${item.name}`}>
            <span className="sol-product-section__icon" aria-hidden="true">
              <CategoryIcon kind={typeof item.icon === 'string' ? item.icon : undefined} />
            </span>
            <span className="sol-product-section__body">
              <span className="sol-product-section__name-row">
                <span className="sol-product-section__name">{item.name}</span>
                {typeof item.badge === 'string' && item.badge && <span className="sol-product-section__badge">{item.badge}</span>}
              </span>
              {item.subtitle && <span className="sol-product-section__subtitle">{item.subtitle}</span>}
            </span>
            <Chevron />
          </div>
        ))}
      </div>
    </section>
  )
}

/* ───────────────────────── v2 경로 ───────────────────────── */

const C = 'sol-product-section'

type Look = 'list' | 'discover'
type RowGap = 'spaced' | 'tight'
/** 리스트 끝 모양 — 꼬리 여백과 리스트 뒤 띠의 위 간격을 정한다 */
type ListEnd = 'none' | 'more' | 'tight' | 'spaced'

interface ListOptions {
  look: Look
  variant: SolProductIconVariant
  chevron: boolean
  gap: RowGap
  moreLabel: string
  lessLabel: string | null
  /** 행 '>' · 더보기 '⌄' · 접기 '⌃' 자리의 그림(undefined = 공용 크롭, ART_* 상수) */
  chevronIcon: ReactNode
  moreIcon: ReactNode
  lessIcon: ReactNode
}

function SectionV2(props: SolProductListSectionProps | SolProductDiscoverSectionProps) {
  const {
    look,
    title,
    count,
    leading,
    trailing,
    chips,
    cta,
    ctas,
    toolbar,
    items = [],
    groups = [],
    collapsedCount,
    defaultExpanded = false,
    moreLabel = '더보기',
    lessLabel = '접기',
    ctasAfter = [],
    iconVariant,
    chevron,
    chevronIcon,
    moreIcon,
    lessIcon,
    rowGap,
    separator = false,
    afterBanner = false,
  } = props
  // 펼침 상태: 키 'items' = 섹션 items, 'g:<번호>:<라벨>' = 그룹 — 섹션 끝이 '더보기 버튼'인지 알아야 꼬리 여백을 정할 수 있어 여기서 든다
  const [open, setOpen] = useState<Readonly<Record<string, boolean>>>({})
  const isOpen = (key: string) => open[key] ?? defaultExpanded
  const toggle = (key: string) => setOpen((prev) => ({ ...prev, [key]: !(prev[key] ?? defaultExpanded) }))

  const showChevron = chevron ?? look === 'discover'
  // 발견 카드 행은 화살표 유무와 상관없이 간격 없음(74.5초 판 타일 76.29, 76.6초 순위 행 76.3 = 행 높이 그대로)
  const base: ListOptions = {
    look,
    variant: iconVariant ?? (look === 'discover' ? 'tile' : 'bare'),
    chevron: showChevron,
    gap: look === 'discover' ? 'tight' : (rowGap ?? (showChevron ? 'tight' : 'spaced')),
    moreLabel,
    lessLabel,
    chevronIcon,
    moreIcon,
    lessIcon,
  }
  const groupOptions = (g: SolProductGroup): ListOptions => {
    const ch = g.chevron ?? showChevron
    const gap = look === 'discover' ? 'tight' : (g.rowGap ?? (g.chevron === undefined ? base.gap : ch ? 'tight' : 'spaced'))
    return { ...base, variant: g.iconVariant ?? base.variant, chevron: ch, gap }
  }
  const legacyCta: SolProductCtaBox | undefined = cta
    ? { rows: [{ title: cta.title, subtitle: cta.rows?.map((r) => r.label).join('\n') }] }
    : undefined
  const before = [...(legacyCta ? [legacyCta] : []), ...(ctas ?? [])]

  // 리스트(와 그룹) 끝 — 더보기 버튼은 아래 여백을 스스로 가진다(실측: 접기 잉크 밑 → 다음 띠 48.4~48.75)
  const lastGroup = groups.length > 0 ? groups[groups.length - 1] : undefined
  const listEnd: ListEnd = (() => {
    if (lastGroup) {
      const o = groupOptions(lastGroup)
      return hasMoreButton(lastGroup.items, lastGroup.collapsedCount, isOpen(groupKey(lastGroup, groups.length - 1)), lessLabel) ? 'more' : o.gap
    }
    if (items.length === 0) return 'none'
    return hasMoreButton(items, collapsedCount, isOpen('items'), lessLabel) ? 'more' : base.gap
  })()
  const lastAfter = ctasAfter.length > 0 ? ctasAfter[ctasAfter.length - 1] : undefined
  // 꼬리 여백 규칙이 있는 끝 모양만 클래스로 단다(띠·더보기 끝은 그 블록이 아래 여백을 가짐 → 0)
  const end = lastAfter
    ? lastAfter.variant === 'band' ? null : 'box'
    : listEnd === 'none' ? 'box' : listEnd === 'more' ? null : listEnd === 'tight' ? 'tight' : 'list'

  const cls = [
    C,
    `${C}--v2`,
    `${C}--${look}`,
    separator ? `${C}--sep` : '',
    afterBanner && !separator ? `${C}--after-banner` : '',
    look === 'list' && end ? `${C}--end-${end}` : '',
  ]
    .filter(Boolean)
    .join(' ')
  const titleText = title ?? ''

  return (
    <section className={cls}>
      {separator && <div className={`${C}__sep`} aria-hidden="true" />}
      {titleText !== '' && (
        <header className={`${C}__head`}>
          {leading !== undefined && (
            <span className={`${C}__lead`} aria-hidden="true">
              {leading}
            </span>
          )}
          <h2 className={`${C}__title`}>
            {fitText(titleText)}
            {typeof count === 'number' && <span className={`${C}__count`}>{fitText(` ${count}`)}</span>}
          </h2>
          {trailing !== undefined && <div className={`${C}__trail`}>{trailing}</div>}
        </header>
      )}

      {chips !== undefined && <div className={`${C}__chips`}>{chips}</div>}

      {before.map((block, i) => (
        <CtaBlock block={block} key={`b${i}`} />
      ))}

      {toolbar !== undefined && <div className={`${C}__toolbar`}>{toolbar}</div>}

      {items.length > 0 && (
        <ItemList items={items} collapsedCount={collapsedCount} expanded={isOpen('items')} onToggle={() => toggle('items')} {...base} />
      )}

      {groups.map((g, gi) => {
        const o = groupOptions(g)
        const key = groupKey(g, gi)
        const variant = g.variant ?? 'plain'
        return (
          <div className={`${C}__group ${C}__group--${o.gap} ${C}__group--${variant}`} key={key}>
            {look === 'list' && (gi > 0 || items.length > 0) && <div className={`${C}__group-divider`} aria-hidden="true" />}
            <p className={`${C}__group-label`}>{g.label}</p>
            <ItemList items={g.items} collapsedCount={g.collapsedCount} expanded={isOpen(key)} onToggle={() => toggle(key)} {...o} />
          </div>
        )
      })}

      {ctasAfter.map((block, i) => (
        <CtaBlock block={block} after={i === 0 && (listEnd === 'tight' || listEnd === 'spaced') ? listEnd : undefined} key={`a${i}`} />
      ))}
    </section>
  )
}

/** 그룹 펼침 상태 키 — 순서와 라벨을 함께 써서, 그룹 목록이 바뀌면(칩 전환) 이전 그룹의 상태를 물려받지 않는다 */
function groupKey(g: SolProductGroup, index: number) {
  return `g:${index}:${g.label}`
}

function hasMoreButton(items: readonly SolProductItem[], collapsedCount: number | undefined, expanded: boolean, lessLabel: string | null) {
  const collapsible = typeof collapsedCount === 'number' && collapsedCount < items.length
  return collapsible && (!expanded || lessLabel !== null)
}

function ItemList({
  items,
  collapsedCount,
  expanded,
  onToggle,
  moreLabel,
  lessLabel,
  look,
  variant,
  chevron,
  gap,
  chevronIcon,
  moreIcon,
  lessIcon,
}: ListOptions & {
  items: readonly SolProductItem[]
  collapsedCount?: number
  expanded: boolean
  onToggle: () => void
}) {
  const collapsible = typeof collapsedCount === 'number' && collapsedCount < items.length
  const head = collapsible ? items.slice(0, collapsedCount) : items
  const rest = collapsible ? items.slice(collapsedCount) : []
  const showButton = hasMoreButton(items, collapsedCount, expanded, lessLabel)
  // 버튼 바로 위 행이 카드 실물 자리(plate) 행이면 버튼 위 여백이 다르다(CSS __more--after-plate)
  const lastShown = expanded && rest.length > 0 ? rest[rest.length - 1] : head[head.length - 1]
  const afterPlate = lastShown !== undefined && lastShown.rank === undefined && (lastShown.iconVariant ?? variant) === 'plate'
  const row = (item: SolProductItem, i: number) => (
    <ItemRow
      item={item}
      variant={item.iconVariant ?? variant}
      chevron={chevron ? look : null}
      chevronIcon={chevronIcon}
      key={`${i}-${item.name}`}
    />
  )

  return (
    <>
      <div className={`${C}__list ${C}__list--${gap}`}>
        {head.map(row)}
        {/* 더보기로 펼쳐진 행은 리스트의 마지막 칸 하나에 몰아 넣는다 — 그 안에선 행 간격 없음
            (86.9초: 펼친 행끼리 78.7, 접힌 마지막 행 → 첫 펼친 행 86.9) */}
        {expanded && rest.length > 0 && <div className={`${C}__more-rows`}>{rest.map((it, i) => row(it, i + head.length))}</div>}
      </div>
      {showButton && (
        <button
          type="button"
          className={afterPlate ? `${C}__more ${C}__more--after-plate` : `${C}__more`}
          aria-expanded={expanded}
          onClick={onToggle}
        >
          {expanded ? lessLabel : moreLabel}
          <span className={`${C}__more-chev ${C}__more-chev--${expanded ? 'less' : 'more'}`} aria-hidden="true">
            {(expanded ? lessIcon : moreIcon) ?? <Art k={expanded ? ART_LESS : ART_MORE} />}
          </span>
        </button>
      )}
    </>
  )
}

function ItemRow({
  item,
  variant,
  chevron,
  chevronIcon,
}: {
  item: SolProductItem
  variant: SolProductIconVariant
  chevron: Look | null
  chevronIcon: ReactNode
}) {
  const badge = normalizeBadge(item.badge)
  const ranked = item.rank !== undefined
  const cls = [
    `${C}__item`,
    `${C}__item--${ranked ? 'rank' : variant}`,
    chevron ? `${C}__item--chev` : '',
    item.wrap === 'char' ? `${C}__item--wrap-char` : '',
  ]
    .filter(Boolean)
    .join(' ')
  return (
    <div className={cls}>
      {ranked ? (
        <span className={`${C}__rank`}>{item.rank}</span>
      ) : (
        variant !== 'none' && (
          <span className={`${C}__item-icon ${C}__item-icon--${variant}`} aria-hidden="true">
            {renderItemIcon(item.icon, variant)}
          </span>
        )
      )}
      <span className={`${C}__item-main`}>
        <span className={`${C}__item-name`}>
          {item.nameAccent && item.name.startsWith(item.nameAccent) ? (
            <>
              <span className={`${C}__item-accent`}>{fitText(item.nameAccent)}</span>
              {fitText(item.name.slice(item.nameAccent.length))}
            </>
          ) : (
            fitText(item.name)
          )}
        </span>
        {item.subtitle && <span className={`${C}__item-sub`}>{fitSub(item.subtitle)}</span>}
        {isShown(item.rate) && (
          <span className={`${C}__item-rate`}>{typeof item.rate === 'string' ? renderMarked(item.rate) : item.rate}</span>
        )}
        {item.links?.map((l, i) => (
          <button type="button" className={`${C}__item-link`} aria-disabled="true" key={`l${i}-${l}`}>
            {fitRate(l)}
          </button>
        ))}
        {/* 빈 줄: 부제 줄 간격 20.6 x n (72.0초 396.9 → 417.5) */}
        {item.blankLines !== undefined && item.blankLines > 0 && (
          <span className={`${C}__item-blank`} style={{ height: `${20.6 * item.blankLines}px` }} aria-hidden="true" />
        )}
      </span>
      {badge && (
        <span className={`${C}__item-tags`}>
          <span className={`${C}__tag ${C}__tag--${badge.tone}${LATIN_LABEL.test(badge.label) ? ` ${C}__tag--latin` : ''}`}>
            {fitText(badge.label)}
          </span>
        </span>
      )}
      {chevron && (
        <span className={`${C}__item-chev`} aria-hidden="true">
          {chevronIcon ?? <Art k={chevron === 'discover' ? ART_ROW_CHEV_DISCOVER : ART_ROW_CHEV} />}
        </span>
      )}
    </div>
  )
}

/** v2 행 아이콘: 요소(<img {...solArtImg(key)} />)는 그대로, 없으면 빈 칸(칸 크기 그대로 — 크롭을 빠뜨린 행이 손그림으로 가려지지 않게).
 *  문자열 카테고리 키는 v1 호환용으로만 남긴 손그림 SVG(plate 칸에선 빈 칸) */
function renderItemIcon(icon: SolProductItem['icon'], variant: SolProductIconVariant) {
  if (isValidElement(icon)) return icon
  if (typeof icon !== 'string' || variant === 'plate') return null
  return <CategoryIcon kind={icon} />
}

/** rate 줄을 그릴지 — undefined·null·false·true·''·0·NaN 은 줄 없음(빈 줄이나 '0' 한 줄이 생기지 않게:
 *  탭에서 rate={n && '…'} 처럼 써도 n=0 이면 줄이 없다) */
function isShown(node: ReactNode): boolean {
  if (node === undefined || node === null || typeof node === 'boolean' || node === '') return false
  if (typeof node === 'number') return node !== 0 && !Number.isNaN(node)
  return true
}

/** 라틴·숫자만인 뱃지 라벨(NEW) — 글자 세로 자리가 한글 라벨과 다르다(CSS __tag--latin) */
const LATIN_LABEL = /^[A-Za-z0-9 +-]+$/

/** 실측 톤(부록: CSS 주석) — 빨강: 추천·인기·NEW, 파랑: 전용·한정. 그 밖의 라벨은 빨강. */
const BADGE_TONE: Readonly<Record<string, SolProductBadgeTone>> = {
  추천: 'red',
  인기: 'red',
  NEW: 'red',
  전용: 'blue',
  한정: 'blue',
}

function normalizeBadge(badge: SolProductItem['badge']): Required<SolProductBadge> | null {
  if (badge === undefined) return null
  const b = typeof badge === 'string' ? { label: badge } : badge
  if (b.label === '') return null
  return { label: b.label, tone: b.tone ?? BADGE_TONE[b.label] ?? 'red' }
}

/** '연 2.60% ~ **4.10%**' → 굵은 구간만 <b> ('\n' 은 CSS pre-line 이 줄바꿈), 숫자·'~' 는 fitRate */
function renderMarked(text: string): ReactNode {
  const parts = text.split('**')
  if (parts.length === 1) return fitRate(text)
  return parts.map((p, i) => (i % 2 === 1 ? <b key={i}>{fitRate(p)}</b> : <Fragment key={i}>{fitRate(p)}</Fragment>))
}

/** 금리·링크 줄의 숫자 묶음 → __num(고정폭 8.51), '~' → __tilde(앱 물결 자리) — 앱은 숫자를 고정폭 글꼴로 그린다
 *  (100.0~102.7초 숫자가 다른 '12개월 기준, 연 a.bc% ~ d.ef%' 9줄이 모두 248.75 에서 끝남) */
function fitRate(text: string): ReactNode {
  if (!/[\d~]/.test(text)) return text
  const parts = text.split(/(\d+|~)/)
  return parts.map((part, i) => {
    if (part === '~') {
      return (
        <span className={`${C}__tilde`} key={i}>
          ~
        </span>
      )
    }
    if (/^\d+$/.test(part)) {
      return (
        <span className={`${C}__num`} key={i}>
          {part}
        </span>
      )
    }
    // 숫자 사이 소수점 — 앱 소수점 칸이 좁고 '7.' '9.' 는 더 붙는다(CSS __dot)
    if (part === '.' && /^\d/.test(parts[i + 1] ?? '') && /\d$/.test(parts[i - 1] ?? '')) {
      return (
        <span className={/[79]$/.test(parts[i - 1]) ? `${C}__dot ${C}__dot--after${parts[i - 1].slice(-1)}` : `${C}__dot`} key={i}>
          .
        </span>
      )
    }
    return part
  })
}

/* ───────────────────────── 글 다듬기(앱 글꼴·줄바꿈 흉내) ───────────────────────── */

/** 글자/숫자(한글·라틴·한자·숫자) */
const LETTER = /[\p{L}\p{N}]/u
/** 한자(CJK 통합 한자) — Pretendard 에 없어 기기 대체 글꼴로 그려지는 글자 */
const HAN = /\p{Script=Han}/u

/** a 와 b 사이에서 줄을 바꾸지 않는가 — 앱은 글자/숫자와 괄호 사이를 끊지 않는다: '체크(ISIC국제학생증)' 를 한 덩어리로 넘긴다
 *  (129.3·129.6초 '신한카드 SOL트래블 / 체크(ISIC국제학생증)'; Chrome keep-all 은 '체크' 와 '(' 사이를 끊는다). 한자 칸(CSS __han,
 *  인라인 블록) 앞뒤도 글자/숫자와 붙어 있으면 끊지 않는다('한달愛(애)저금통'). '/' 뒤는 둘 다 끊는다(126.1초 '(일반/ / 미니언즈)')
 *  — 건드리지 않음. 글(textContent)에는 아무것도 끼우지 않고 이음매 양쪽 글자를 white-space: nowrap 칸(CSS __nobr)으로 묶는다
 *  (검색·복사·getByText 가 원문 그대로) */
function isGlued(a: string, b: string): boolean {
  return (LETTER.test(a) && (b === '(' || HAN.test(b))) || ((a === ')' || HAN.test(a)) && LETTER.test(b))
}

/** 그릴 글자 하나 — cls: 제 칸(span)이 필요한 글자(괄호·한자·부제 '1'), ls: 이 글자 뒤 letter-spacing(TRACK_*) */
interface Glyph {
  ch: string
  cls?: string
  ls?: string
}

/** 글자들을 그린다: 보통 글자는 같은 ls 끼리 한 덩어리(ls 없으면 맨 글), cls 글자는 제 칸, 이음매(isGlued)로 이어진 글자 묶음은
 *  __nobr 칸 안에. 보정할 것이 없으면 원문 문자열 그대로 */
function renderGlyphs(text: string, glyphs: readonly Glyph[]): ReactNode {
  const glued = glyphs.map((g, i) => i + 1 < glyphs.length && isGlued(g.ch, glyphs[i + 1].ch))
  if (!glued.some(Boolean) && glyphs.every((g) => g.cls === undefined && g.ls === undefined)) return text
  let key = 0
  const runs = (part: readonly Glyph[]): ReactNode[] => {
    const nodes: ReactNode[] = []
    let run = ''
    let runLs: string | undefined
    const flush = () => {
      if (run === '') return
      nodes.push(
        runLs === undefined ? (
          run
        ) : (
          <span style={{ letterSpacing: runLs }} key={key++}>
            {run}
          </span>
        ),
      )
      run = ''
    }
    for (const g of part) {
      if (g.cls !== undefined) {
        flush()
        nodes.push(
          <span className={g.cls} style={g.ls === undefined ? undefined : { letterSpacing: g.ls }} key={key++}>
            {g.ch}
          </span>,
        )
        continue
      }
      if (g.ls !== runLs) {
        flush()
        runLs = g.ls
      }
      run += g.ch
    }
    flush()
    return nodes
  }
  const out: ReactNode[] = []
  let free: Glyph[] = []
  let i = 0
  while (i < glyphs.length) {
    if (!glued[i]) {
      free.push(glyphs[i])
      i += 1
      continue
    }
    let j = i
    while (glued[j]) j += 1
    out.push(...runs(free))
    free = []
    out.push(
      <span className={`${C}__nobr`} key={key++}>
        {runs(glyphs.slice(i, j + 1))}
      </span>,
    )
    i = j + 1
  }
  out.push(...runs(free))
  return out
}

/** 400 부제(행 부제·CTA 부제): 줄바꿈 이음매(isGlued) + 숫자 '1' 에 앱 글꼴의 넓은 좌우 여백(CSS __one) */
function fitSub(text: string): ReactNode {
  return renderGlyphs(
    text,
    [...text].map((ch) => (ch === '1' ? { ch, cls: `${C}__one` } : { ch })),
  )
}

/** 600 굵기 라틴·숫자 글자별 간격 보정(17.25px 기준 px — em 으로 바꿔 글자 크기를 따라감). 별칭 글꼴(SolProductFont.css 600:
 *  wght 520 · 98%)은 글자마다 앱 글꼴과 폭·옆 여백이 다르다(E·S·T·B 는 넓고 O·o·l·i 는 좁음 — 한 배율로는 못 맞춤).
 *  글자 c 뒤 간격 = AFTER[c] + (다음 글자 d 의) BEFORE[d] 를 c 의 letter-spacing 으로 준다(공백·한글 뒤에 라틴이 오면 그 공백·한글에).
 *  우선순위: 1) 줄바꿈이 프레임과 같을 것 2) 그 안에서 단어 잉크 끝 최대 차가 가장 작을 것. 글자 하나씩 덧대는 보정은 더 하지 않는다
 *  (남는 차는 글꼴 한계 — 아래 목록).
 *  값: 116.1~130.1·72.0~92.0·106.0~108.9·137.5~168.0·176.0~190.2초 이름·제목·카운트·뱃지 줄(360x800@2x 하네스, 반값 경계)의 단어 잉크
 *  폭 차·단어 사이 간격 차(렌더 − 프레임)를 최소제곱으로 맞춘 표에서, 줄바꿈을 깨는 글자를 뺐다: AFTER 'Z' −0.79 · BEFORE 'Z' −0.19 ·
 *  BEFORE 'O' −0.54 를 빼야 75.0~75.9초 발견 '신한EZ손해보험 신한SOL처음해외여 / 행보험'(wrap 'char')이 프레임처럼 '여' 에서 끊긴다
 *  (뺀 전에는 1줄이 1.5 좁아 '행' 까지 1줄 — '행' 끝 327.2 ≤ 칸 328.2; 뺀 뒤 328.7 > 328.2 로 '행' 이 2줄로, 여유 0.52). 다른 안
 *  (DOM 글자 자리로 예측한 최대 차): 'Z' 만 빼기는 '행' 끝 328.17 로 여전히 1줄 · 전체 배율 0.25 는 줄바꿈은 맞지만 최대 4.13 ·
 *  'S'·'a' 빼기 3.39 · 'Z' + BEFORE 'a'·'O' 빼기는 같은 3.09 인데 여유 0.33. 이 안과 모두 17장면 1266개 글 요소의 다른 줄바꿈은 그대로.
 *  뺀 전후(17장면 라틴·숫자 든 600 줄 166개, 정지 프레임 중앙값): 최대 3.15 → 3.15, 평균 0.87 → 0.86. 좋아진 줄 — 107.2~109.3초
 *  '세이프지수연동예금 KOSPI200 보장강화' 1.83 → 1.34(줄 끝 −1.83 → −1.33; 4차 재측정 107.2·108.4·109.0초 줄 끝 −1.71~−1.74 — 2 안),
 *  75.5초 '신한카드 Air One 신한카드' −1.51 → −0.85,
 *  120.0초 'Deep Oil 신용카드' −1.03 → −0.53, 120.8초 'Deep On Platinum+' −1.15 → −0.43; 나빠진 줄 — 'SOL' 뒤가 0.5 넓어져 82.9초
 *  '신한 SOL LINK' +0.80 → +1.30, 122.9초 'SOL LINK 신한카드 Point Plan 체크' 1.02 → 1.52(줄 끝 −0.02 → +0.48, 한 줄 그대로),
 *  123.8초 '신한카드 SOL트래블 J 체크' 2.18 → 2.68(4차 재측정 2.91). 표 없을 때(Pretendard 별칭만)는 최대 5.37 · >2 38줄 · 평균 1.35.
 *  카운트 '1' 뒤 숫자: BEFORE '1' 1.34 · AFTER '1' 0.5 (82.3초 '입출금 14' 줄 끝 +0.31, 100.0초 '적금 15' +0.40, 89.8초 '증권계좌(기타) 1'
 *  +1.31). 예) 124.4초 'The BEST+' −0.05, 'Marriot Bonvoy The BEST' −0.31, 178.8초 'ETF' +0.29, 107.2초 '안정형 26-24호(3개월)' −0.06,
 *  116.0초 '신한카드 Hi-Point Plan+' −0.24.
 *  ── 남은 글자 차 > 2 (글꼴 한계 — 앱 글꼴의 J·/ 폭을 별칭 글꼴이 못 냄; 4차 재측정: 단어 잉크 끝 반값 경계, 렌더 − 프레임) ──
 *    600 이름: 129.5·129.8초 'CJ ONE 신한카드 체크' 'CJ' 오른끝 +3.39(J — 움직이는 프레임), 'ONE' +3.15~3.31, 뒤 단어 +2.3~3.05 ·
 *      184.8초 'ELS/DLS' 제목 줄 +2.86 · 이름 줄 +2.66 · 123.8·125.3초 '신한카드 SOL트래블 J 체크' 'J' +2.91 · +2.92('체크' +2.55 · +2.57) ·
 *      124.1초 '신한카드 SOL트립앤J 체크카드' +2.86.
 *      (141.8·143.4초 'MY CAR 신차 대출(…)' −4.06 · 129.5초 '신한카드 SOL트래블' −2.04 는 행이 움직이는 프레임 — 정지 프레임 141.4초
 *      1.48 · 129.2초 0.46)
 *    600 한글만: 108.4·108.7·109.0초 '세이프지수연동예금 삼성전자 보장강화' 줄 끝 −2.01 · −2.02 · −2.03 (한글 글자 폭 차 — '세이프지수
 *      연동예금' −1.0, '삼성전자' −1.15~−1.69, '보장강화' −1.74~−2.02; 줄바꿈은 프레임과 같고 2줄째 ' 안정형 26-24호(1년)' ±0.3).
 *    400 부제(보정 없음, 표 바깥): 123.8·124.1초 '… 체크카드 (JCB)' 줄 끝 +3.37~3.52(반값 +3.40 · +3.46) · 165.6~166.4초 '신한
 *      Value-up 글로벌주식 외화예금' 최대 −2.42('외화예금' 왼끝) · 141.4초 '신차(카드), 최대 100만원 캐시백' +2.15 · 117.5·117.8초
 *      '실적·한도 없이 국내 1.5%, 해외 2% 할인' +2.01 · 129.8~130.4초 'CJ ONE 멤버십 …' +2.00.
 *    글꼴 한계가 아닌 것 — 데이터 차: 저축 100.0~101.2초 부제는 영상(100.6초) 글이 "20+뛰어요' 또는 '50+ 걸어요' 가입하면 우대금리"
 *      (맨 앞 작은따옴표 없음)인데 savings.json 52행은 앞에 ' 가 하나 더 있다. JSON 글로 그리면 줄 끝 +4.1~4.7 까지 커지지만 영상
 *      글로 그리면 최대 +1.76(단어별 +0.23 · +0.34 · +1.30 · +1.65 · +1.76 · +1.64) — 저축 탭은 영상 글(앞 따옴표 없음)을 넘긴다.
 *  표에 없는 글자는 그대로 */
const TRACK_AFTER_PX: Readonly<Record<string, number>> = {
  A: 0.49,
  B: -1.52,
  C: -0.31,
  D: -0.23,
  E: -0.46,
  I: -0.17,
  K: -0.49,
  M: -0.28,
  N: -0.39,
  O: 0.78,
  P: -0.53,
  R: -0.66,
  S: -1.17,
  T: -0.8,
  e: 0.33,
  g: -0.85,
  h: 0.1,
  i: 0.38,
  l: -0.28,
  m: -0.19,
  o: 0.24,
  p: 0.31,
  r: 0.33,
  s: -0.31,
  t: -0.18,
  y: 0.61,
  '0': -0.58,
  '1': 0.5,
  '2': -0.81,
  '3': -0.85,
  '4': -0.36,
  '6': -0.5,
  '+': -0.68,
  '-': 0.14,
}

const TRACK_BEFORE_PX: Readonly<Record<string, number>> = {
  A: -0.15,
  B: 0.14,
  E: 0.41,
  H: 0.39,
  I: 0.76,
  L: 0.3,
  M: 0.26,
  N: -0.39,
  P: 0.18,
  T: -0.53,
  U: 0.36,
  V: 0.31,
  a: -0.2,
  e: -0.65,
  g: -0.65,
  h: 0.1,
  l: 1.17,
  m: 0.21,
  n: 0.12,
  p: 0.13,
  r: -0.33,
  s: -0.96,
  u: -0.26,
  y: -0.88,
  '0': -0.83,
  '1': 1.34,
  '2': 0.29,
  '3': -0.3,
  '5': 0.24,
  '6': -0.5,
  '+': -0.48,
}

const BASE_PX = 17.25

/** 글자 chars[i] 뒤 letter-spacing(em) — 보정 없으면 undefined */
function trackAt(chars: readonly string[], i: number): string | undefined {
  const px = (TRACK_AFTER_PX[chars[i]] ?? 0) + (i + 1 < chars.length ? (TRACK_BEFORE_PX[chars[i + 1]] ?? 0) : 0)
  return px === 0 ? undefined : `${(px / BASE_PX).toFixed(4)}em`
}

/** 600 굵기 글(제목·카운트·이름·CTA 제목·띠 제목·뱃지): 줄바꿈 이음매(isGlued) + 괄호를 앱 폭으로 좁히는 칸(SolProductFont.css 보조
 *  클래스) + 라틴·숫자 글자별 간격(TRACK_* — 같은 값이 이어지는 글자는 한 칸으로 묶음) + 한자는 앱 폭 고정 칸(CSS __han) */
function fitText(text: string): ReactNode {
  const chars = [...text]
  return renderGlyphs(
    text,
    chars.map((ch, i) => ({
      ch,
      cls: ch === '(' ? 'sol-product-font__po' : ch === ')' ? 'sol-product-font__pc' : HAN.test(ch) ? `${C}__han` : undefined,
      ls: trackAt(chars, i),
    })),
  )
}

/* ───────────────────────── CTA 블록(박스 / 띠) ───────────────────────── */

function CtaBlock({ block, after }: { block: SolProductCtaBlock; after?: 'tight' | 'spaced' }) {
  if (block.variant === 'band') {
    return (
      <div className={after ? `${C}__band ${C}__band--after-${after}` : `${C}__band`}>
        <div className={`${C}__band-text`}>
          <p className={`${C}__band-title`}>{fitText(block.title)}</p>
          {block.link && (
            <button type="button" className={`${C}__band-link`} aria-disabled="true">
              {block.link}
              <span className={`${C}__band-link-chev`} aria-hidden="true">
                {block.linkIcon ?? <Art k={ART_BAND_LINK} />}
              </span>
            </button>
          )}
        </div>
        {block.art !== undefined && (
          <span className={`${C}__band-art`} aria-hidden="true">
            {block.art}
          </span>
        )}
      </div>
    )
  }
  return (
    <div className={`${C}__ctabox`}>
      {block.rows.map((r, i) => (
        <Fragment key={`${i}-${r.title}`}>
          {i > 0 && <span className={`${C}__ctadiv`} aria-hidden="true" />}
          <div className={`${C}__ctarow`}>
            {r.icon !== undefined && (
              <span className={`${C}__ctaicon`} aria-hidden="true">
                {r.icon}
              </span>
            )}
            <span className={`${C}__ctatext`}>
              <span className={`${C}__ctatitle`}>{fitText(r.title)}</span>
              {r.subtitle && <span className={`${C}__ctasub`}>{fitSub(r.subtitle)}</span>}
            </span>
          </div>
        </Fragment>
      ))}
    </div>
  )
}

/* ───────────────────────── 함께 쓰는 표시용 조각(전부 누를 수 없는 버튼) ───────────────────────── */

/** 투자 탭 헤더 오른쪽 테두리 알약('자주하는 질문', '시작가이드') — 표시용 버튼, 누를 수 없음 */
export function SolProductHeaderPill({ children }: { children: ReactNode }) {
  return (
    <button type="button" className={`${C}__pill`} aria-disabled="true">
      {children}
    </button>
  )
}

/** 카드 탭 헤더 오른쪽 슬라이더(필터) 아이콘 — 114.5초 실측: 가로선 2줄 + 고리 손잡이(위 왼쪽, 아래 오른쪽);
 *  제목 잉크 윗변 → 윗줄 잉크 2.5~2.6, 아랫줄 잉크 10.0~10.6 (114.5·123.3초). 표시용 버튼(필터 시트는 영상에 없음) */
export function SolProductFilterIcon({ icon }: { icon?: ReactNode } = {}) {
  return (
    <button type="button" className={`${C}__filter-btn`} aria-disabled="true" aria-label="필터">
      <span className={`${C}__filter`} aria-hidden="true">
        {icon ?? <Art k={ART_FILTER} />}
      </span>
    </button>
  )
}

/** 저축 탭 정렬 라벨('추천순 ⌄') — 툴바 줄 오른쪽. 표시용 버튼(정렬 시트는 영상에 없음) */
export function SolProductSortLabel({ label, icon }: { label: string; icon?: ReactNode }) {
  return (
    <button type="button" className={`${C}__sort`} aria-disabled="true">
      {label}
      <span className={`${C}__sort-chev`} aria-hidden="true">
        {icon ?? <Art k={ART_SORT} />}
      </span>
    </button>
  )
}

/* ───────────────────────── 화살표 ───────────────────────── */

/** v2 화살표·필터 칸의 기본 그림 — 공용 크롭(spec/product-shared.assets.json, 일반 UI 꺾쇠·슬라이더). 바탕이 구워진 불투명 PNG:
 *  행·더보기·접기·정렬·필터·발견 행 = 페이지/발견 카드 #0a0f1c, 띠 링크 = 띠 #0f1727. 크롭 상자·근거는 스펙 notes, 칸 안 자리는 CSS 주석 */
const ART_ROW_CHEV: SolArtKey = 'product-shared.row-chevron'
const ART_ROW_CHEV_DISCOVER: SolArtKey = 'product-shared.row-chevron-discover'
const ART_MORE: SolArtKey = 'product-shared.more-chevron'
const ART_LESS: SolArtKey = 'product-shared.less-chevron'
const ART_SORT: SolArtKey = 'product-shared.sort-chevron'
const ART_FILTER: SolArtKey = 'product-shared.filter'
const ART_BAND_LINK: SolArtKey = 'product-shared.band-link-chevron'

/** 크롭 <img> — 크기는 그 크롭의 css 크기(solArtImg), 자리는 칸 CSS(가운데 + 실측 보정) */
function Art({ k }: { k: SolArtKey }) {
  return <img {...solArtImg(k)} />
}

/* v1 화살표(>) — 공유 export 없이 각 파일 로컬 재정의 관례(SolHome.tsx:358, SolFinanceBank.tsx:206 과 동일한 도형) */
function Chevron() {
  return (
    <svg
      className="sol-product-section__chevron"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 5 16 12 9 19" />
    </svg>
  )
}

/* ───────────────────────── 카테고리 아이콘 (18종, 단순 플랫 SVG) ───────────────────────── */

function CategoryIcon({ kind }: { kind?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {categoryIconBody(kind)}
    </svg>
  )
}

function categoryIconBody(kind?: string) {
  switch (kind) {
    case 'savings':
      return (
        <>
          <path d="M12 7.3q-2-3-4.6-1.8q1 1.5 0.9 3" fill="#f06ea0" />
          <ellipse cx="12" cy="14" rx="9" ry="6.6" fill="#f06ea0" />
          <rect x="9.3" y="7.4" width="4.8" height="1.4" rx="0.6" fill="#c4487a" />
          <circle cx="17.3" cy="12.4" r="1" fill="#7a2e4a" />
          <rect x="5.5" y="19.2" width="2.1" height="2.6" rx="0.6" fill="#d85d93" />
          <rect x="15.4" y="19.2" width="2.1" height="2.6" rx="0.6" fill="#d85d93" />
        </>
      )
    case 'percent':
      return (
        <>
          <circle cx="12" cy="12" r="10" fill="#19a893" />
          <path d="M16 8 L8 16" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="8.8" cy="9" r="1.9" fill="#fff" />
          <circle cx="15.2" cy="15" r="1.9" fill="#fff" />
        </>
      )
    case 'card':
      return (
        <>
          <rect x="2.3" y="4.2" width="19.4" height="14" rx="2.2" fill="#6a63f0" />
          <rect x="2.3" y="8.3" width="19.4" height="3" fill="#342f99" />
          <rect x="5.3" y="13" width="5" height="2" rx="0.6" fill="#c7c3ff" />
        </>
      )
    case 'loan':
      return (
        <>
          <circle cx="9.3" cy="14.2" r="7" fill="#f5b942" />
          <text x="9.3" y="17.3" textAnchor="middle" fontSize="7.2" fontWeight="800" fill="#7a5305">
            W
          </text>
          <path d="M13.8 11 L19.6 5.2 M19.6 5.2 H15.1 M19.6 5.2 V9.7" fill="none" stroke="#4f7bfc" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )
    case 'home':
      return (
        <>
          <path d="M12 3 L22 11 L20.4 12.9 L12 6 L3.6 12.9 L2 11 Z" fill="#c96f24" />
          <path d="M4.2 11.6 L12 5.4 L19.8 11.6 V21 H4.2 Z" fill="#f3903f" />
          <rect x="9.6" y="14" width="4.8" height="7" fill="#7a4a18" />
        </>
      )
    case 'car':
      return (
        <>
          <path d="M3 15.8 L4.9 10.8 Q5.6 9.2 7.3 9.2 H16.7 Q18.4 9.2 19.1 10.8 L21 15.8 Z" fill="#e2453c" />
          <rect x="1.8" y="15.4" width="20.4" height="3.2" rx="1.4" fill="#b8352e" />
          <path d="M7 10.4 H17 L18 13.6 H6Z" fill="#f4a6a0" />
          <circle cx="6.9" cy="18.8" r="2" fill="#26262a" />
          <circle cx="17.1" cy="18.8" r="2" fill="#26262a" />
        </>
      )
    case 'business':
      return (
        <>
          <path d="M2 9 L12 3 L22 9 Z" fill="#166b61" />
          <rect x="3" y="9" width="18" height="12" fill="#1f8f82" />
          <rect x="10" y="14" width="4" height="7" fill="#0c4a43" />
          <rect x="5.4" y="11.4" width="3.4" height="3.4" fill="#bdeee8" />
          <rect x="15.2" y="11.4" width="3.4" height="3.4" fill="#bdeee8" />
        </>
      )
    case 'forex':
      return (
        <>
          <path d="M12 2.5 A9.5 9.5 0 0 0 3 15" fill="none" stroke="#4fd1c5" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M1.6 12.3 L3 15.4 L6 13.7" fill="none" stroke="#4fd1c5" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 21.5 A9.5 9.5 0 0 0 21 9" fill="none" stroke="#2f8ff0" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M22.4 11.7 L21 8.6 L18 10.3" fill="none" stroke="#2f8ff0" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="5.4" fill="#343c54" />
          <text x="12" y="15.2" textAnchor="middle" fontSize="7.2" fontWeight="700" fill="#fff">
            $
          </text>
        </>
      )
    case 'invest':
      return (
        <>
          <rect x="3" y="10" width="2.6" height="9" fill="#e2453c" />
          <path d="M4.3 6.2 V10 M4.3 19 V21" stroke="#e2453c" strokeWidth="1.3" />
          <rect x="9" y="5" width="2.6" height="13" fill="#2f6ff0" />
          <path d="M10.3 2.6 V5 M10.3 18 V21.4" stroke="#2f6ff0" strokeWidth="1.3" />
          <rect x="15" y="12" width="2.6" height="6" fill="#e2453c" />
          <path d="M16.3 9.2 V12 M16.3 18 V20.4" stroke="#e2453c" strokeWidth="1.3" />
        </>
      )
    case 'fund':
      return (
        <>
          <path d="M12 12 L12 2.5 A9.5 9.5 0 0 1 20.7 17.2 Z" fill="#f2c94c" />
          <path d="M12 12 L20.7 17.2 A9.5 9.5 0 0 1 4.3 17.2 Z" fill="#3fb4f2" />
          <path d="M12 12 L4.3 17.2 A9.5 9.5 0 0 1 12 2.5 Z" fill="#7ad36b" />
        </>
      )
    case 'pension':
      return (
        <>
          <circle cx="10.6" cy="6.6" r="3.8" fill="#f2b84c" />
          <path d="M3 21 Q3 13.2 10.6 13.2 Q18.2 13.2 18.2 21 Z" fill="#d99a2e" />
          <circle cx="18.6" cy="17.6" r="4.9" fill="#2b2f3d" stroke="#0f1727" strokeWidth="1" />
          <path d="M18.6 14.8 V17.8 L20.6 19" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </>
      )
    case 'insurance':
      return (
        <>
          <path d="M12 2.2 C6.7 2.2 2.5 6.3 2 11.3 H22 C21.5 6.3 17.3 2.2 12 2.2Z" fill="#2f8ff0" />
          <rect x="11.1" y="11" width="1.8" height="9.6" rx="0.9" fill="#1f4fa8" />
          <path d="M12.9 20.6 q0 2 -2.6 1.8" stroke="#1f4fa8" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </>
      )
    case 'health':
      return (
        <>
          <path d="M12 20 C4 15 2 10.4 2 7.4 A4.6 4.6 0 0 1 12 6 A4.6 4.6 0 0 1 22 7.4 C22 10.4 20 15 12 20Z" fill="#f0566a" />
          <rect x="10.6" y="7.6" width="2.8" height="8" fill="#fff" />
          <rect x="7.6" y="10.6" width="8.8" height="2.8" fill="#fff" />
        </>
      )
    case 'family':
      return (
        <>
          <circle cx="8.6" cy="6.3" r="3.1" fill="#f9d2c0" />
          <path d="M2 21 Q2 13.6 8.6 13.6 Q15.2 13.6 15.2 21Z" fill="#4fa6e8" />
          <circle cx="17.4" cy="10.4" r="2.2" fill="#f9d2c0" />
          <path d="M13 21 Q13 15.6 17.4 15.6 Q21.8 15.6 21.8 21Z" fill="#2f7fd6" />
        </>
      )
    case 'gift':
      return (
        <>
          <path d="M11.2 6.4c-1.3-2.9-3.4-2.9-2.9-0.2z" fill="#8d8cf0" />
          <path d="M12.8 6.4c1.3-2.9 3.4-2.9 2.9-0.2z" fill="#8d8cf0" />
          <rect x="2.4" y="6.4" width="19.2" height="4" fill="#6364ff" />
          <rect x="2.4" y="10.4" width="19.2" height="11" fill="#9f9dfd" />
          <rect x="10.6" y="6.4" width="2.8" height="15" fill="#fdfdfd" />
        </>
      )
    case 'point':
      return (
        <>
          <ellipse cx="12" cy="18.4" rx="8" ry="2.6" fill="#d9a62a" />
          <ellipse cx="12" cy="15.5" rx="8" ry="2.6" fill="#f5c94a" />
          <ellipse cx="12" cy="12.6" rx="8" ry="2.6" fill="#ffdb6b" />
          <ellipse cx="12" cy="9.4" rx="8" ry="2.9" fill="#fff0c2" />
          <text x="12" y="11.3" textAnchor="middle" fontSize="7.4" fontWeight="800" fill="#8a5a12">
            P
          </text>
        </>
      )
    case 'security':
      return (
        <>
          <path d="M12 2 L21 5.4 V11.4 C21 16.8 17.2 20.3 12 22 C6.8 20.3 3 16.8 3 11.4 V5.4 Z" fill="#3a5bd9" />
          <path d="M12 2 L21 5.4 V11.4 C21 16.8 17.2 20.3 12 22 Z" fill="#2843b0" />
          <polyline points="7.6 12 10.4 14.8 16.4 8.6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )
    case 'bank':
    default:
      return (
        <>
          <path d="M12 2 L22 8 H2 Z" fill="#4f7bfc" />
          <rect x="3" y="9" width="2.4" height="10" fill="#4f7bfc" />
          <rect x="8" y="9" width="2.4" height="10" fill="#4f7bfc" />
          <rect x="13.3" y="9" width="2.4" height="10" fill="#4f7bfc" />
          <rect x="18.6" y="9" width="2.4" height="10" fill="#4f7bfc" />
          <rect x="2" y="20" width="20" height="2" rx="0.5" fill="#2f5bd6" />
        </>
      )
  }
}
