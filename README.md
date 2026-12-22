# Prontim v2

Aplicação web estática para plantão médico, reunindo **Atendimento Clínico**, **Montagem de Prescrição**, **Receituários Padrões**, **Biblioteca de Medicações** e **Doenças & Protocolos** em uma única interface pronta para GitHub Pages.

## Estrutura do Repositório

```text
.
├── index.html
├── README.md
└── dados/
    ├── remedios.json
    ├── receitas.json
    └── pathos.json
```

## Funcionalidades

- **Atendimento & Prescrição (tela unificada):**
  - Identificação do paciente, sinais vitais (`PA`, `FC`, `FR`, `Tax`, `SpO₂`, `HGT`), `HDA`, `Exame Físico` (com botão **Exame Físico Normal**) e `Conduta`.
  - Cópia rápida da evolução e impressão da folha de atendimento.
  - Prescrição com suporte a **Receituário Comum**, **Controle Especial (2 vias)** e **Prescrição de Internamento**, reordenação por **arrastar e soltar (drag & drop)**, pré-visualização e impressão.
  - Botão **Salvar protocolo** para salvar HDA, exame físico, conduta e itens prescritos (sem identificação ou sinais vitais).
- **Receituários Padrões:** filtros por tipo, criação, edição, exclusão e aplicação direta na prescrição.
- **Medicações:** biblioteca pesquisável e editável, com adição manual ou a partir da base.
- **Doenças & Protocolos:** vínculo de cada doença a um **Receituário Padrão** (`templateId`) e carregamento automático no atendimento.
- **Persistência e Backup:**
  - Alterações do dia a dia são salvas automaticamente no `localStorage` do navegador.
  - **Exportar Dados** permite escolher quais arquivos JSON baixar (`remedios.json`, `receitas.json` e `pathos.json`).
  - **Importar Dados** restaura backups completos ou arquivos JSON individuais.

## Como Publicar no GitHub Pages

1. Crie um repositório público no GitHub e envie `index.html`, `README.md` e a pasta `dados/` com `remedios.json`, `receitas.json` e `pathos.json`.
2. Acesse **Settings → Pages**.
3. Em **Build and deployment > Source**, selecione **Deploy from a branch**.
4. Escolha a branch `main` e a pasta `/ (root)`, depois clique em **Save**.
5. Para atualizar a base oficial do repositório, use **Exportar Dados** no site e substitua os arquivos correspondentes em `dados/`.

## Instalar como app no celular (PWA)

Abra o site pelo endereço `https://` (GitHub Pages ou o servidor) e use o menu do navegador:

- **Android (Chrome ou Edge):** menu ⋮ → **Instalar app** (ou **Adicionar à tela inicial**).
- **iPhone (Safari):** botão Compartilhar → **Adicionar à Tela de Início**.

Depois do primeiro acesso o app abre também sem internet. Os arquivos do app instalável são `manifest.webmanifest`, `sw.js` e a pasta `icons/`. Ao mudar o `index.html`, aumente o valor de `VERSION` em `sw.js` para forçar a atualização nos celulares.

## Aviso

Ferramenta de apoio organizacional para plantão. Revise sempre doses, vias, posologias, alergias e exigências regulatórias locais antes de emitir ou imprimir qualquer documento.