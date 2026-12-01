import type {
  ChecklistGroup,
  CrosshairPreset,
  GraphicsPreset,
  GraphicsSetting,
  MouseDpi,
  SensConversion,
  SensitivityGuide,
} from "@/types";

/* ------------------------------------------------------------------ */
/* Graphics presets                                                    */
/* Labels follow the Korean VALORANT client (설정 > 비디오).          */
/* ------------------------------------------------------------------ */

/** Settings that are the same no matter the monitor. */
const coreSettings: GraphicsSetting[] = [
  { label: "디스플레이 모드", value: "전체 화면", why: "창 모드보다 입력 지연이 낮고 프레임이 안정적입니다." },
  { label: "해상도", value: "모니터 기본 해상도 (예: 1920×1080)", why: "낮추면 적 실루엣이 뭉개져 오히려 불리합니다." },
  { label: "멀티스레드 렌더링", value: "켜기", why: "4코어 이상 CPU에서 프레임이 크게 오릅니다." },
  { label: "수직 동기화", value: "끄기", why: "켜면 입력 지연이 눈에 띄게 늘어납니다." },
  { label: "비네팅", value: "끄기", why: "화면 가장자리를 어둡게 만들어 시야를 방해합니다." },
  { label: "블룸", value: "끄기", why: "스킬 이펙트 번짐이 줄어 적이 잘 보입니다." },
  { label: "왜곡", value: "끄기", why: "일부 스킬의 화면 왜곡 효과를 줄입니다." },
  { label: "1인칭 그림자", value: "끄기", why: "시각적 이득 없이 프레임만 소모합니다." },
  {
    label: "NVIDIA Reflex 저지연",
    value: "켜기 + 부스트",
    why: "GPU 대기열을 줄여 입력 지연을 낮춥니다. (NVIDIA GPU 전용)",
  },
];

