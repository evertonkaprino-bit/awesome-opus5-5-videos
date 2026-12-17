# Panificadora Maria — Natal (animação de 21 s, 1920×1080 a 60 fps)

Animação de Natal **conceitual** para uma panificadora, feita 100% em código (Remotion + SVG, áudio sintetizado em Python).
Segue a direção do skill [Cinetic Studio](https://github.com/Leonxlnx/cinetic) e reaproveita o pipeline do projeto anterior, [Alinhavo](../alinhavo-stop-motion) (Remotion → ffmpeg `loudnorm`).

- `natal_panificadora_maria_1080p60.mp4` — vídeo final (H.264 + AAC, Rec.709, −14,1 LUFS, pico −1,1 dBFS)
- `panificadora_maria_quadros.png` — folha de contato (1 quadro a cada 1,4 s)
- `producao.md` — decisões de direção, linha do tempo e checagens
- `video/` — projeto que gera tudo por código

## v2 — Maria — Padaria e Café (vertical 1080×1920, 18,5 s, com locução)

Segunda versão, feita a partir do material enviado pelo dono: filmagem da fachada, logotipos reais em 3D, locução em português e elementos de Natal.

- `maria_padaria_cafe_natal_1080x1920.mp4` — vídeo final (H.264 + AAC, −14,1 LUFS)
- `maria_padaria_cafe_quadros.png` — folha de contato
- `roteiro_maria_padaria_cafe.md` — roteiro, locução, técnica e checagens
- `video/src/v2/` — cenas, legenda, logotipo 3D e `tl2.json` (fonte única de tempo); composição `NatalMaria` em `video/src/Root.tsx`
- `video/audio/make_audio2.py` — trilha + mixagem com locução e ducking

---

# v1 — conceito

## Ideia

> **"Aqui, neve é farinha."** A mesma chuva de partículas começa como farinha na peneira e, no corte, vira neve na vitrine.

**Regra visual: o cortador de biscoito.** Cada transição é um cortador (estrela, árvore) que cresce e revela a cena seguinte; o desfile de pães entra por faixas, e todos os itens terminam numa coroa de Natal feita de pães e biscoitos, com o laço e a vela que acende. O mesmo biscoito atravessa o filme: é cortado, assado, passa no desfile e entra na coroa.

Texto (só o que se vê): "Aqui, neve é farinha." · "Natal é pão quente na mesa." · "Panificadora Maria — Feliz Natal".

## Linha do tempo (120 BPM, 1 batida = 30 quadros)

| Tempo | Cena |
|---|---|
| 0:00–0:01 | Peneira despejando farinha |
| 0:01–0:03 | Corte → a farinha vira neve; fachada da padaria, letreiro acende |
| 0:03–0:06,5 | Cortador de estrela revela a massa; rolo e seis cortadores no tempo da música |
| 0:06,5–0:10 | Cortador de árvore revela o forno; porta abre, bandeja sai com vapor |
| 0:10–0:13 | Faixas deslizantes → desfile de pães em duas pistas e figurantes desfocados |
| 0:13–0:16 | Itens saltam para o anel, pinheiro cresce, laço cai, vela acende |
| 0:16–0:21 | Coroa sobe, nome da padaria, sino final, 1,5 s de imagem parada |

## Como funciona

| Arquivo | O que faz |
|---|---|
| `video/src/timeline.json` | Fonte única de tempo: marcos, textos, estampas, pistas do desfile. Lida pela imagem **e** pelo áudio |
| `video/src/lib.tsx` | Paleta, easing, formas dos cortadores (estrela, árvore, sino, boneco, coração) |
| `video/src/art.tsx` | Biscoitos, panetone, pão, rosca, rabanada, sonho, ramos de pinheiro, laço, vela |
| `video/src/s1s2.tsx` · `s3s4.tsx` · `s5s6.tsx` | Cenas: farinha/fachada · massa/forno · desfile/coroa/encerramento |
| `video/src/common.tsx` | Texto, neve, cortador de transição |
| `video/audio/make_audio.py` | Trilha original 100% sintetizada (sinos, pad, baixo, guizos, foley), cada som no quadro da imagem |

## Renderizar de novo

```bash
cd video
npm install
python3 audio/make_audio.py                # requer numpy e scipy
npx remotion render src/index.ts NatalMudo out/natal_mudo.mp4 --concurrency=4 \
  --codec=h264 --crf=14 --color-space=bt709 --pixel-format=yuv420p
ffmpeg -i out/natal_mudo.mp4 -i public/audio.wav \
  -filter_complex "[1:a]loudnorm=I=-14:TP=-1.5:LRA=9[a]" -map 0:v -map "[a]" \
  -c:v copy -c:a aac -b:a 256k -movflags +faststart -shortest natal_panificadora_maria_1080p60.mp4
```

Prévia interativa: `npx remotion studio src/index.ts` (render completo leva ~2,5 min em 4 núcleos).

## Créditos e limites

- **Conceito fictício**: não há logotipo, endereço, horário, preço nem produto real da Panificadora Maria. O letreiro é só o nome em texto; a coroa e o estilo são ilustrações originais. Troque pelos materiais reais da marca antes de publicar.
- Música e sons: criados do zero por síntese (nenhum sample ou trecho de música de terceiros).
- Fonte: [Nunito](https://fonts.google.com/specimen/Nunito) (SIL OFL), via `@fontsource/nunito`.
- Direção: princípios do skill Cinetic Studio (MIT, Leonxlnx) — abertura em ação, uma regra visual, um lugar para ler, som no tempo da imagem.
