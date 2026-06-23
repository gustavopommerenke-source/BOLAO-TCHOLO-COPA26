# 🏆 Bolão Copa do Mundo 2026

Site interativo para acompanhar os palpites do bolão da Copa do Mundo 2026.

## 📁 Arquivos

```
index.html   → Página principal
style.css    → Estilos visuais
script.js    → Lógica de pontuação e interação
dados.json   → Palpites de cada participante
README.md    → Este arquivo
```

## 🚀 Como publicar no GitHub Pages

1. **Crie um repositório** no GitHub (ex: `bolao-copa-2026`)
2. **Faça upload de todos os 4 arquivos** (`index.html`, `style.css`, `script.js`, `dados.json`)
3. Vá em **Settings → Pages**
4. Em *Source*, selecione **"Deploy from a branch"**
5. Escolha a branch **`main`** e pasta **`/ (root)`**
6. Clique em **Save**
7. Aguarde ~1 minuto e acesse o link gerado: `https://SEU-USUARIO.github.io/bolao-copa-2026`

## 🎯 Sistema de Pontuação

| Fase | Pontos |
|------|--------|
| Oitavas de Final | 1 pt por acerto |
| Quartas de Final | 2 pts por acerto |
| Semifinal | 4 pts por acerto |
| Finalista | 6 pts por acerto |
| Campeão | 10 pts |

## ⚽ Como inserir resultados reais

1. Acesse o site
2. Clique em **"Resultados"** no menu
3. Digite o vencedor real de cada jogo
4. Clique em **"Salvar"**
5. A pontuação é atualizada automaticamente para todos os participantes

> Os resultados ficam salvos no navegador (localStorage). Para compartilhar com todos, edite diretamente o campo `resultados_reais` no arquivo `dados.json` e faça um novo commit.

## ➕ Como adicionar mais participantes

Edite o arquivo `dados.json` e adicione um novo objeto dentro da lista `"participantes"`, seguindo o mesmo formato dos existentes. Não há limite de participantes.

## 👥 Participantes

1. Alison — 🇧🇷 Brasil campeão
2. Beto — 🇫🇷 França campeã
3. Dalton — 🇪🇸 Espanha campeã
4. Dani — 🇫🇷 França campeã
5. Guga — 🇵🇹 Portugal campeão
6. Guto — 🇪🇸 Espanha campeã
7. Lucas — 🇪🇸 Espanha campeã
8. Panda — 🇵🇹 Portugal campeão
