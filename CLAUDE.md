# Site LURA (contra entrega Europa/Golfo)

Criado em 07/12/2026. Landing page nova da Lura, com:
- **Estrutura** inspirada na reconstruct.app (só a ordem das seções e os padrões de interação, nenhum código copiado).
- **Copys** tiradas do site atual: https://lura-production-e6e954fb.up.railway.app/
- **Visual** pelo `~/Downloads/LURA-Manual-de-Identidade-v2.pdf`.

## Como roda
- `abrir-site.bat` sobe `python -m http.server 8790` e abre http://127.0.0.1:8790/
- HTML/CSS/JS puros: `index.html`, `css/site.css`, `js/site.js`. Sem build.
- `fonts/`: Geist e Geist Mono (variáveis) + Geist Pixel Square, em TTF. O manual pede WOFF2: converter antes de publicar.
- `logos/`: SVGs oficiais (vieram do `lura-logos (2).zip`). No HTML eles estão inline como `<symbol>` em currentColor.

## Regras do manual aplicadas
- Paleta: Ink #0D0D0C, Graphite #24231F, Stone #A6A296, Bone #F3F0E7 (fundo, ~80%), Sage #D8D6BA (acento). Stone Deep #706D65 pra texto secundário.
- Geist Pixel só em títulos curtos e números grandes; Geist no corpo (16–20 px); Geist Mono em rótulos e etiquetas.
- Movimento: 120 ms feedback / 240 ms painéis / 480 ms transições, com respeito a prefers-reduced-motion.
- Ícones em grade 24 com traço 1,75. Tema claro e escuro (botão no topo, salvo no localStorage).

## Hero (refeito 07/12 no esquema da reconstruct)
- Tela cheia com tudo CENTRALIZADO (etiqueta, título, texto, botões), menu transparente por cima (fica sólido ao rolar).
- Título do hero em Geist 600 (não pixel), Bone + segunda linha Sage.
- Fundo: `js/hero-bg.js` GERA o gradiente granulado em tempo real (WebGL 1, sem libs): superfície de "seda" iluminada nas cores do manual, fluindo devagar; o mouse faz um redemoinho suave com inércia. Ajustes no topo: SPEED, MOUSE_PULL, GRAIN. Sem WebGL entra a arte do usuário (`img/hero-*.webp`) como reserva. Renderiza a 60% da resolução (de propósito: suave e com grão de filme).
- Arte do usuário (gradiente granulado, entregue 07/12) fica só como RESERVA sem WebGL: `img/hero-desktop.webp` 1920×1080, `img/hero-desktop-2880.webp`, `img/hero-mobile.webp` 1080×1920 (WebP q70; originais em `Desktop/pastinha pro claude`). Gabaritos de área segura em `img/GABARITO-*.png`.
- Histórico de decisões do hero: 1) arte estática do usuário; 2) arte deformada pelo mouse (flow map) — usuário achou o movimento antinatural; 3) atual: fundo gerado em código. Fonte pixel no título foi rejeitada ("não teve força com o fundo").
- `.hero-shade` escurece de leve o centro atrás do texto. `.hero-grain` (SVG) e `.hero-ph` desligam quando o WebGL roda.
- Testes visuais: Chrome headless com `--enable-unsafe-swiftshader --use-angle=swiftshader` renderiza o WebGL (a captura da extensão do Chrome trava nesta máquina).

## Seções
Hero → números → diagrama de integração → rastreio do pedido (avança sozinho) → repasse D+2 → 3 modelos → 16 mercados com filtro → calculadora de margem COD (mesma conta do site atual) → painel → sem × com Lura → para quem é → 4 passos → guias + FAQ → CTA final → rodapé.

## Pendências
- WhatsApp `+55 11 90000-0000` é placeholder (já era no site atual): trocar pelo número real.
- Os links (/login, /produtos, /guias/...) são relativos, como no site atual. Só funcionam dentro do app em produção.
- Slugs dos guias foram inferidos dos títulos: conferir com as rotas reais.
- Converter as fontes pra WOFF2.
- Deploy: plano é Netlify conectado ao GitHub (publica sozinho a cada push; build vazio, publish `/`). O usuário ainda não conectou.
- Feedback pendente do usuário sobre o fundo gerado: velocidade, força do mouse, grão e quantidade de luz (ajustes no topo do `js/hero-bg.js`).

## GitHub
- Repositório PÚBLICO: https://github.com/luradesignsofc-coder/lura-site (branch main), criado 07/12/2026. Commits com o e-mail noreply do GitHub (conta luradesignsofc-coder, login salvo no Git Credential Manager).
- Toda mudança: commit + `git push` (o push vai atualizar o Netlify quando ele estiver conectado).
