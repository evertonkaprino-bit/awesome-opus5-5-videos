# Panificadora Maria — Natal · produção

## Brief assumido (pedido em aberto)
Animação de Natal da "Panificadora Maria", usando as skills do Cinetic e o pipeline do projeto Alinhavo.
Sem referências nem materiais da marca → conceito original. Formato padrão do Cinetic Studio: 1920×1080, 60 fps, com música e som.
Duração: 21 s (faixa sugerida para peça única: 16–22 s).

## Decisões de direção
- **Frase humana:** "Neve, aqui, é farinha." — a padaria transforma o inverno em pão.
- **Primeiros 2 s:** já em ação (farinha caindo), corte com nuvem de pó → neve, nome da padaria visível em 1,6 s.
- **Uma regra visual:** o cortador de biscoito. Transições: estrela (fachada→massa), árvore (massa→forno), faixas (forno→desfile).
- **Item que atravessa o filme:** o mesmo biscoito (cru → assado → desfile → coroa).
- **Texto:** sans serif (Nunito), uma linha centrada, palavra a palavra, tinta ≈ 6–8% da altura, só 3 falas.
- **Ritmo:** 120 BPM; estampas dos cortadores caem em batidas/colcheias; pousos da coroa sobem uma escala pentatônica.
- **Som:** sintetizado; desfile com passadas e notas panoramizadas pela posição do item; sino final no quadro do letreiro (18,0 s).

## Checagens no arquivo exportado
- 1260 quadros, 60 fps, 21,000 s, H.264 yuv420p, Rec.709 (primaries/transfer/matrix marcados).
- Áudio AAC 48 kHz estéreo: −14,1 LUFS integrado, LRA 5 LU, pico real −1,1 dBFS.
- `tempo.py` (Cinetic): trechos mais quietos em 14,3–16,1 s (coroa assentando, vela e luzes acendendo) e 17,1–19,4 s (letreiro e imagem final). Ambos são pausas intencionais; o desfile (10,0–11,4 s) é o trecho mais agitado.
- Revisão visual por folha de contato; quadros-chave de cada cena conferidos individualmente.
- **Não verificado:** audição humana da mixagem (equilíbrio, brilho dos sinos) e reprodução em celular. Recomendo ouvir antes de publicar.

## Possíveis próximos passos
- Versão vertical 9:16 para Reels/Status (a composição está em SVG; exige reposicionar cenas).
- Trocar a fachada, o letreiro e os pães pelas fotos/arte reais da Panificadora Maria.
- Ajustar texto (ex.: promoção, horário especial) quando houver informações verificadas.
