# GAMER.OS (가칭)

경쟁형 FPS 게이머(1차 타깃: 발로란트)를 위한 통합 진단·솔루션 플랫폼 MVP.
입문 세팅, PC 프레임·병목 진단과 장비 추천, 에임 약점 클리닉, 문제 해결 Q&A를 한곳에서 제공합니다.
외부 DB 없이 `src/data/`의 시드 데이터와 브라우저 LocalStorage만으로 동작합니다.

## 기능

| 경로 | 기능 |
|---|---|
| `/` | 히어로, 3대 진단 퀵 액션, 최근 진단 이력, 인기 Q&A TOP 5 |
| `/onboarding` | 주사율·DPI·경험 기반 세팅 생성기(그래픽 설정표, 추천 감도, 조준선 코드 3종), eDPI 계산기·감도 변환, 입문 체크리스트(저장됨) |
| `/pc-doctor` | 3단계 위자드 → 예상 FPS·1% Low, 병목 판정(CPU/GPU/RAM/균형), 최적화 체크리스트, 예산별 업그레이드(예상 FPS 상승률), 맞춤 기어 |
| `/aim-clinic` | 6문항 자가 진단 → 핵심 약점·교정 원리, 5/10/15분 루틴(타이머), 감도 처방(구체 수치) |
| `/community` | Q&A 17건, 카테고리 필터·실시간 검색·정렬, 질문 등록, 도움됨, 북마크 |
| `/styleguide` | 디자인 토큰·컴포넌트 미리보기(개발용) |

결과 카드는 텍스트 복사와 PNG 저장을 지원합니다.

## 기술 스택

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4 + shadcn/ui(new-york, radix) + lucide-react
- React Hook Form + Zod(`zod/mini`)
- html-to-image(PNG 저장), Vitest(테스트)

## 실행

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm test           # 엔진·스토리지·스키마 시나리오 테스트
npm run build
```

## 구조

```
src/
  app/                 페이지 (/, onboarding, pc-doctor, aim-clinic, community, styleguide)
  components/
    ui/                shadcn/ui 기본 컴포넌트
    common/            ChoiceGroup, SearchSelect, ShareActions, CopyButton 등
    layout/            Navbar, Footer, PageHeader
    home/ onboarding/ pc-doctor/ aim-clinic/ community/   페이지별 컴포넌트
  data/                hardware, gears, settingsPresets, aimRoutines, communitySeeds, optimizationTips
  lib/
    pcDiagnosticEngine.ts   FPS 추정·병목 판별·업그레이드/기어 추천
    aimDiagnosticEngine.ts  약점 처방·루틴·감도 조정
    settingsEngine.ts       입문 세팅 생성
    sensitivity.ts          eDPI·cm/360·감도 변환
    storage.ts              LocalStorage(이력·북마크·체크리스트·Q&A)
    schemas/                페이지별 Zod 스키마
  services/            UI가 호출하는 비동기 서비스 레이어
  hooks/               useStoredValue (LocalStorage 구독)
  types/               공통 도메인 타입
```

### 확장 포인트

- **Supabase 연동**: `src/services/*`의 내부 구현만 원격 호출로 바꾸면 됩니다. `src/types`의 타입이 테이블 스키마 기준입니다.
- **LLM 연동**: `pcService.run` / `aimService.run`에서 엔진 결과를 LLM 설명으로 보강하거나 대체할 수 있습니다.
- **제휴 링크**: `src/data/gears.ts`의 `affiliateUrl`을 쿠팡 파트너스 등 실제 링크로 교체하세요(현재는 검색 링크).
- **유튜브 영상**: `src/data/aimRoutines.ts`의 `videos[].youtubeId`를 채우면 자동으로 임베드됩니다.

## 배포

### GitHub Pages (설정 완료, 자동 배포)

`main` 브랜치에 push되면 `.github/workflows/deploy-pages.yml`이 정적 사이트를 빌드해 배포합니다.
처음 한 번만 저장소 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 바꾸면 됩니다.
주소: `https://<owner>.github.io/<repo>/`

### Vercel

Vercel에서 이 저장소를 Import하면 설정 없이 배포됩니다(환경 변수 불필요).

## 데이터 관련 안내

- FPS 수치와 가격은 공개 벤치마크·시세를 바탕으로 한 추정치이며 상대 비교용입니다.
- VALORANT는 Riot Games, Inc.의 상표이며, 본 프로젝트는 Riot Games와 무관합니다.
