# STEP 08-D1 배포 전 보안 점검

## 감사 범위와 결과

- 기준 커밋: `d282b8711c4d2f83efdfc312c2c40a67e4cdecf4`.
- `npm audit --omit=dev`: 변경 전 8개 패키지(높음 5, 보통 3), 변경 후 0개. npm 감사의 패키지 집계이며 개별 advisory 건수와 다르다.
- 전체 의존성 `npm audit`: 변경 후 0개. 감사 결과는 점검 시점의 등록된 advisory 기준이며 보안 보증은 아니다.
- 직접 의존성은 메이저 버전을 유지했고 `npm audit fix --force`를 사용하지 않았다. 개발 도구의 Windows 관련 위험도 확인되어 같은 메이저 버전 내에서 함께 수정했다. ESLint가 요구하는 일부 간접 의존성은 새 메이저로 전환되었다.

## 변경 전 운영 의존성 8건

| 패키지 | 심각도 | 원인과 현재 서비스 영향 판단 |
|---|---|---|
| `baseline-browser-mapping` | 보통 | 잘못된 입력으로 프로세스 종료 가능. Browserslist의 빌드 도구 체인에서 사용하며 방문자 입력을 직접 처리하지 않는다. [GHSA](https://github.com/advisories/GHSA-w5vr-8v7q-w6rv) |
| `browserslist` | 높음 | 다수의 쿼리 또는 신뢰할 수 없는 통계 데이터로 메모리 고갈·비정상 동작 가능. 이 프로젝트에서는 CSS 빌드 시 사용하며 사용자 통계를 입력받는 경로는 확인되지 않았다. [GHSA](https://github.com/advisories/GHSA-c83g-rgw3-j3cx), [GHSA](https://github.com/advisories/GHSA-73wf-gq98-2v4g) |
| `nanoid` | 높음 | 잘못된 크기의 비보안·사용자 지정 생성기가 무한 반복될 수 있다. PostCSS의 빌드 의존성이며 그런 사용자 입력 경로는 확인되지 않았다. [GHSA](https://github.com/advisories/GHSA-2v37-7h3g-55p8) |
| `postcss` | 높음 | 신뢰할 수 없는 CSS의 source map 처리 시 파일 노출 가능. CSS 빌드 도구이며 방문자가 CSS를 제출하는 기능은 없다. [GHSA](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp), [GHSA](https://github.com/advisories/GHSA-r28c-9q8g-f849) |
| `postcss-selector-parser` | 보통 | 악의적인 선택자에서 재귀 또는 계산량 증가로 프로세스 중단 가능. Tailwind 빌드 체인에서 사용하며 외부 선택자 입력 기능은 없다. [GHSA](https://github.com/advisories/GHSA-rj75-hqrm-r3gf) |
| `source-map-js` | 높음 | 조작된 indexed source map이 이벤트 루프를 소진할 수 있다. PostCSS 빌드 체인에서 사용하며 외부 source map 제출 기능은 없다. [GHSA](https://github.com/advisories/GHSA-68fv-2mgg-jv7q) |
| `react-router` | 높음 | 경로 매칭 서비스 거부, 리디렉션 및 SSR/RSC 관련 취약점 등 복수 advisory. 실제 앱은 브라우저 `BrowserRouter`를 사용하므로 경로 매칭은 관련성이 있으나 SSR·RSC 서버와 서버 액션은 구현하지 않았다. 입력 조건별 실제 악용 가능성을 별도 침투시험으로 확정한 것은 아니다. [매칭 GHSA](https://github.com/advisories/GHSA-x8j4-g9rr-8j87), [리디렉션 GHSA](https://github.com/advisories/GHSA-wrjc-x8rr-h8h6) |
| `react-router-dom` | 보통 | 취약한 `react-router`에 의존해 감사에 함께 표시된다. 위 브라우저 라우팅 경로에 해당한다. |

위 빌드 도구 영향 평가는 현재 소스와 시연 구성을 기준으로 하며, 향후 외부 입력을 빌드에 연결하면 재평가해야 한다.

## 변경된 주요 패키지

| 패키지 | 이전 잠금 버전 | 변경 후 잠금 버전 |
|---|---:|---:|
| `postcss` | 8.5.15 | 8.5.35 |
| `react-router-dom` / `react-router` | 7.15.1 | 7.18.7 |
| `vite` | 8.0.14 | 8.1.6 |
| `eslint` | 10.4.0 | 10.15.0 |
| `baseline-browser-mapping` | 2.10.32 | 2.11.44 |
| `browserslist` | 4.28.2 | 4.29.6 |
| `nanoid` | 3.3.12 | 3.3.20 |
| `postcss-selector-parser` | 6.1.2 | 6.1.6 |
| `source-map-js` | 1.2.1 | 1.3.0 |

개발 의존성의 `cross-spawn` 7.0.6→7.1.2, `minimatch` 10.2.5→11.0.13, `brace-expansion` 5.0.6→5.1.4 및 `zod` 4.4.3→4.6.7도 갱신됐다. `minimatch` 메이저 변경은 호환되는 ESLint 버전의 간접 의존성 변경이다. Vite의 Windows 개발 서버 관련 advisory도 8.1.6으로 조치했다.

## 회귀 검증

- Lint 및 production build 통과. `npm ls --depth=0` 의존성 해석 통과.
- 기존 스모크: 공개 35개 경로 × 6개 폭, production 관리자 12개 경로 미노출, 실제 서체 로딩 및 브라우저 예외 없음.
- 별도 기존 스모크: 공개 30개 경로 × 8개 폭, 상담 입력 및 외부 전송 없음, 로컬 관리자 12개 경로·모의 저장 통과.
- Production 산출물에서 공식 이미지 URL, 로컬 이미지 경로, 관리자 시연 경로, 테스트 표식, 기존 미확인 연락처·책임자 표기와 일반적인 비밀키 표식을 찾지 못했다. 제한 이미지 요청의 응답은 이미지가 아닌 SPA HTML이며, 이는 전체 비밀정보 감사나 서버 인증 검증은 아니다.
- 설치 중 Windows가 사용 중인 기존 Rolldown 바이너리의 임시 폴더 정리를 거부했다. 설치·Lint·Build·회귀는 통과했으며 다른 프로세스나 파일은 강제로 종료·삭제하지 않았다.

## Git 이력 및 고객 확인

- 기존 개인정보 방침과 출처 미확인 이미지의 blob은 과거 Git 커밋에 남아 있다. 로컬에 저장된 `origin/main` 추적 참조에도 해당 과거 커밋이 도달 가능하므로, 현재 파일을 제거해도 이력을 포함한 Push나 저장소 공개에서 과거 내용이 사라지지 않는다. 원격의 현재 상태는 별도로 조회하지 않았다.
- 공식 로고·전문가 사진 재사용 허가와 건축 사진의 출처·권리, 정확한 공식 주소·전화·이메일, 개인정보 보호책임자 및 처리방침 전문을 고객이 확인해야 한다.
- 외부 공개 전 과거 이력 처리와 저장소 접근 범위를 별도 승인해야 한다. 이력 변경, Push, Deploy는 수행하지 않았다. 고객 확인 전 공개 배포는 보류한다.
