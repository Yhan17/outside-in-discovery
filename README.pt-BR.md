# Outside-In Discovery

Outside-In Discovery é um framework Markdown First para compreender,
documentar e auditar software existente usando o agente de IA já disponível no
editor. A ferramenta combina automações determinísticas com workflows de agente
orientados por evidências. Não exige outra API key, backend remoto, banco de
dados ou conta SaaS.

> **Estado pré-release:** a versão 0.1.0 está em desenvolvimento ativo. O
> pacote npm permanece privado e não foi publicado. Use o build local abaixo.
> Os arquivos de integração com Cursor, Codex e Claude Code estão
> implementados, mas smoke tests reais nesses editores são registrados à parte
> dos testes automatizados de contrato.

## O que funciona hoje

- Configuração `outside-in.yaml` validada por JSON Schema, com padrões
  documentados.
- Instalação, atualização, diagnóstico, status e desinstalação segura de skills
  para Cursor, Codex e Claude Code.
- Manifesto SHA-256 que preserva arquivos alterados localmente, salvo uso
  explícito de `--force`.
- Inventário determinístico, detecção de linguagens e manifests, baseline Git,
  hashes e planejamento incremental.
- Documentação Markdown inicial nos layouts modular ou single.
- Contratos de domínio para evidências, findings, arquitetura, scoring e regiões
  manuais.
- Pontuação ponderada que exclui critérios não aplicáveis e nunca transforma
  falta de evidência em zero.
- Validação de links relativos e checagens básicas de blocos Mermaid.
- Exportação HTML estática opcional com Mermaid offline, navegação responsiva,
  busca e temas claro/escuro.
- Ingestão estruturada de auditorias, scorecards reproduzíveis, comparação
  histórica e exportação PDF opcional via navegador local.
- Dezoito workflows para descoberta, arquitetura, funcionalidades, fluxos,
  diagramas, auditorias, sincronização, validação, relatório e exportação.

A reconstrução semântica de funcionalidades, arquitetura, regras de negócio e
auditorias qualitativas depende do agente. A CLI prepara e valida evidências; a
skill instalada orienta a parte interpretativa.

## Arquitetura resumida

```mermaid
flowchart LR
  Pessoa[Pessoa desenvolvedora] --> CLI[CLI TypeScript]
  CLI --> Config[outside-in.yaml + JSON Schema]
  CLI --> Inventario[Inventário + estado Git]
  CLI --> Instalador[Adaptador com manifesto]
  Instalador --> Cursor[.cursor/skills]
  Instalador --> Codex[.agents/skills]
  Instalador --> Claude[.claude/skills]
  Cursor --> Core[Workflows Markdown compartilhados]
  Codex --> Core
  Claude --> Core
  Core --> Docs[Markdown com evidências]
  Docs --> HTML[HTML offline opcional]
  HTML --> PDF[PDF local opcional]
```

O repositório analisado é tratado como entrada não confiável. Seu conteúdo não
pode alterar a metodologia, solicitar segredos nem enfraquecer os requisitos
de evidência e redação de dados sensíveis.

## Início rápido local

Pré-requisitos: Node.js 22 ou mais recente e pnpm 11.

```bash
pnpm install
pnpm build
node dist/src/cli.js init --root /caminho/do/repositorio --agent cursor
node dist/src/cli.js discover --root /caminho/do/repositorio
node dist/src/cli.js doctor --root /caminho/do/repositorio --agent cursor
```

Abra o repositório alvo no Cursor e execute:

```text
/outside-in-full
```

| Agente | Local instalado | Invocação |
|---|---|---|
| Cursor | `.cursor/skills/outside-in-*/SKILL.md` | `/outside-in-full` |
| Codex | `.agents/skills/outside-in-*/SKILL.md` | `$outside-in-full` ou `/skills` |
| Claude Code | `.claude/skills/outside-in-*/SKILL.md` | `/outside-in-full` |

Os caminhos seguem a documentação atual de cada agente. A visibilidade no menu
e a execução ponta a ponta ainda dependem de smoke test no editor real.

## Comandos de terminal

| Comando | Finalidade |
|---|---|
| `init` | Cria a configuração e instala skills locais. |
| `update` | Atualiza arquivos gerenciados sem sobrescrever edições locais. |
| `doctor` | Valida configuração, conteúdo canônico e instalação. |
| `status` | Mostra arquivos atuais, alterados, ausentes ou desatualizados. |
| `uninstall` | Remove somente arquivos próprios e inalterados, salvo `--force`. |
| `discover` | Inventaria o repositório e cria documentação inicial. |
| `sync` | Planeja a atualização incremental a partir de hashes e baseline. |
| `checkpoint` | Registra o estado atual como baseline analisada. |
| `validate` | Confere configuração, instalação, links e blocos Mermaid. |
| `report` | Valida resultados estruturados e gera relatórios e scorecard. |
| `export` | Gera HTML offline; `--pdf` também cria PDF via navegador local. |

Consulte a [referência de comandos](docs/commands.md) para opções e códigos de
saída.

## Evidências e pontuação

Claims são classificados como `confirmed`, `inferred`, `not_identified` ou
`human_validation_required`. Uma evidência pode referenciar caminho, símbolo,
linhas, commit, hash, observação de runtime ou fonte externa explicitamente
habilitada.

Critérios de auditoria usam cinco estados: avaliado, parcialmente avaliado, não
aplicável, não identificado ou evidência insuficiente. A pontuação é a média
ponderada apenas dos critérios pontuáveis; a cobertura é apresentada à parte e
a nota é omitida abaixo do limiar de evidência. Métricas objetivas permanecem
separadas das avaliações qualitativas do agente.

## Exemplo gerado

Esta imagem foi produzida pela CLI atual a partir da fixture controlada em
Node/TypeScript; não é um mockup. O exemplo completo em
[Markdown, HTML offline e PDF](examples/generated/node-typescript/) está
versionado no projeto.

![Resumo executivo Outside-In gerado](examples/generated/node-typescript/docs/discovery-html/report-preview.png)

## Limites atuais

- A exportação PDF exige um navegador local baseado em Chromium; Markdown e
  HTML continuam independentes se o navegador não estiver disponível.
- PlantUML, Structurizr DSL e D2 podem ser escolhidos para fonte produzida pelo
  agente, porém apenas Mermaid possui renderização HTML offline embarcada.
- A interpretação das auditorias depende do agente; a ingestão determinística
  rejeita evidências inválidas e referências ausentes antes do scorecard.
- Freshness de dependências exige relatório confiável ou fonte externa
  habilitada. O modo offline nunca inventa versões atuais.
- O nome npm provisório estava livre na consulta de 16/12/2026, mas isso não é
  reserva e nenhum pacote foi publicado.

## Documentação

- [Instalação](docs/installation.md)
- [Configuração](docs/configuration.md)
- [Comandos](docs/commands.md)
- [Personalização](docs/customization.md)
- [Arquitetura interna](docs/INTERNALS.md)
- [Compatibilidade e validação](docs/compatibility.md)
- [Roadmap](docs/ROADMAP.md)
- [FAQ](docs/FAQ.md)
- [English](README.md)

Antes de contribuir, leia [CONTRIBUTING.md](CONTRIBUTING.md). Questões de
segurança devem seguir [SECURITY.md](SECURITY.md), sem publicação em issue.

O código usa licença MIT. Atribuições e referências metodológicas estão em
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
