import type { Drill, PracticeMinutes, Rank, WeaknessProfile, WeaponId } from "@/types";

/* ------------------------------------------------------------------ */
/* Survey options                                                      */
/* ------------------------------------------------------------------ */

export const ranks: { id: Rank; label: string }[] = [
  { id: "iron", label: "아이언" },
  { id: "bronze", label: "브론즈" },
  { id: "silver", label: "실버" },
  { id: "gold", label: "골드" },
  { id: "platinum", label: "플래티넘" },
  { id: "diamond", label: "다이아몬드" },
  { id: "ascendant", label: "초월자" },
  { id: "immortal", label: "불멸" },
  { id: "radiant", label: "레디언트" },
];

export const weapons: { id: WeaponId; label: string; note: string }[] = [
  { id: "vandal", label: "밴달", note: "원탭 헤드 한 방. 초탄·탭 사격이 핵심" },
  { id: "phantom", label: "팬텀", note: "연사 안정적. 스프레이·소음기 활용" },
  { id: "sheriff", label: "셰리프", note: "권총 라운드·에코 핵심. 정지 사격 필수" },
  { id: "spectre", label: "스펙터", note: "근거리 이동 사격 허용 범위가 넓음" },
  { id: "guardian", label: "가디언", note: "반자동 원거리. 리듬 사격" },
  { id: "operator", label: "오퍼레이터", note: "저격. 크로스헤어 배치와 반응 속도" },
];

export const practiceMinuteOptions: PracticeMinutes[] = [5, 10, 15];

/* ------------------------------------------------------------------ */
/* Shared drills                                                       */
/* ------------------------------------------------------------------ */

const rangeWarmup: Drill = {
  id: "range-warmup",
  name: "사격장 봇 사격 (중간 난이도)",
  venue: "사격장",
  durationSec: 120,
  instructions:
    "사격장 > 사격 연습 > 봇 30마리 · 중간 난이도. 밴달 또는 셰리프로 머리만 노리고 한 발씩 쏩니다. 연사하지 않습니다.",
  successCriteria: "30마리 중 20마리 이상 처치, 헤드샷 비율 50% 이상",
};

const deathmatchFocus: Drill = {
  id: "dm-focus",
  name: "데스매치 1판 (과제 하나만)",
  venue: "데스매치",
  durationSec: 540,
  instructions:
    "킬 수는 신경 쓰지 말고 아래 과제 하나만 지킵니다. 점수보다 과제를 지킨 교전 비율을 셉니다.",
  successCriteria: "교전 10번 중 7번 이상 과제를 지킴",
};

/* ------------------------------------------------------------------ */
/* Weakness profiles                                                   */
/* ------------------------------------------------------------------ */

