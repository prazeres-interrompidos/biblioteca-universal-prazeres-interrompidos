# Biblioteca Universal — Prazeres Interrompidos

Primeira versão experimental da página "Livros Grátis", preparada para GitHub Pages.

## Ficheiros
- `index.html` — página completa (HTML, CSS e JavaScript)
- `biblioteca-universal.jpg` — fundo monumental da Biblioteca Universal

## Publicação no GitHub
1. Criar um repositório no GitHub.
2. Colocar estes dois ficheiros na raiz.
3. Ir a Settings → Pages.
4. Em "Build and deployment", escolher "Deploy from a branch".
5. Selecionar a branch `main` e a pasta `/ (root)`.
6. Guardar.

A página foi concebida para funcionar em computador, tablet e telemóvel.


## Os Nossos Livros

A secção de edições próprias está em [`classicos/`](classicos/). A capa abre a página individual do leitor, com leitura em páginas, texto ampliado, downloads PDF/EPUB e partilha com imagem.

Consulte [as instruções de incorporação e manutenção](classicos/LEIA-ME.md). Para regenerar catálogo e páginas individuais: `python3 scripts/build_site.py`.

A edição aprovada L001, **Ars Amatoria; or, The Art of Love**, de Ovídio, tem leitor online, PDF, EPUB e o episódio 550 do podcast, apresentado com o seu título completo. As edições só entram no catálogo depois de aprovadas.