export const graphicsPresets: GraphicsPreset[] = [
  {
    id: "visual-60",
    name: "60~75Hz · 선명도 우선",
    minHz: 0,
    maxHz: 100,
    summary:
      "주사율이 낮아 프레임 여유가 큽니다. 적 식별에 도움이 되는 선명도 옵션은 올리고, 프레임 제한으로 끊김 없이 유지합니다.",
    settings: [
      ...coreSettings,
      { label: "프레임 제한", value: "켜기 · 144", why: "주사율의 2배 안팎으로 묶으면 입력 지연과 발열의 균형이 좋습니다." },
      { label: "재질 품질", value: "중간", why: "프레임 여유가 있어 외형이 덜 뭉개지도록 올려도 됩니다." },
      { label: "텍스처 품질", value: "중간", why: "VRAM 4GB 이상이면 프레임 영향이 거의 없습니다." },
      { label: "디테일 품질", value: "낮음", why: "배경 오브젝트가 줄어 적이 더 잘 보입니다." },
      { label: "UI 품질", value: "낮음", why: "체감 차이가 없습니다." },
      { label: "안티앨리어싱", value: "MSAA 4x", why: "계단 현상이 줄어 원거리 적 윤곽이 깔끔해집니다." },
      { label: "비등방성 필터링", value: "4x", why: "바닥 텍스처 선명도 대비 비용이 낮습니다." },
      { label: "선명도 향상", value: "켜기", why: "낮은 해상도에서 윤곽이 또렷해집니다." },
    ],
  },
  {
    id: "balanced-144",
    name: "144~165Hz · 균형",
    minHz: 101,
    maxHz: 200,
    summary:
      "프레임을 주사율보다 넉넉히 확보하면서 최소한의 선명도 옵션만 남긴 표준 구성입니다. 입문자에게 가장 무난합니다.",
    settings: [
      ...coreSettings,
      { label: "프레임 제한", value: "켜기 · 300", why: "주사율의 2배 정도면 입력 지연이 충분히 낮고 발열도 관리됩니다." },
      { label: "재질 품질", value: "낮음", why: "프레임 확보가 우선입니다." },
      { label: "텍스처 품질", value: "중간", why: "VRAM 여유가 있으면 프레임 손실 없이 선명해집니다." },
      { label: "디테일 품질", value: "낮음", why: "배경 오브젝트가 줄어 적이 더 잘 보입니다." },
      { label: "UI 품질", value: "낮음", why: "체감 차이가 없습니다." },
      { label: "안티앨리어싱", value: "MSAA 2x", why: "윤곽 깔끔함과 프레임의 절충점입니다." },
      { label: "비등방성 필터링", value: "4x", why: "비용 대비 효과가 좋습니다." },
      { label: "선명도 향상", value: "켜기", why: "적 윤곽이 또렷해집니다. 프레임이 부족하면 끕니다." },
    ],
  },
  {
    id: "competitive-240",
    name: "240Hz 이상 · 프레임 최우선",
    minHz: 201,
    maxHz: 1000,
    summary:
      "주사율 이상의 프레임을 꾸준히 유지하는 것이 목표입니다. 프로 선수 다수가 쓰는 '전부 낮음' 구성에 가깝습니다.",
    settings: [
      ...coreSettings,
      { label: "프레임 제한", value: "끄기 (또는 주사율×2)", why: "CPU 여유가 있으면 제한 없이 최대한 뽑습니다. 발열·소음이 크면 제한을 겁니다." },
      { label: "재질 품질", value: "낮음", why: "프레임이 최우선입니다." },
      { label: "텍스처 품질", value: "낮음", why: "적 식별에는 영향이 거의 없습니다." },
      { label: "디테일 품질", value: "낮음", why: "배경 오브젝트가 줄어 적이 더 잘 보입니다." },
      { label: "UI 품질", value: "낮음", why: "체감 차이가 없습니다." },
      { label: "안티앨리어싱", value: "MSAA 2x 또는 없음", why: "1% Low가 흔들리면 없음으로 둡니다." },
      { label: "비등방성 필터링", value: "1x~2x", why: "프레임을 조금이라도 더 확보합니다." },
      { label: "선명도 향상", value: "끄기", why: "고주사율에서는 프레임 안정이 더 중요합니다." },
    ],
  },
];

export const findGraphicsPreset = (hz: number) =>
  graphicsPresets.find((p) => hz >= p.minHz && hz <= p.maxHz) ?? graphicsPresets[1];

/* ------------------------------------------------------------------ */
/* Sensitivity                                                         */
/* eDPI = DPI × in-game sensitivity. Pro VALORANT average ≈ 250~300.  */
/* ------------------------------------------------------------------ */

export const sensitivityGuides: SensitivityGuide[] = [
  {
    experience: "new",
    baseEdpi: 280,
    edpiRange: [200, 400],
    advice:
      "처음엔 eDPI 280(800 DPI × 0.35) 근처에서 시작하세요. 마우스를 패드 한쪽 끝에서 반대쪽 끝까지 밀었을 때 캐릭터가 대략 180° 돌면 적당합니다. 최소 1주일은 바꾸지 말고 손에 익히는 게 핵심입니다.",
  },
  {
    experience: "fps-veteran",
    baseEdpi: 280,
    edpiRange: [180, 450],
    advice:
      "다른 FPS에서 쓰던 감도를 아래 변환식으로 옮긴 뒤, 발로란트는 초탄 정확도가 중요하므로 같은 값이거나 10% 정도 낮게 쓰는 것을 권합니다.",
  },
];

export const findSensitivityGuide = (exp: SensitivityGuide["experience"]) =>
  sensitivityGuides.find((g) => g.experience === exp) ?? sensitivityGuides[0];

/** Starting in-game sensitivity for each DPI at the base eDPI (280). */
export const dpiStartingSens: Record<MouseDpi, number> = {
  400: 0.7,
  800: 0.35,
  1600: 0.175,
};

