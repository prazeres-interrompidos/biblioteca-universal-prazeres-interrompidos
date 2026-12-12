# Manual de produção da Biblioteca Universal

## Prova de capa antes de cada publicação

Exportar a capa e a miniatura na proporção 420:594. Conservar resolução suficiente da arte aprovada. 840 × 1188 e outros múltiplos são válidos. Usar a mesma moldura para a contracapa quando aplicável.

Na pasta de trabalho do lote, executar com Python e Pillow:

```sh
python scripts/verificar_capas.py classicos/books id-do-conto outro-id
```

O teste verifica a descodificação das duas imagens, a proporção com tolerância de um píxel de arredondamento e possíveis margens claras uniformes. Uma ocorrência exige nova exportação ou uma exceção registada para essa imagem, com o motivo e a prova visual. Uma cor clara que pertence à ilustração pode ser legítima.

Abrir o cartão e a primeira folha do leitor lado a lado com uma edição de referência. Conferir a 1280 e a 390 píxeis de largura. Comparar com a prova aprovada: proporções dos rostos e objetos, enquadramento e integridade do título, autor e rodapé. Confirmar que a imagem preenche a moldura, com as letras legíveis e sem faixas artificiais. Uma alteração da proporção da arte exige enquadramento proporcional revisto ou adaptação editorial com prova aprovada. Conservar o original inteiro até à aprovação. Não prolongar píxeis das margens.

Guardar os resultados automáticos, a identificação da referência e as quatro vistas no registo de validação do lote. A leitura humana confirma a legibilidade e a intenção dos bordos antes de marcar a edição como pronta.
