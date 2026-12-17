# Produção dos vídeos tutoriais

- `capturar.py`: abre a plataforma em modo demonstração (`npm run build` e servir `dist/` em localhost:8770) e captura as telas de cada cena, com destaque laranja no ponto clicado. Usa só dados fictícios.
- `montar_videos.py`: gera a narração com a voz do Alex (Kokoro, `pm_alex`), monta vinhetas, telas e legenda, e grava `public/tutoriais/<ID>.mp4` e `<ID>.jpg`.
- `lista_ficticia.html`: lista de turma fictícia usada no tutorial P2.

Roteiros em `tutoriais-roteiros/`. Fluxo: roteiro → aprovação do professor → vídeo → `video: true` em `src/tutoriais/tutoriais.js`.