/** VALORANT sens = other game sens ÷ divisor (same DPI). */
export const sensConversions: SensConversion[] = [
  { game: "CS2 / CS:GO", divisor: 3.18 },
  { game: "Apex Legends", divisor: 3.18 },
  { game: "Overwatch 2", divisor: 10.6 },
];

/* ------------------------------------------------------------------ */
/* Crosshairs                                                          */
/* Codes paste into 설정 > 조준선 > 프로필 가져오기.                 */
/* ------------------------------------------------------------------ */

export const crosshairPresets: CrosshairPreset[] = [
  {
    id: "classic-small-cyan",
    name: "기본 소형 십자 (시안)",
    code: "0;P;c;5;h;0;0l;4;0o;2;0a;1;0f;0;1b;0",
    description: "작은 십자에 외곽선이 없어 시야를 거의 가리지 않습니다. 프로·고티어에서 가장 흔한 형태입니다.",
    recommendedFor: "가장 무난한 첫 조준선",
    preview: {
      color: "#00FFFF",
      outline: false,
      centerDot: false,
      dotSize: 0,
      innerLines: true,
      innerLength: 4,
      innerThickness: 2,
      innerOffset: 2,
    },
  },
  {
    id: "outlined-green",
    name: "외곽선 십자 (그린)",
    code: "0;P;c;1;o;1;0t;1;0l;3;0o;2;0a;1;0f;0;1b;0",
    description: "검은 외곽선이 있어 밝은 벽이나 스킬 이펙트 위에서도 조준선을 잃지 않습니다.",
    recommendedFor: "조준선이 자주 안 보이는 입문자",
    preview: {
      color: "#00FF00",
      outline: true,
      centerDot: false,
      dotSize: 0,
      innerLines: true,
      innerLength: 3,
      innerThickness: 1,
      innerOffset: 2,
    },
  },
  {
    id: "dot-yellow",
    name: "센터 도트 (옐로)",
    code: "0;P;c;4;h;0;d;1;z;3;0b;0;1b;0",
    description: "점 하나만 남겨 머리 높이 맞추기에 집중합니다. 시야 방해가 가장 적습니다.",
    recommendedFor: "헤드 라인 연습, 미니멀 선호",
    preview: {
      color: "#FFFF00",
      outline: false,
      centerDot: true,
      dotSize: 3,
      innerLines: false,
      innerLength: 0,
      innerThickness: 0,
      innerOffset: 0,
    },
  },
];

/* ------------------------------------------------------------------ */
/* Beginner checklist (accordion; check state saved to LocalStorage)   */
/* ------------------------------------------------------------------ */

