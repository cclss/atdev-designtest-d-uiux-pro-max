# offboarding-tracker

퇴사자 회수·정리 항목 진행을 추적하는 사내 웹 목업 (프런트엔드 전용, 목 데이터 기반).

## 실행

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # 타입체크 + 프로덕션 빌드
npm run lint      # oxlint
npm run test      # vitest (단위/통합 테스트)
```

## 로그인 계정 (하드코딩, 목 인증)

| 아이디 | 비밀번호 | 역할 | 진입점 |
|---|---|---|---|
| admin | 1234 | 인사 담당(hr) | `/admin` |
| manager | 1234 | 부서장(manager, 개발팀) | `/admin` (자기 소속으로 필터링) |
| user | 1234 | 퇴사자(leaver) | `/leaver` |

그 외 아이디/비밀번호는 모두 로그인 실패로 처리된다.

## 구조

- `src/routes/admin/` — 관리자 쪽(hr·manager 공유) 라우트 트리·레이아웃
- `src/routes/leaver/` — 퇴사자 쪽 라우트 트리·레이아웃 (admin과 독립적인 별도 컴포넌트 트리)
- `src/auth/` — 하드코딩 계정 검증, 로그인 세션 컨텍스트
- `src/store/` — 목 데이터(퇴사자, 체크리스트, 인수인계) 공유 상태 컨텍스트
- `src/types/domain.ts` — 목 데이터 스키마 (퇴사자, 소속 매핑, 5개 체크리스트 카테고리 등)
- `src/mock/seed.ts` — 초기 시드 데이터

이번 스켈레톤 단계는 로그인/역할 분기/로그아웃-재로그인/목 스키마까지만 다룬다. 전체 대시보드,
상세/체크리스트 화면, 승인, 신규 등록/인수인계 폼은 이후 단계에서 구현한다.
