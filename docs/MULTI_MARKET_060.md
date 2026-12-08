# ATLAS Multi-Market 0.6.0 — etapa 1
## Diagnóstico
Base ATLAS 0.5.0: web estática Render, sete séries independentes, public-feed, analytics, quality, archive, replay, proteções inline, motion nativo. PROBEAR 0.5.1 é outro repo; seus 139 testes (harness isolado) são referência conceitual, não regressão executada do ATLAS. Preservar ambos. Vídeo 253.7s, oito quadros amostrados (10,45,80,115,150,185,220,248s): sete cards, distribuição, ranking, foco, mudanças de modo e Paper, gate vermelho; não prova fórmulas. Quadro de 150s: Volatility 10 em foco com score 43 e NEUTRO, Bear Market liderando ranking com 71 e COMPRA, entrada bloqueada no painel ativo; UNDER, barreira 2, automático, Multi ON e Paper Trading visíveis. Não confundir com autorização ou probabilidade.
## Arquitetura
Deriv público -> adaptador existente -> séries/quality por símbolo -> snapshot somente leitura -> Market Overview.
Bear Bot -> transcrição explícita do operador (extensão local sem permissões) -> JSON validado -> registro histórico separado -> replay/ranking observado; NÃO alimenta motor Shadow ou seleção.
Atlas contexto -> journal local de mudanças -> export JSON. Gate ATLAS e Bear são independentes. Seleção ATLAS não é foco Bear.
## Estrutura
symbol, source, selected, bearFocus, score, rank, classification, bearQuality, gate, indicators (somente foco), quote, lastDigit, lastAt, age, status, quality, distributions 10/25/50/100/300. Desconhecido null. Score/rank manual nunca calculado pelo ATLAS. Observação >15s só replay. Sem join automático de eventos Deriv e Bear. Journal bounded 1000 eventos em memória. Não captura ticks ausentes.
## Roadmap
1. Entregue: modelo, overview 7 mercados, mapa de calor, ranking observado importado, timeline de estados, alterações observadas entre registros da mesma sessão, replay cronológico, resumo bloqueios por contexto, export/import local, extensão de transcrição manual.
2. Pendente: calibrar Vision DOM em sessão autorizada (reaproveitar padrões de evidência PROBEAR, sem copiar permissões amplas), observação automática passiva, identificar alterações, conflito e frescor por campo.
3. Pendente: relógios de origem, sincronização e correlação temporal rigorosa, memória persistente de eventos, histórico de scores e ranking por mercado, validação independente e laboratório.
4. Pendente: regressão integral, Opera GX e feed real, auditoria de segurança, desempenho Full HD.
Action excluído. Nenhum token, conta, ordem ou permissão da extensão. Extensão não lê DOM nesta etapa. Instalação: extrair repo, opera://extensions, modo desenvolvedor, carregar pasta extension; exportar JSON e importar no Market Overview. Observações manuais são evidência declarada, não observações automáticas; não há validação de veracidade.
## Testes
20 casos Node test, mais CI quando disponível. Primeiros 17 passaram em Node v22.16.0 local com hashes Git idênticos aos blobs publicados. Primeira execução GitHub Actions 48186107700 falhou; log indisponível (404); CI não considerada aprovada. Homologação prática posterior. Não afirmar 139 testes ATLAS.
