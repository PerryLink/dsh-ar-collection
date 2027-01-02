# dsh-ar-collection

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Complemento local de cobranza de cuentas por cobrar para DeepSeek Harness: convierte libros CSV de cuentas por cobrar en planes de cobro priorizados a 7/15/30 días, borradores locales de cartas de cobro en chino (`.txt`) y CSV de lista de cobro — estrictamente sin conexión y sin envío automático.**

![dsh-ar-collection tool result card in DeepSeek Harness Web UI](docs/assets/dsh-ar-collection-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **3,017** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-ar-collection); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-ar-collection` lee un libro CSV local de cuentas por cobrar (≤ 20 MB) y aplica una escalera de cobro configurable de 3 niveles (predeterminado `7 / 15 / 30` días) para calcular colas de prioridad por cliente, fechas de próxima acción, borradores locales `.txt` de cartas de cobro en chino y archivos CSV de lista de cobro verificados con SHA-256. Todo se ejecuta localmente sin acceso a red, llamadas a modelos ni envíos salientes.

> **Aviso de estado**: Actualmente en estado `alpha` y verificado solo con datos sintéticos públicos; no contiene datos de clientes ni ofrece garantías de producción, asesoramiento legal ni opinión de auditoría.

## Inicio rápido

1. Instala el complemento:

```sh
dsh plugin --profile <profile> add dsh-ar-collection
```

2. Verifica el registro y ejecuta el caso de prueba dorado de inicio rápido:

```sh
dsh --profile <profile> --dump-config | grep dsh-ar-collection
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-ar-collection
node samples/quickstart/run.mjs --check
```

3. Pide al agente que procese tu libro auxiliar:

```text
Generate a 7/15/30-day AR collection plan as of 2026-06-30, draft local Chinese collection letters, and export the collection-list CSV.
```

![dsh-ar-collection quickstart output](docs/assets/quickstart.png)

Para desinstalarlo, ejecuta `dsh plugin --profile <profile> remove dsh-ar-collection`.

## Capacidades principales

- **Escalera de cobro en tres niveles y priorización**: Clasifica las facturas vencidas abiertas en niveles de recordatorio, aviso y escalamiento, ordenando a los clientes por severidad del nivel, importe cobrable, días máximos de atraso y nombre del cliente.
- **Borradores locales de cartas en chino**: `collection_letters` escribe borradores `.txt` con encabezado, resumen de antigüedad, tabla de facturas, fecha límite de pago y marcadores de contacto en `letters/` sin enviarlos.
- **CSV estructurado de lista de cobro**: `collection_export` genera un CSV de columnas fijas (`客户,票号,到期日,金额,阶梯,动作日期`) con verificación `sha256` y filas opcionales de facturas liquidadas.
- **Filtrado por umbral de cliente y compatibilidad CSV**: Admite `min_amount_cents` por total de cliente, comillas RFC 4180 y alias de encabezados en chino.

## Cómo funciona

![dsh-ar-collection workflow diagram](docs/assets/dsh-ar-collection-flow-v5-light.svg)

`collection_plan` ingiere el CSV de solo lectura y los parámetros de política (`as_of`, `days`, `min_amount_cents`, `include_settled`) para generar resúmenes por nivel y colas priorizadas de clientes. `collection_letters` escribe los borradores `.txt` en `$DSH_HOME/dsh-ar-collection/letters/` y `collection_export` escribe la lista CSV en `$DSH_HOME/dsh-ar-collection/exports/`.

## Comandos, herramientas e interfaz

| Herramienta | Riesgo | Propósito |
|---|---|---|
| `collection_plan` | R0 solo lectura | Genera niveles de cobro por cliente, fechas de próxima acción y cola de prioridad |
| `collection_letters` | R1 escritura local | Escribe borradores locales `.txt` de cartas de cobro en chino en `letters/` (nunca envía) |
| `collection_export` | R1 escritura local | Exporta CSV de lista de cobro en `exports/` con ruta y `sha256` |

## Configuración

No se requieren claves de configuración de Cordis; todas las opciones de política se pasan mediante argumentos de herramienta. Consulta [docs/configuration.md](docs/configuration.md) para ver la tabla completa de parámetros, reglas de escalera, plazos de pago y `DSH_AR_COLLECTION_HOME`.

```yaml
- insert:
    - id: dsh-ar-collection
      name: dsh-ar-collection
```

## Límites de seguridad, permisos y limitaciones conocidas

- **Nunca envía mensajes salientes**: Sin integraciones de correo, SMS, mensajería ni HTTP; los marcadores de las cartas (nombre de contacto, teléfono, correo faltante) requieren completarse y revisarse manualmente antes del envío.
- **E/S local acotada**: Lee únicamente el CSV especificado por el usuario (≤ 20 MB) y escribe solo en `$DSH_HOME/dsh-ar-collection/letters/` y `exports/`. Los CSV de origen permanecen intactos.
- **Límites de alcance**: Sin conversión multimoneda, cálculo de intereses/penalizaciones, provisión de incobrables, asesoría legal ni análisis directo de PDF/Excel.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (cero dependencias de ejecución)
- **Peer Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/dsh-tools`

## Extensiones y uso avanzado

Pasa cualesquiera 3 enteros positivos estrictamente crecientes a `days` (por ejemplo `[3,5,10]` o `[10,20,45]`), sobrescribe el directorio de escritura en pruebas con `DSH_AR_COLLECTION_HOME` y ejecuta `pnpm run quickstart` para verificar contra el conjunto dorado de 8 filas incluido.

## Preguntas frecuentes

- **¿Las cartas de cobro se enviarán por correo automáticamente?**
  No. `collection_letters` solo escribe borradores `.txt` locales con marcadores para revisión manual; el complemento no tiene capacidades de red.
- **¿`min_amount_cents` filtra facturas individuales o totales por cliente?**
  Filtra por el importe total cobrable de cada cliente; los clientes por debajo del umbral se omiten y, si no queda ninguno, se genera `E_COLLECTION_EMPTY`.
- **¿Se incluyen las facturas liquidadas en los planes o cartas de cobro?**
  Se excluyen de forma predeterminada (`include_settled=false`). Cuando se establece en `true`, las cuentas liquidadas aparecen en el plan y en la exportación CSV bajo la etapa liquidada, mientras que las cartas siguen limitadas a cuentas cobrables.

## Ecosistema e interoperabilidad

Se integra con `dsh-ar-aging`, `dsh-ap-three-way` y `dsh-bankrec` dentro de la cadena de herramientas financieras locales de PerryLink. Consulta el catálogo completo de 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

- Verificación local: `pnpm run check` (ejecuta `lint`, `typecheck`, `test` y `gate`)
- Licencia: Apache-2.0 (consulta [LICENSE](LICENSE))

<!-- automd:footer -->
© PerryLink · Apache-2.0 · [GitHub](https://github.com/PerryLink/dsh-ar-collection)
<!-- /automd:footer -->