export const weaknessProfiles: WeaknessProfile[] = [
  {
    id: "first-shot-miss",
    name: "초탄 빗나감",
    symptom: "첫 발이 머리 옆으로 빗나가거나, 먼저 봤는데 진다",
    summary:
      "발로란트는 첫 발 정확도가 교전의 70% 이상을 결정합니다. 움직이면서 쏘거나 조준이 끝나기 전에 클릭하는 습관이 원인인 경우가 많습니다.",
    principle: [
      "발로란트는 이동 중 사격 시 탄 퍼짐이 매우 큽니다. 쏘는 순간 반드시 멈춰 있어야 합니다(카운터 스트레이핑).",
      "이동 키를 반대로 짧게 눌러 정지한 직후 클릭하는 리듬을 몸에 새기는 것이 핵심입니다.",
      "조준이 머리에 '닿은 다음' 클릭하세요. 닿기 전에 누르는 습관은 감도가 높을수록 심해집니다.",
    ],
    sensitivity: {
      direction: "down",
      changePercent: -10,
      guide:
        "현재 eDPI에서 10% 낮춰 보세요(예: 320 → 288). 미세 조준이 쉬워집니다. 1주일 써 보고 근거리 대응이 너무 느리면 5%만 되돌립니다.",
    },
    routines: {
      5: [
        rangeWarmup,
        {
          id: "counter-strafe-range",
          name: "카운터 스트레이핑 정지 사격",
          venue: "사격장",
          durationSec: 180,
          instructions:
            "근거리 봇 앞에서 A로 이동 → D를 짧게 눌러 정지 → 한 발. 반대 방향도 반복합니다. 탄흔이 머리 위에 모이는지 벽에 쏘며 확인해도 좋습니다.",
          successCriteria: "20회 중 15회 이상 정지 후 헤드 명중",
        },
      ],
      10: [
        rangeWarmup,
        {
          id: "counter-strafe-range",
          name: "카운터 스트레이핑 정지 사격",
          venue: "사격장",
          durationSec: 180,
          instructions:
            "근거리 봇 앞에서 A로 이동 → D를 짧게 눌러 정지 → 한 발. 반대 방향도 반복합니다.",
          successCriteria: "20회 중 15회 이상 정지 후 헤드 명중",
        },
        {
          id: "aimlab-microshot",
          name: "Aim Lab 미세 플릭",
          venue: "Aim Lab",
          durationSec: 300,
          instructions:
            "Aim Lab의 'Microshot' 또는 'Gridshot Precision' 계열 과제를 발로란트 감도로 맞춰 진행합니다. 속도보다 명중률을 우선합니다.",
          successCriteria: "명중률 85% 이상 유지",
        },
      ],
      15: [
        rangeWarmup,
        {
          id: "counter-strafe-range",
          name: "카운터 스트레이핑 정지 사격",
          venue: "사격장",
          durationSec: 180,
          instructions:
            "근거리 봇 앞에서 A로 이동 → D를 짧게 눌러 정지 → 한 발. 반대 방향도 반복합니다.",
          successCriteria: "20회 중 15회 이상 정지 후 헤드 명중",
        },
        {
          ...deathmatchFocus,
          name: "데스매치: 밴달·셰리프 원탭만",
          durationSec: 600,
          instructions:
            "데스매치에서 밴달 또는 셰리프만 쓰고, 한 번 클릭에 한 발만 쏩니다. 연사 금지. 쏘기 전에 반드시 멈춥니다.",
        },
      ],
    },
    learningPoints: [
      "카운터 스트레이핑: 이동 반대 키를 짧게 눌러 즉시 정지",
      "탄 퍼짐은 정지 직후 약 0.1초 안에 회복됩니다",
      "'봤다 → 맞췄다 → 쐈다' 순서 지키기",
    ],
    videos: [
      { title: "카운터 스트레이핑 원리", youtubeId: "", note: "정지 사격 타이밍 시각화 영상" },
      { title: "원탭 헤드샷 루틴", youtubeId: "", note: "사격장 워밍업 예시" },
    ],
  },
  {
    id: "spray-control",
    name: "스프레이 제어 실패",
    symptom: "연사하면 총알이 위로 튀어 3~4발째부터 안 맞는다",
    summary:
      "밴달·팬텀은 처음 몇 발 이후 반동이 위로 크게 올라갑니다. 끌어내리는 방향과 언제 끊어야 하는지 모르는 것이 원인입니다.",
    principle: [
      "처음 3~4발은 거의 수직으로 올라가므로 마우스를 아래로 천천히 당겨 상쇄합니다.",
      "그 이후는 좌우로 흔들리므로 완벽히 제어하기보다 '버스트(3~5발) 후 리셋'이 현실적입니다.",
      "중거리 이상에서는 풀스프레이 대신 2~3발 버스트, 원거리는 탭이 정답입니다.",
    ],
    sensitivity: {
      direction: "keep",
      changePercent: 0,
      guide:
        "감도보다 반동 패턴 숙지가 우선입니다. 다만 끌어내릴 때 마우스가 패드 끝에 닿을 만큼 감도가 낮다면 5~10% 올려도 좋습니다.",
    },
    routines: {
      5: [
        {
          id: "wall-spray",
          name: "벽 스프레이 패턴 확인",
          venue: "사격장",
          durationSec: 150,
          instructions:
            "벽 한 지점을 보고 밴달/팬텀으로 10발 연사 → 탄흔 모양을 확인 → 다시 쏘며 아래로 당겨 탄흔을 한 점에 모읍니다.",
          successCriteria: "처음 5발이 머리 크기 원 안에 모임",
        },
        {
          id: "burst-bots",
          name: "봇 상대 3발 버스트",
          venue: "사격장",
          durationSec: 150,
          instructions: "중거리 봇에게 3발씩 끊어 쏩니다. 쏘고 나서 조준이 원래 높이로 돌아온 뒤 다시 쏩니다.",
          successCriteria: "버스트 10회 중 7회 이상 처치",
        },
      ],
      10: [
        {
          id: "wall-spray",
          name: "벽 스프레이 패턴 확인",
          venue: "사격장",
          durationSec: 180,
          instructions:
            "벽 한 지점을 보고 10발 연사 → 탄흔 모양을 확인 → 다시 쏘며 아래로 당겨 탄흔을 한 점에 모읍니다.",
          successCriteria: "처음 5발이 머리 크기 원 안에 모임",
        },
        {
          id: "burst-bots",
          name: "봇 상대 3발 버스트",
          venue: "사격장",
          durationSec: 180,
          instructions: "중거리 봇에게 3발씩 끊어 쏩니다. 조준이 원래 높이로 돌아온 뒤 다시 쏩니다.",
          successCriteria: "버스트 10회 중 7회 이상 처치",
        },
        {
          id: "spray-transfer",
          name: "스프레이 전환",
          venue: "사격장",
          durationSec: 240,
          instructions: "나란히 선 봇 2마리를 연사 한 번으로 연속 처치합니다. 두 번째 대상에게 옮길 때도 아래로 당기기를 유지합니다.",
          successCriteria: "10회 중 5회 이상 연사 1회로 2킬",
        },
      ],
      15: [
        {
          id: "wall-spray",
          name: "벽 스프레이 패턴 확인",
          venue: "사격장",
          durationSec: 180,
          instructions: "벽 한 지점을 보고 10발 연사하며 아래로 당겨 탄흔을 한 점에 모읍니다.",
          successCriteria: "처음 5발이 머리 크기 원 안에 모임",
        },
        {
          id: "burst-bots",
          name: "봇 상대 3발 버스트",
          venue: "사격장",
          durationSec: 180,
          instructions: "중거리 봇에게 3발씩 끊어 쏩니다.",
          successCriteria: "버스트 10회 중 7회 이상 처치",
        },
        {
          ...deathmatchFocus,
          name: "데스매치: 거리별 사격법 지키기",
          instructions: "근거리 = 연사, 중거리 = 3발 버스트, 원거리 = 탭. 거리에 맞는 사격법만 사용합니다.",
        },
      ],
    },
    learningPoints: [
      "밴달·팬텀 처음 4발은 수직 상승",
      "풀스프레이보다 버스트 후 리셋",
      "거리별 사격법: 근거리 연사 / 중거리 버스트 / 원거리 탭",
    ],
    videos: [
      { title: "밴달 vs 팬텀 반동 패턴", youtubeId: "", note: "탄흔 오버레이 비교" },
      { title: "버스트 리셋 타이밍", youtubeId: "", note: "중거리 교전 예시" },
    ],
  },
  {
    id: "tracking-shake",
    name: "트래킹 흔들림",
    symptom: "움직이는 적을 따라가면 조준이 앞서거나 뒤처지며 덜덜 떨린다",
    summary:
      "팔과 손목 중 어느 쪽으로 움직일지 정해지지 않았거나, 마우스를 너무 세게 쥐어 미세 조정이 안 되는 경우가 많습니다.",
    principle: [
      "그립을 70% 힘으로 가볍게 쥐세요. 꽉 쥘수록 손가락 미세 조정이 막혀 떨림이 커집니다.",
      "큰 움직임은 팔, 작은 보정은 손목·손가락으로 역할을 나눕니다.",
      "적의 이동 속도에 맞춰 '같이 걷는' 느낌으로 조준을 유지하는 연습이 효과적입니다.",
    ],
    sensitivity: {
      direction: "down",
      changePercent: -5,
      guide:
        "감도가 높으면 작은 손떨림도 크게 반영됩니다. 5% 낮춰 보세요. 이미 eDPI 200 미만이라면 감도보다 그립 힘을 먼저 점검합니다.",
    },
    routines: {
      5: [
        {
          id: "strafe-bot-track",
          name: "좌우 이동 봇 트래킹",
          venue: "사격장",
          durationSec: 180,
          instructions:
            "사격장 봇 설정에서 '이동(스트레이프)'을 켜고, 쏘지 않은 채 조준선을 봇 머리에 붙여 따라갑니다.",
          successCriteria: "10초 동안 조준선이 머리에서 벗어나지 않음 ×5회",
        },
        {
          id: "grip-check",
          name: "그립 힘 체크",
          venue: "사격장",
          durationSec: 120,
          instructions: "트래킹하며 마우스를 쥔 손의 힘을 의식적으로 빼 봅니다. 손등이 긴장하면 힘이 들어간 것입니다.",
          successCriteria: "힘을 뺀 상태에서도 트래킹이 유지됨",
        },
      ],
      10: [
        {
          id: "strafe-bot-track",
          name: "좌우 이동 봇 트래킹",
          venue: "사격장",
          durationSec: 240,
          instructions: "이동 봇을 켜고, 쏘지 않은 채 조준선을 머리에 붙여 따라갑니다.",
          successCriteria: "10초 동안 조준선 유지 ×5회",
        },
        {
          id: "aimlab-smoothbot",
          name: "Aim Lab 스무스 트래킹",
          venue: "Aim Lab",
          durationSec: 360,
          instructions: "Aim Lab의 'Smoothbot' 또는 'Strafetrack' 계열 과제를 발로란트 감도로 진행합니다.",
          successCriteria: "직전 기록 대비 정확도 유지 또는 상승",
        },
      ],
      15: [
        {
          id: "strafe-bot-track",
          name: "좌우 이동 봇 트래킹",
          venue: "사격장",
          durationSec: 240,
          instructions: "이동 봇을 켜고, 쏘지 않은 채 조준선을 머리에 붙여 따라갑니다.",
          successCriteria: "10초 동안 조준선 유지 ×5회",
        },
        {
          id: "aimlab-smoothbot",
          name: "Aim Lab 스무스 트래킹",
          venue: "Aim Lab",
          durationSec: 300,
          instructions: "'Smoothbot' 또는 'Strafetrack' 계열 과제를 진행합니다.",
          successCriteria: "직전 기록 대비 정확도 유지 또는 상승",
        },
        {
          ...deathmatchFocus,
          name: "데스매치: 스펙터·팬텀 근거리 트래킹",
          durationSec: 360,
          instructions: "근거리에서 움직이는 적을 끝까지 따라가며 쏩니다. 조준이 앞서 나가면 멈춰서 다시 맞춥니다.",
        },
      ],
    },
    learningPoints: [
      "그립은 가볍게(70% 힘)",
      "큰 이동은 팔, 미세 보정은 손목·손가락",
      "트래킹은 적의 속도에 맞춰 '같이 걷기'",
    ],
    videos: [{ title: "그립 힘과 트래킹 안정성", youtubeId: "", note: "그립 비교 영상" }],
  },
  {
    id: "low-crosshair",
    name: "크로스헤어 배치 낮음",
    symptom: "적이 나타나면 조준선을 위로 올려야 하고, 몸통에 맞는 경우가 많다",
    summary:
      "조준선이 평소 바닥이나 몸통 높이에 있으면 매 교전마다 올리는 동작이 추가돼 반응이 늦어집니다. 에임 실력보다 습관의 문제입니다.",
    principle: [
      "이동할 때 조준선을 항상 '적 머리가 나올 높이'에 둡니다. 계단·상자 위 등 높이가 바뀌는 곳에서 특히 신경 씁니다.",
      "조준선을 벽 모서리에 바짝 붙이지 말고 약간 띄워 두면 적이 나올 때 반응 시간이 생깁니다.",
      "좋은 배치는 플릭 거리를 0에 가깝게 만들어, 반응 속도가 느려도 이길 수 있게 해 줍니다.",
    ],
    sensitivity: {
      direction: "keep",
      changePercent: 0,
      guide: "감도 문제가 아닙니다. 현재 감도를 유지하고 배치 습관 교정에 집중하세요.",
    },
    routines: {
      5: [
        {
          id: "custom-walk-headline",
          name: "커스텀 맵 걷기 · 헤드라인 유지",
          venue: "커스텀 게임",
          durationSec: 300,
          instructions:
            "커스텀 게임으로 경쟁전 맵 하나를 켜고 공격 진입로를 걷습니다. 모서리를 지날 때마다 조준선이 머리 높이에 있는지 확인합니다.",
          successCriteria: "모서리 10곳 중 8곳 이상에서 헤드 높이 유지",
        },
      ],
      10: [
        rangeWarmup,
        {
          id: "custom-walk-headline",
          name: "커스텀 맵 걷기 · 헤드라인 유지",
          venue: "커스텀 게임",
          durationSec: 480,
          instructions: "경쟁전 맵 공격·수비 동선을 각각 한 번씩 걸으며 모서리마다 머리 높이 배치를 확인합니다.",
          successCriteria: "모서리 10곳 중 8곳 이상에서 헤드 높이 유지",
        },
      ],
      15: [
        rangeWarmup,
        {
          id: "custom-walk-headline",
          name: "커스텀 맵 걷기 · 헤드라인 유지",
          venue: "커스텀 게임",
          durationSec: 300,
          instructions: "경쟁전 맵 동선을 걸으며 모서리마다 머리 높이 배치를 확인합니다.",
          successCriteria: "모서리 10곳 중 8곳 이상에서 헤드 높이 유지",
        },
        {
          ...deathmatchFocus,
          name: "데스매치: 조준선 안 내리기",
          durationSec: 480,
          instructions: "이동 중 조준선을 절대 바닥으로 내리지 않습니다. 킬을 내도 몸통 샷이었다면 실패로 셉니다.",
        },
      ],
    },
    learningPoints: [
      "조준선은 항상 머리 높이",
      "모서리에서 약간 떨어져 각 보기",
      "좋은 배치 = 플릭 거리 최소화",
    ],
    videos: [{ title: "맵별 헤드라인 가이드", youtubeId: "", note: "어센트·바인드 주요 각" }],
  },
  {
    id: "panic-overaim",
    name: "긴장 · 과조준",
    symptom: "적을 보면 손이 급해져 조준이 지나가 버리거나 연사를 난사한다",
    summary:
      "급하게 움직이면서 목표를 지나친 뒤 되돌아오는 패턴입니다. 감도가 높거나, 교전 상황에서 긴장해 손에 힘이 들어가는 것이 주원인입니다.",
    principle: [
      "속도보다 '정확한 첫 움직임'이 결과적으로 더 빠릅니다. 천천히 정확하게 → 점점 빠르게 순서로 훈련합니다.",
      "교전 직전에 숨을 내쉬고 그립 힘을 빼는 루틴을 만듭니다.",
      "과조준이 반복되면 감도가 손에 비해 높다는 신호입니다.",
    ],
    sensitivity: {
      direction: "down",
      changePercent: -15,
      guide:
        "조준이 목표를 자주 지나친다면 eDPI를 15% 낮춰 보세요(예: 400 → 340). 반대로 목표에 못 미치고 한 번 더 움직여야 한다면(미조준) 10% 올립니다.",
    },
    routines: {
      5: [
        {
          id: "slow-flick",
          name: "느린 플릭 → 정확도 고정",
          venue: "사격장",
          durationSec: 300,
          instructions:
            "봇 30마리 · 쉬움 난이도. 의도적으로 평소의 70% 속도로 조준하고, 조준선이 머리에 '멈춘 뒤' 쏩니다.",
          successCriteria: "명중률 70% 이상, 지나쳤다 돌아오는 동작 없이 처치",
        },
      ],
      10: [
        {
          id: "slow-flick",
          name: "느린 플릭 → 정확도 고정",
          venue: "사격장",
          durationSec: 240,
          instructions: "평소의 70% 속도로 조준하고, 조준선이 머리에 멈춘 뒤 쏩니다.",
          successCriteria: "명중률 70% 이상",
        },
        {
          id: "speed-ramp",
          name: "속도 단계적으로 올리기",
          venue: "사격장",
          durationSec: 360,
          instructions: "같은 과제를 쉬움 → 중간 → 어려움 순으로 진행합니다. 명중률이 60% 아래로 떨어지면 한 단계 내립니다.",
          successCriteria: "중간 난이도에서 명중률 60% 이상",
        },
      ],
      15: [
        {
          id: "slow-flick",
          name: "느린 플릭 → 정확도 고정",
          venue: "사격장",
          durationSec: 240,
          instructions: "평소의 70% 속도로 조준하고, 조준선이 머리에 멈춘 뒤 쏩니다.",
          successCriteria: "명중률 70% 이상",
        },
        {
          id: "speed-ramp",
          name: "속도 단계적으로 올리기",
          venue: "사격장",
          durationSec: 240,
          instructions: "쉬움 → 중간 → 어려움 순으로 진행하고, 명중률이 60% 아래면 한 단계 내립니다.",
          successCriteria: "중간 난이도에서 명중률 60% 이상",
        },
        {
          ...deathmatchFocus,
          name: "팀 데스매치: 호흡 루틴",
          durationSec: 420,
          venue: "팀 데스매치",
          instructions: "부활 후 교전에 들어가기 전 숨을 한 번 내쉬고 그립 힘을 뺍니다. 교전 중 난사하지 않고 버스트로 끊습니다.",
        },
      ],
    },
    learningPoints: [
      "천천히 정확하게 → 빠르게",
      "교전 직전 호흡 · 그립 힘 빼기",
      "과조준이면 감도 하향, 미조준이면 감도 상향",
    ],
    videos: [{ title: "긴장 줄이는 교전 루틴", youtubeId: "", note: "호흡·그립 루틴" }],
  },
];

export const findWeakness = (id: string) => weaknessProfiles.find((w) => w.id === id);
