# dsh-ar-collection

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Plugin local de cobrança de contas a receber para DeepSeek Harness: transforma planilhas CSV de recebíveis em planos de cobrança priorizados de 7/15/30 dias, rascunhos locais de cartas de cobrança em chinês (`.txt`) e CSVs de lista de cobrança — estritamente offline e sem envio automático.**

![dsh-ar-collection tool result card in DeepSeek Harness Web UI](docs/assets/dsh-ar-collection-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **3,017** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-ar-collection); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-ar-collection` lê um CSV local de contas a receber (≤ 20 MB) e aplica uma régua de cobrança configurável de 3 níveis (padrão `7 / 15 / 30` dias) para gerar filas priorizadas por cliente, datas da próxima ação, rascunhos locais `.txt` de cartas de cobrança em chinês e CSVs de lista de cobrança verificados com SHA-256. Tudo roda localmente sem acesso à rede, chamadas a modelos ou disparos externos.

> **Aviso de status**: Atualmente `alpha` e verificado apenas em conjuntos sintéticos públicos; não contém dados de clientes e não faz afirmações de produção, jurídicas ou de auditoria.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

2. Verifique o registro e execute a amostra padrão de início rápido:

```sh
dsh --profile <profile> --dump-config | grep dsh-ar-collection
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ar-collection
node samples/quickstart/run.mjs --check
```

3. Solicite ao agente com seu arquivo:

```text
Generate a 7/15/30-day AR collection plan as of 2026-06-30, draft local Chinese collection letters, and export the collection-list CSV.
```

![dsh-ar-collection quickstart output](docs/assets/quickstart.png)

Para desinstalar, execute `dsh plugin --profile <profile> remove dsh-ar-collection`.

## Recursos principais

- **Régua de cobrança em três níveis e priorização**: Classifica faturas vencidas em aberto em níveis de lembrete, aviso e escalonamento, ordenando clientes por gravidade do nível, valor cobrável, máximo de dias em atraso e nome do cliente.
- **Rascunhos locais de cartas em chinês**: `collection_letters` grava rascunhos `.txt` com cabeçalho, resumo de aging, tabela de faturas, prazo de pagamento e campos reservados de contato em `letters/` sem enviar.
- **CSV estruturado de lista de cobrança**: `collection_export` grava um CSV de colunas fixas (`客户,票号,到期日,金额,阶梯,动作日期`) com verificação `sha256` e linhas opcionais de faturas liquidadas.
- **Filtro por valor mínimo por cliente e compatibilidade CSV**: Suporta `min_amount_cents` sobre o total por cliente, aspas RFC 4180 e aliases de cabeçalhos em chinês.

## Como funciona

![dsh-ar-collection workflow diagram](docs/assets/dsh-ar-collection-flow-v5-light.svg)

`collection_plan` lê o CSV somente leitura e os parâmetros de política (`as_of`, `days`, `min_amount_cents`, `include_settled`) para produzir resumos por nível e filas priorizadas de clientes. `collection_letters` grava rascunhos `.txt` em `$DSH_HOME/dsh-ar-collection/letters/` e `collection_export` grava o CSV em `$DSH_HOME/dsh-ar-collection/exports/`.

## Comandos, ferramentas e interface

| Ferramenta | Risco | Finalidade |
|---|---|---|
| `collection_plan` | R0 somente leitura | Constrói níveis de cobrança por cliente, próximas datas de ação e fila de prioridade |
| `collection_letters` | R1 escrita local | Grava rascunhos locais `.txt` de cartas de cobrança em chinês em `letters/` (nunca envia) |
| `collection_export` | R1 escrita local | Exporta CSV de lista de cobrança em `exports/` com caminho e `sha256` |

## Configuração

Nenhuma chave de configuração do Cordis é obrigatória; todas as opções de política são passadas nos argumentos da ferramenta. Consulte [docs/configuration.md](docs/configuration.md) para a tabela completa de parâmetros, regras da régua, prazos de pagamento e `DSH_AR_COLLECTION_HOME`.

```yaml
- insert:
    - id: dsh-ar-collection
      name: dsh-ar-collection
```

## Limites de segurança, permissões e limitações conhecidas

- **Nunca envia mensagens externas**: Sem integrações de e-mail, SMS, mensageiros ou HTTP; placeholders nas cartas (nome do contato, telefone, e-mail ausente) exigem preenchimento e revisão manual antes do envio.
- **E/S local restrita**: Lê apenas o CSV informado pelo usuário (≤ 20 MB) e grava apenas em `$DSH_HOME/dsh-ar-collection/letters/` e `exports/`. Os CSVs originais permanecem intactos.
- **Limites de escopo**: Sem conversão multimoneda, cálculo de juros/multas, provisão de incobráveis, aconselhamento jurídico ou leitura direta de PDF/Excel.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (zero dependências de runtime)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## Extensões e uso avançado

Passe quaisquer 3 inteiros positivos estritamente crescentes em `days` (por exemplo `[3,5,10]` ou `[10,20,45]`), substitua o diretório de gravação em testes com `DSH_AR_COLLECTION_HOME` e execute `pnpm run quickstart` para validar contra a amostra padrão de 8 linhas incluída.

## Perguntas frequentes

- **As cartas de cobrança são enviadas por e-mail automaticamente?**
  Não. `collection_letters` apenas grava rascunhos `.txt` locais com placeholders para revisão manual; o plugin não possui recursos de rede.
- **`min_amount_cents` filtra faturas individuais ou o total por cliente?**
  Filtra pelo valor total cobrável de cada cliente; clientes abaixo do limite são ignorados e, se não restar nenhum, ocorre `E_COLLECTION_EMPTY`.
- **Faturas liquidadas entram nos planos ou cartas de cobrança?**
  São excluídas por padrão (`include_settled=false`). Com `true`, contas liquidadas aparecem no plano e no CSV na etapa liquidada, enquanto as cartas permanecem restritas a contas cobráveis.

## Ecossistema e interoperabilidade

Integra-se com `dsh-ar-aging`, `dsh-ap-three-way` e `dsh-bankrec` na cadeia local de finanças da PerryLink. Veja o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

- Verificação local: `pnpm run check` (executa `lint`, `typecheck`, `test` e `gate`)
- Licença: Apache-2.0 (veja [LICENSE](LICENSE))

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-ar-collection)
<!-- /automd:footer -->
