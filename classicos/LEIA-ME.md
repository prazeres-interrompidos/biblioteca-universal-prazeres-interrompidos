# Os Nossos Livros

Catálogo e leitor da Biblioteca Universal de Prazeres Interrompidos. A capa e o título de cada livro abrem a respetiva página de leitura. O leitor usa StPageFlip, a mesma biblioteca de viragem de páginas da revista.

## Google Sites

Em Inserir → Incorporar → Por URL, usar:

https://prazeres-interrompidos.github.io/biblioteca-universal-prazeres-interrompidos/classicos/?embed=1

Para incorporar apenas o leitor deste livro:

https://prazeres-interrompidos.github.io/biblioteca-universal-prazeres-interrompidos/classicos/livros/um-poeta-lirico/?embed=1

Usar toda a largura disponível e ajustar a altura do bloco na pré-visualização do Google Sites (cerca de 1050 px para o catálogo; 1000 px para o leitor). O conteúdo adapta-se à largura: duas páginas em ecrãs largos e uma em ecrãs pequenos. O modo incorporado oculta o cabeçalho e o rodapé próprios. Os controlos «Abrir página» permitem leitura fora da incorporação.

## Partilha

Cada livro tem uma página HTML própria com título, descrição e imagem de 1200 × 630 no cabeçalho Open Graph/Twitter. Os botões partilham a ligação pública do GitHub Pages, sem o parâmetro embed. É também possível partilhar a posição de leitura. A imagem pode ser guardada para acompanhar uma mensagem.

A pré-visualização é decidida pela plataforma de destino e pode ficar em cache. A página do Google Sites que contém o bloco não herda automaticamente os metadados do livro. A partilha nativa, a área de transferência e o ecrã inteiro dependem das permissões do navegador e da incorporação; as opções explícitas de partilha e «Abrir página» continuam disponíveis.

## Conteúdo e manutenção

Os dados de cada livro ficam em `books/<identificador>/data.json`, com parágrafos integrais, itálicos, créditos e dados dos downloads. Não se moderniza a grafia. A contracapa de Um poeta lírico não tem texto.

O catálogo é gerado a partir dos livros por `python3 scripts/build_site.py`, executado na raiz do repositório. As páginas individuais são geradas com metadados estáticos para os serviços de partilha. A pesquisa é local. Não há servidor de dados, contas de leitores ou recolha de dados pela aplicação. A posição é guardada apenas no navegador quando este o permite.

O leitor pagina o texto com letra de tamanho fixo antes de redimensionar a apresentação; a paginação online pode diferir do PDF. «Texto ampliado» permite aumentar a letra sem perder conteúdo. Os tipos de letra Noto são servidos pelo próprio site (licença OFL). StPageFlip tem licença MIT; as licenças estão junto dos ficheiros.

Os downloads públicos são servidos por GitHub Releases. O workflow `publicar-livros.yml` valida tamanho e SHA-256 e publica os ficheiros da edição. Os ficheiros de entrada do workflow ficam em `.github/release-assets/`, que não integra o site publicado pelo Jekyll. As imagens e o texto necessários à leitura online ficam no GitHub Pages.

Para preparar uma futura edição editorial, `scripts/build_content.py` requer uma cópia do pacote editorial original e as dependências Python PyMuPDF, lxml, Pillow e ReportLab. As instruções constam do próprio script. Os dados já publicados não dependem desse pacote para funcionar.

## Edições aprovadas e episódios

O importador `scripts/build_approved_book.py --editorial ../lote_82 --case L001` exige aprovação expressa, ausência de reservas de publicação e validação EPUBCheck. Importa apenas o caso indicado. Os registos publicados identificam o caso editorial, a aprovação e os hashes da fonte e dos downloads.

Cada livro pode ter `podcastEpisode`, com o título completo e a ligação áudio do feed oficial. O título é apresentado integralmente, sem separar ou reescrever os créditos. O áudio usa o alojamento original do podcast, com `preload="none"`, sem reprodução automática e sem guardar uma cópia MP3 neste repositório. O leitor aparece no catálogo e na página individual, incluindo o modo de incorporação.

Catálogo, língua, coleção, fonte e endereço dos downloads são específicos de cada edição. O leitor inclui títulos de secção e notas da edição inglesa de Ovídio; a pesquisa também reconhece «Arte de Amar». O workflow valida e publica os anexos das edições aprovadas em releases separados, preservando a edição anterior de «Um poeta lírico».
