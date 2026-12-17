# Maria — Padaria e Café · Natal (vertical 1080×1920, 18,5 s)

Nome da marca conforme os logotipos enviados: **Maria — Padaria e Café**.
Locução gerada com ElevenLabs (voz "Viviane Mayra – Ads", modelo `eleven_v4`, uma tomada), começa em 0,8 s do filme.

## Locução

> O Natal chegou na Maria.
> Pão quentinho saindo do forno… café fresquinho pra começar o dia… e uma mesa cheia de carinho.
> Vem passar o Natal com a gente.
> Maria, Padaria e Café. Feliz Natal!

Texto genérico de propósito: sem endereço, horário, preço ou promoção — nada que o material enviado não sustente.

## Roteiro (tempo do filme)

| Tempo | Imagem | Fala |
|---|---|---|
| 0:00–0:01 | Logotipo real girando em 3D (extrusão em camadas) sobre noite nevada | — |
| 0:01–0:03 | Cortador de estrela revela a **filmagem real** da fachada, com guirlanda, bolas e luzinhas | "O Natal chegou na Maria." |
| 0:03–0:05 | Forno: porta abre, bandeja de biscoitos sai | "Pão quentinho saindo do forno…" |
| 0:05–0:08 | Caneca natalina com vapor, biscoito e rosca no pires | "…café fresquinho pra começar o dia…" |
| 0:08–0:10,5 | Desfile de pães e biscoitos em duas pistas | "…e uma mesa cheia de carinho." |
| 0:10,5–0:12 | Cortador de árvore revela a **filmagem real** (letreiro → entrada) | "Vem passar o Natal com a gente." |
| 0:12–0:18,5 | Itens formam a coroa em volta do selo redondo em 3D, laço, sino, sino final | "Maria, Padaria e Café. Feliz Natal!" |

Trechos usados da filmagem enviada: ≈0,1–3,1 s (letreiro parado) e ≈3,3–5,35 s (letreiro → entrada). O vídeo original tem 576×768, então os trechos foram ampliados (lanczos + nitidez leve) e ficam suaves.

## Técnica

- Mesma regra visual do v1: o **cortador de biscoito** é a transição (estrela, sino, coração, árvore), mais faixas deslizantes; aqui o recorte é um `clip-path` SVG que cresce sobre a cena nova.
- Logotipos: fundo removido por projeção de cor (sem serrilhado), extrudados em 32–34 camadas CSS 3D com três tons de lateral e reflexo que varre a face.
- Legenda estilo karaokê, palavra a palavra, sincronizada pelos tempos da própria locução; fora dos 250 px inferiores.
- Áudio: locução + trilha original sintetizada (`video/audio/make_audio2.py`), música abaixa ~6 dB enquanto a voz fala, normalizado para −14 LUFS (pico −1,4 dBFS).

## Checagens no arquivo exportado

ffprobe: 1110 quadros, 60 fps, H.264 High yuv420p (tv, bt709), AAC · ebur128: −14,1 LUFS, LRA 3,3, pico −1,4 dBFS · `tempo.py`: trechos mais quietos 15,0–17,2 s (final parado, intencional) e 6,6–8,0 s (café) · folha de contato revisada cena a cena.
**Não verificado:** escuta humana do áudio e reprodução no celular.
