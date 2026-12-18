# Donuts Lovers

Site estático em português para montar encomendas de mini donuts, bolos de pote e mousses. O cliente revisa a sacola e abre uma conversa no WhatsApp com a lista de itens. O envio da mensagem fica a cargo do cliente.

## Executar

Abra `index.html` em um navegador ou rode `python -m http.server 3000` nesta pasta. O projeto usa HTML, CSS e JavaScript sem dependências de compilação.

## Atualizar o cardápio

Edite `assets/menu.js`. Cada linha contém categoria, sabor e preço em centavos. Use `null` para itens cujo valor precisa ser consultado. A faixa de preços dos bolos fica em `app.js`. Confira os valores e a disponibilidade com a marca antes de anunciar. Para alterar o telefone, atualize os links wa.me em `app.js` e `index.html`.

## Publicar

Em Settings → Pages no GitHub, selecione Deploy from a branch, a branch main e a pasta raiz. Todos os caminhos de arquivos são relativos.

## Materiais

As imagens de produtos são recriações ilustrativas geradas por IA. O símbolo de donut em SVG foi desenhado para esta versão. As licenças das fontes Titan One, Nunito e Kalam estão em assets.
