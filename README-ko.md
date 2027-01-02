# dsh-ar-collection

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 완전 로컬 매출채권 추심 플러그인: AR CSV 원장을 우선순위가 지정된 7/15/30일 독촉 계획, 로컬 중국어 독촉장 `.txt` 초안, 추심 목록 CSV로 변환합니다(완전 오프라인·자동 발송 없음).**

![DeepSeek Harness Web UI의 dsh-ar-collection 도구 결과 카드](docs/assets/dsh-ar-collection-tool-card-2026-12-13.png)

DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 런타임 의존성 없음

## 개요

`dsh-ar-collection`은 로컬 매출채권 CSV 원장(≤ 20 MB)을 읽고 설정 가능한 3단계 독촉 래더(기본 `7 / 15 / 30`일)를 적용해 고객별 우선순위 대기열, 다음 조치일, 로컬 중국어 독촉장 `.txt` 초안, SHA-256 검증 추심 목록 CSV를 생성합니다. 모든 작업은 로컬에서 실행되며 네트워크 접근, 모델 호출, 외부 발송이 전혀 없습니다.

> **상태 안내**: 현재 `alpha` 단계이며 공개 합성 픽스처로만 검증되었습니다. 실제 고객 데이터를 포함하지 않으며 운영, 법률 또는 감사 의견에 대한 보증을 제공하지 않습니다.

## 빠른 시작

1. 플러그인을 설치합니다:

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

2. 등록 여부를 확인하고 골든 퀵스타트 픽스처를 실행합니다:

```sh
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-ar-collection
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ar-collection
node samples/quickstart/run.mjs --check
```

3. 원장 파일과 함께 에이전트에 프롬프트를 입력합니다:

```text
2026-06-30 기준으로 7/15/30일 독촉 계획과 로컬 중국어 독촉장 초안을 만들고 추심 목록 CSV를 내보내 주세요.
```

![dsh-ar-collection 퀵스타트 출력](docs/assets/quickstart.png)

제거하려면 `dsh plugin --profile <profile> remove dsh-ar-collection`을 실행하세요.

## 핵심 기능

- **3단계 독촉 래더 및 우선순위 지정**: 미결 연체 송장을 알림·독촉·에스컬레이션 단계로 분류하고 단계 심각도, 추심 가능 금액, 최대 연체 일수, 고객명 순으로 정렬합니다.
- **로컬 중국어 독촉장 초안**: `collection_letters`가 머리말, 연령 요약, 송장 표, 납부 기한 및 연락처 자리표시자가 포함된 `.txt` 초안을 `letters/`에 저장하며 발송하지 않습니다.
- **구조화된 추심 목록 CSV**: `collection_export`가 고정 열 CSV(`客户,票号,到期日,金额,阶梯,动作日期`)를 `sha256` 검증과 함께 저장하며 정산 완료 행 포함 여부를 선택할 수 있습니다.
- **고객 기준액 필터링 및 CSV 호환성**: 고객 합계 기준 `min_amount_cents`, RFC 4180 따옴표, 중국어 헤더 별칭을 지원합니다.

## 동작 방식

![dsh-ar-collection 워크플로 다이어그램](docs/assets/dsh-ar-collection-flow-v5-light.svg)

`collection_plan`이 읽기 전용 CSV와 정책 매개변수(`as_of`, `days`, `min_amount_cents`, `include_settled`)를 입력받아 단계별 요약과 우선 고객 대기열을 생성합니다. `collection_letters`는 `.txt` 초안을 `$DSH_HOME/dsh-ar-collection/letters/`에, `collection_export`는 CSV를 `$DSH_HOME/dsh-ar-collection/exports/`에 저장합니다.

## 명령, 도구 및 UI

| 도구 | 위험 등급 | 용도 |
|---|---|---|
| `collection_plan` | R0 읽기 전용 | 고객별 독촉 단계, 다음 조치일, 우선순위 대기열 생성 |
| `collection_letters` | R1 로컬 쓰기 | `letters/` 아래에 로컬 중국어 독촉장 `.txt` 초안 작성(발송 안 함) |
| `collection_export` | R1 로컬 쓰기 | `exports/` 아래에 추심 목록 CSV 내보내기 및 경로·`sha256` 반환 |

## 설정

별도의 Cordis 설정 키가 필요 없으며 모든 정책 옵션은 도구 인자로 전달합니다. 전체 매개변수 표, 래더 규칙, 납부 기한 및 `DSH_AR_COLLECTION_HOME`은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

```yaml
- insert:
    - id: dsh-ar-collection
      name: dsh-ar-collection
```

## 보안 경계, 권한 및 알려진 제한 사항

- **외부 메시지 발송 금지**: 이메일, SMS, IM 또는 HTTP 연동이 없으며 초안의 연락처 자리표시자는 발송 전 사람이 직접 보완하고 검토해야 합니다.
- **제한된 로컬 I/O**: 사용자가 지정한 CSV(≤ 20 MB)만 읽고 `$DSH_HOME/dsh-ar-collection/letters/`와 `exports/`에만 씁니다. 원본 CSV는 수정하지 않습니다.
- **범위 제한**: 다중 통화 환산, 지연이자/연체료 계산, 대손충당금, 법률 자문, PDF/Excel 직접 파싱은 지원하지 않습니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1` (런타임 의존성 없음)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## 확장 및 고급 사용법

`days`에 엄격히 증가하는 양의 정수 3개(예: `[3,5,10]` 또는 `[10,20,45]`)를 전달할 수 있으며, 테스트 시 `DSH_AR_COLLECTION_HOME`으로 출력 디렉터리를 재정의하고 `pnpm run quickstart`로 내장된 8행 골든 픽스처를 검증할 수 있습니다.

## FAQ

- **독촉장이 자동으로 이메일 발송되나요?**
  아니요. `collection_letters`는 수동 검토용 자리표시자가 포함된 로컬 `.txt` 초안만 작성하며 플러그인에는 네트워크 기능이 전혀 없습니다.
- **`min_amount_cents`는 개별 송장 기준인가요, 고객 합계 기준인가요?**
  각 고객의 추심 가능 총액 기준으로 필터링합니다. 기준 미만 고객은 건너뛰며 남은 고객이 없으면 `E_COLLECTION_EMPTY` 오류가 발생합니다.
- **정산 완료된 송장도 추심 계획이나 독촉장에 포함되나요?**
  기본적으로 제외됩니다(`include_settled=false`). `true`로 설정하면 정산 완료 계정이 계획과 CSV 내보내기에 표시되지만 독촉장은 계속 추심 대상 계정에만 생성됩니다.

## 생태계 및 상호운용성

PerryLink 로컬 재무 도구 체인의 `dsh-ar-aging`, `dsh-ap-three-way`, `dsh-bankrec`과 함께 사용할 수 있습니다. 전체 카탈로그는 [docs/family.md](docs/family.md)에서 확인하세요.

## 개발 및 라이선스

- 로컬 검증: `pnpm run check` (`lint`, `typecheck`, `test`, `check:readmes`, `gate` 실행)
- 라이선스: Apache-2.0 ([LICENSE](LICENSE) 참조)

© PerryLink · Apache-2.0
