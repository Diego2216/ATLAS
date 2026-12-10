# ATLAS NEXT — rodada 06 / candidato à homologação
Base visual 4de05c2. Candidato técnico validado: 71c5f82.
## Evidências executadas
- Node v22.16.0: 164/164 testes aprovados no ZIP do Beta publicado (3cc005b), sem falhas.
- 7/7 testes estáticos do NEXT aprovados sobre os arquivos exatos do candidato obtidos pelo GitHub, em executor JavaScript de assertions equivalente (não uma execução de node:test no pacote completo).
- SHA-256 do terminal original conferido com o ZIP e o repositório: d036bbfb7cae4cf4d32a51cdc8bcfb4ffc90c83143fe8f42b2b28c4a8fa8f038.
- Terminal idêntico ao original após remover apenas as duas inclusões do adaptador visual. Login idêntico ao original após remover o CSS adicional. Comparação Git sem alterações inesperadas no motor, servidor, cofre ou demais controles.
- Histórico das rodadas anteriores: 20/20 verificações simuladas na revisão 05; quatro verificações adicionais de limite de recência aprovadas nesta rodada.
- Corrigidos o teste estático que procurava a antiga chamada de atualização do radar e a sincronização do rótulo de recência no System Health (15s).
- Render consultado: deploy live dep-dccu2n2vcj2c739rvu50, commit 3cc005b. Nenhuma publicação do NEXT.
## Bloqueio e homologação
O ambiente de execução local não conseguiu resolver github.com para baixar o ZIP privado do candidato. O código atual foi acessado pelo conector, mas não materializado integralmente no ambiente Node/Chromium. Portanto os 171 testes não foram executados juntos no pacote final; não há validação visual real da revisão final, medição de FPS, responsividade ou garantia de ausência de rolagem.
## Validação local pelo operador
1. Baixar o ZIP correspondente ao commit desta documentação e extrair em pasta nova.
2. Em CMD, entrar na pasta e executar `node scripts/validate-local.mjs`. Aguardar Resultado: APROVADO, conferir relatório e 171 testes.
3. Encerrar servidor de preview anterior e executar `node scripts/preview-local.mjs`. Usar janela anônima e credenciais temporárias do console, nunca PATs reais.
4. Conferir login, oito módulos, menu, cinco temas, estados offline, motion e tamanho da tela. Registrar evidências. Nenhuma ordem financeira nem deploy durante esta homologação.
## Estado
Desenvolvimento visual encerrado para o candidato; homologação final pendente. Não publicar antes da aceitação e da execução integral dos testes no pacote candidato.
