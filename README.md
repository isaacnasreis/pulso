# Pulso — O Organismo Digital

"Pulso" não é um website, interface ou jogo. É uma entidade sensível e uma obra digital imersiva. 
Trata-se de um experimento onde a interação do usuário não atua como controle de uma máquina, mas como a influência sobre o sistema nervoso de um organismo.

## Conceito

O sistema reage ao usuário como um corpo:
- **Possui memória emocional e trauma residual:** A entidade acumula tensão através dos seus movimentos e tem dificuldade em retornar ao estado de relaxamento total se foi muito agitada.
- **Falhas Biológicas:** Apresenta micro falhas, batidas fantasmas (arritmia), e clipagem emocional gerada processualmente.
- **Distorção Sensorial:** O espaço visual "respira", as cores vazam conforme o batimento e o cursor é substituído pela "intuição" através de um rastro difuso.
- **Sincronia Final:** Com o tempo de interação, o organismo aumenta seu nível de "intimidade" com você. A narrativa se torna mais invasiva até um momento catártico de silêncio e sincronia absolutos.

## Arquitetura (Engines)

O projeto é separado em "órgãos" que processam estímulos diferentes:
- **Emotion Engine (`EmotionEngine.ts`):** O sistema nervoso central. Calcula inércia, tensão, intimidade e converte movimento em BPM rítmico, guiando todo o resto.
- **Audio Engine (`AudioEngine.ts`):** Sintetizador procedural usando `Tone.js`. Emite batimentos e ruídos respiratórios (pink noise) dinâmicos.
- **Visual Engine (`VisualEngine.tsx`):** Renderiza o Void vivo via `<canvas>`. Lida com os rastros de calor cromático e Pixel Decay (corrupção pixelada).
- **Narrative Engine (`NarrativeEngine.tsx`):** Manipula e destrói tipografia utilizando `framer-motion`, baseando-se na tensão atual.

## Como Executar

Este projeto foi criado com [Next.js](https://nextjs.org/) e React 19.

Para inicializar localmente:

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) com o seu navegador, coloque os fones de ouvido e **toque para sentir**.
