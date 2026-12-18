# Donuts Lovers

Site estático em português para montar encomendas de mini donuts, bolos de pote e mousses. O cliente revisa a sacola e abre uma conversa no WhatsApp com a lista de itens. O envio da mensagem fica a cargo do cliente.

## Executar

Abra `index.html` em um navegador ou rode `python -m http.server 3000` nesta pasta. O projeto usa HTML, CSS e JavaScript sem dependências de compilação.

## Atualizar o cardápio

Edite `assets/menu.js`. Cada linha contém ID estável, arquivo de imagem, categoria, sabor e preço em centavos. Use `null` para itens cujo valor precisa ser consultado. A sacola usa o ID para restaurar as quantidades salvas no navegador. Confira os valores e a disponibilidade com a marca antes de anunciar. Para alterar o telefone, atualize os links wa.me em `app.js` e `index.html`.

## Publicar

Em Settings → Pages no GitHub, selecione Deploy from a branch, a branch main e a pasta raiz. Todos os caminhos de arquivos são relativos.

## Materiais

As imagens de produtos são recriações ilustrativas geradas por IA. O símbolo de donut em SVG foi desenhado para esta versão. As licenças das fontes Titan One, Nunito e Kalam estão em assets.

## Prévia 4 · vídeo e interação em 3D

A abertura dura 5 segundos e toca sem áudio ao entrar pela página inicial, salvo quando há preferência por movimento reduzido ou bloqueio do navegador. O botão Ver abertura repete o filme. Girar em 3D carrega o Three.js local sob demanda, com o vídeo como alternativa caso WebGL esteja indisponível. As quatro versões do modelo representam as cores e coberturas de forma estilizada.

As imagens de cada sabor são ilustrações geradas por IA. Frutas, confeitos, formatos e camadas devem ser comparados com os produtos reais.

### Como produzir outra abertura gratuitamente

1. Instale Chromium, FFmpeg, Python 3 e Playwright para Python com `python -m pip install playwright`. No Linux, o comando chromium precisa estar disponível.
2. Na pasta do site, execute `python -m http.server 3000 --bind 127.0.0.1`. Abra http://localhost:3000/ para testar.
3. Em cinema/movie.js ajuste as camadas de fotos, as nuvens e o letreiro. O arquivo cinema/model.js controla o modelo interativo da página inicial.
4. Em outro terminal na mesma pasta, rode `python cinema/render.py --sample` para conferir quadros na pasta superior. Depois use `python cinema/render.py` para exportar os dois MP4 de 60 quadros por segundo em assets. Esse comando substitui as versões anteriores.
5. Para alterar o tempo, ajuste a quantidade de quadros em render.py e os tempos em movie.js.

O site usa arquivos prontos. Quem visita a página dispensa Python, Chromium de desenvolvimento e FFmpeg.
