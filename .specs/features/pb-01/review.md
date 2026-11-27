# Review — PB-01

**Verdict:** alterações necessárias. A estrutura e os destinos de navegação correspondem ao plano por inspeção, mas os critérios de interação e apresentação não têm verificação que detecte regressões.

## Findings

1. **Critérios 5–7 sem testes de comportamento.** `tests/test_navigation.py` verifica apenas HTML estático e não carrega `style.css` nem opera a página. Apagar a regra `a:focus-visible`, esconder o menu com CSS, introduzir rolagem horizontal ou impedir a navegação por teclado não faria nenhum dos três testes falhar. Assim, os testes não demonstram foco visível, ativação por Enter ou uso nas larguras 320, 768 e 1440 px, que são requisitos expressos do plano.
2. **Critério 8 incompleto na cobertura.** O teste verifica as palavras do nome e do aviso, mas não detecta a inclusão de um controle que apresente contato, compra ou integração como funcionais. A implementação atual não apresenta esses controles por inspeção.

## Escopo e verificações

O pedido registrado contém uma instrução: ler o backlog e planejar PB-01. O plano aprovado define a execução, e o HTML contém as cinco regiões, marca demonstrativa, marcos semânticos e fragmentos correspondentes. Os testes dos critérios 1–4 detectam a remoção dos marcos e textos verificados, a mudança da ordem dos IDs ou dos links e a remoção dos avisos; não substituem o teste de interação real. O critério 5 é parcialmente coberto pelo mapeamento de fragmentos, mas o teste não aciona o navegador. O critério 8 é parcialmente coberto pelo texto do nome.

Não há capturas vinculadas no plano. Não havia ferramenta de navegador controlável disponível nesta revisão; portanto, não foi feita a execução visual nem de teclado. Nenhum dado ou código foi alterado.