export const beginnerChecklist: ChecklistGroup[] = [
  {
    id: "windows",
    title: "윈도우 & 드라이버",
    items: [
      {
        id: "monitor-hz",
        title: "모니터 주사율을 최대로 설정",
        detail:
          "144Hz 모니터를 사고도 60Hz로 쓰는 경우가 매우 흔합니다. 바탕화면 우클릭 > 디스플레이 설정 > 고급 디스플레이에서 최대 주사율을 고르세요.",
        path: "설정 > 시스템 > 디스플레이 > 고급 디스플레이",
        important: true,
      },
      {
        id: "dp-cable",
        title: "모니터 케이블을 그래픽카드에 연결",
        detail:
          "케이블이 메인보드 단자에 꽂혀 있으면 내장 그래픽으로 실행됩니다. 본체 뒤쪽 아래(가로로 누운) 그래픽카드 단자에 DP 케이블을 연결하세요.",
        important: true,
      },
      {
        id: "gpu-driver",
        title: "그래픽 드라이버 최신 버전 설치",
        detail: "NVIDIA 앱 또는 AMD Adrenalin에서 최신 게임 드라이버를 설치합니다.",
      },
      {
        id: "power-plan",
        title: "전원 옵션을 고성능으로",
        detail: "특히 노트북은 '최고 성능'이 아니면 프레임이 크게 떨어집니다. 충전기를 꽂고 플레이하세요.",
        path: "설정 > 시스템 > 전원 및 배터리 > 전원 모드",
      },
      {
        id: "game-mode",
        title: "게임 모드 켜기 · Xbox Game Bar 녹화 끄기",
        detail: "백그라운드 녹화가 켜져 있으면 프레임이 떨어지고 끊김이 생길 수 있습니다.",
        path: "설정 > 게임",
      },
    ],
  },
  {
    id: "mouse",
    title: "마우스 기본 설정",
    items: [
      {
        id: "pointer-precision",
        title: "'포인터 정확도 향상' 끄기",
        detail:
          "윈도우 마우스 가속입니다. 켜져 있으면 같은 거리를 움직여도 속도에 따라 조준이 달라져 근육 기억이 쌓이지 않습니다. (발로란트 안에서는 '원시 입력 버퍼'를 켜면 영향이 없지만, 바탕화면 감각 통일을 위해 끄는 걸 권합니다.)",
        path: "제어판 > 마우스 > 포인터 옵션",
        important: true,
      },
      {
        id: "dpi-fixed",
        title: "마우스 DPI를 400/800/1600 중 하나로 고정",
        detail: "마우스 소프트웨어에서 DPI 단계를 하나만 남겨 실수로 바뀌지 않게 합니다.",
      },
      {
        id: "polling-rate",
        title: "폴링레이트 1000Hz 이상",
        detail: "마우스 소프트웨어에서 확인합니다. 125Hz면 조준이 뚝뚝 끊기는 느낌이 납니다.",
      },
      {
        id: "raw-input",
        title: "발로란트 '원시 입력 버퍼' 켜기",
        detail: "윈도우 설정을 거치지 않고 마우스 입력을 직접 받아 반응이 일관됩니다.",
        path: "설정 > 일반 > 마우스",
      },
    ],
  },
  {
    id: "in-game",
    title: "인게임 필수 설정",
    items: [
      {
        id: "enemy-highlight",
        title: "적 하이라이트 색상 바꾸기",
        detail: "기본 빨강보다 노랑(제2색약용) 또는 보라가 배경과 대비가 커서 적이 잘 보입니다.",
        path: "설정 > 일반 > 접근성",
        important: true,
      },
      {
        id: "minimap",
        title: "미니맵 회전 끄기 · 확대",
        detail: "회전을 끄고 '고정'으로 두면 콜 위치를 파악하기 쉽습니다. 크기는 1.1 이상을 권합니다.",
        path: "설정 > 일반 > 미니맵",
      },
      {
        id: "keybind-walk",
        title: "걷기·앉기 키 확인",
        detail: "걷기(Shift)는 발소리를 숨기고, 앉기(Ctrl)는 사격 중 정확도를 높입니다. 손에 편한 키로 바꿔 두세요.",
        path: "설정 > 조작",
      },
      {
        id: "voice",
        title: "음성 채팅 테스트",
        detail: "팀 보이스 입력 감도와 출력 볼륨을 미리 맞춰 두면 첫 경쟁전에서 당황하지 않습니다.",
        path: "설정 > 오디오 > 음성 채팅",
      },
    ],
  },
  {
    id: "practice",
    title: "첫 게임 전 준비",
    items: [
      {
        id: "range-basics",
        title: "사격장에서 '사격 연습' 1회",
        detail: "봇 30마리를 쓰러뜨리며 감도와 조준선이 손에 맞는지 확인합니다.",
      },
      {
        id: "unrated-first",
        title: "일반전부터 시작",
        detail: "경쟁전은 계정 레벨 20부터 열립니다. 일반전으로 맵 구조와 요원 스킬을 익히세요.",
      },
      {
        id: "agent-pick",
        title: "입문 요원 2명 정해두기",
        detail: "세이지·브림스톤·킬조이처럼 에임 부담이 덜하고 역할이 분명한 요원이 적응에 좋습니다.",
      },
    ],
  },
];
