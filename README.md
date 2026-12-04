# Hands Congo
Jogo educativo aberto de ritmo e expressão corporal. Vite, Alpine.js, Tailwind CSS, Web Audio e MediaPipe Holistic. Licença MIT do código; conteúdo cultural deve ter atribuição e curadoria próprias.

## Executar
Node 22+: `npm ci`, `npm run dev`. Abra localhost e clique em Jogar. Se o navegador pedir, permita a câmera para usar os gestos. Se a câmera estiver indisponível, a rodada começa no modo manual. HTTPS é necessário fora de localhost. `npm run build` gera dist; `npm run preview` serve o build. `npm run lint` e `npm test` verificam domínio. Modo manual: botões ou 1–4; 5 toca pandeiro. A base começa com quatro batidas de preparação, a 76 BPM. A duração acompanha os versos e o jogo pontua alvos corretos a até 320 ms do pulso. Abas ocultas encerram a rodada.

## Desenvolvimento orientado por especificações
Leia [.specify/memory/constitution.md](.specify/memory/constitution.md) e [specs/001-jogo](specs/001-jogo). Artefatos manuais organizados conforme Spec Kit; a CLI ainda não foi instalada. Para instalar oficialmente: `uvx --from git+https://github.com/github/spec-kit.git specify init --here --ai codex`; revise colisões antes. Use `/speckit.constitution`, `/speckit.specify`, `/speckit.clarify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.analyze`, `/speckit.implement` quando disponíveis. Referências: https://github.com/github/spec-kit e https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html.

## Git Flow
Configurado localmente com `main` para produção e `develop` para integração. A configuração inicial está associada à [issue #1](https://github.com/ifesguarapari/hands-congo/issues/1) no branch `issue/1`. As branches de feature usam o prefixo `issue/` seguido do número. Use `Refs #1` no rodapé dos commits da configuração inicial.

Em cada novo clone, instale Git Flow AVH e execute `npm run flow:init` para configurar branches e prefixos de forma reproduzível. A configuração `.git/config` é local e não acompanha clones.

```bash
# Nova funcionalidade (com árvore de trabalho limpa)
git switch develop
git flow feature start 1
# Após implementar, testar e fazer commits:
git flow feature finish 1

# Preparação da versão; atualizar package.json, lockfile e changelog
git flow release start 0.1.0
# Após validar e fazer commit da versão:
git flow release finish 0.1.0

# Correção urgente de produção
git flow hotfix start 0.1.1
# Após corrigir, validar e fazer commit:
git flow hotfix finish 0.1.1
```

`feature finish` integra em `develop`; `release finish` e `hotfix finish` integram em `main` e `develop` e criam tags `v<versão>`. Esses comandos integram os branches locais. O GitHub Actions publica a partir de `main` após a aprovação de lint, testes e build. O deploy usa o domínio do GitHub Pages do repositório, [handscongo.ifes.app.br](https://handscongo.ifes.app.br/).

Conventional Commits com `npm run commit` (Commitizen). SemVer: 0.1.0 inicial; patch correções, minor funcionalidades compatíveis, major quebras. Instale `pre-commit` e execute `pre-commit install` para ativar hooks locais. GitHub Actions valida pushes e PRs.

## Fontes, áudio e privacidade
As três cantigas usam letras da página 1 da Cartilha de Jongos. O acompanhamento segue referências documentais do congo capixaba e usa amostras de percussão acústica CC0. O karaokê destaca as palavras no ritmo da base instrumental. As fontes culturais, os registros de bandas e as atribuições de som e imagem ficam em [Fontes e créditos](public/creditos.html).

A [especificação do arranjo](specs/001-jogo/arranjo.md) descreve a levada, a contagem de entrada e o karaokê. As durações de cada palavra ficam em [score.json](src/score.json).

Vídeo é processado localmente, não enviado nem gravado. Modelos/WASM são baixados do jsDelivr com versão fixa. Câmera exige conexão inicial. A PWA guarda a interface, as ilustrações e o áudio local para o modo manual offline depois que o cache inicial do build estiver pronto.
