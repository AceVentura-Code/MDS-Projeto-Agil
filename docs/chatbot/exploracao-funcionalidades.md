# Exploração de funcionalidades do chatbot (SCRUM-35)

Queríamos ver o que o BOTSchool permite acrescentar ao chatbot, além de responder a perguntas, e escolher o que cabia nas 2h da SCRUM-36. O professor deu como exemplo um bot que reage a quem usa o site, como perguntar se não está na hora de ir dormir depois da meia-noite.

Lemos a documentação do BOTSchool, vimos as opções do agente e do canal na consola e testámos cada opção no chat de teste do agente e no site.

## Opções avaliadas

| Opção | O que aconteceu | Decisão |
|---|---|---|
| Data e hora | O bot sabe a hora em Portugal. Entre as 00h00 e as 06h00 junta uma piada sobre DevOps a sugerir ir dormir. | Feito |
| Links para as páginas | No fim da resposta aparece um link para a página do site (por exemplo «Abrir página DevOps»). Funciona no site. | Feito |
| Perguntas iniciais | Quando o chat abre aparecem três perguntas sugeridas que se enviam com um clique. | Feito |
| Botões e cards nas respostas | Aparecem no chat de teste, mas não no site. | Não usado |
| Imagens, vídeos e outros formatos | O bot não cria imagens e as nossas fontes só têm texto. Podia inventar links. | Não usado |
| Anexos do visitante | O site não mostra o botão para anexar e o bot não lê o que é anexado. | Não usado |
| Voz | O ditado do site não envia a pergunta. A voz do bot só funciona em chamadas, que não temos. | Não usado (decisão do grupo) |
| Consultar a leaderboard | O BOTSchool não deixa guardar a chave do Supabase. | Backlog |
| Bot saber em que página está o visitante | Possível com código no site, mas a função do widget não está documentada. | Backlog |
| Email para a equipa | Só envia para emails fixos da equipa. Pouco útil para tirar dúvidas. | Backlog |
| Calculadora | O bot já faz bem as contas das métricas DORA. | Não usado |
| Pesquisa na web | As respostas deixavam de vir só das fontes da equipa. | Não usado |

Nenhuma opção tem custo extra na consola, mas as capacidades gastam mais tokens em cada resposta.

## O que não funcionou e porquê

**Botões e cards.** No registo das conversas do site vê-se que o bot envia os botões, mas o chat do site só mostra o texto. Usámos links no fim da resposta, que fazem o mesmo papel.

**Anexos.** Com os anexos ligados no canal, o site não mostra o botão para anexar e recusa imagens PNG. Um ficheiro de texto chegou a entrar na conversa, mas o bot não o leu e pediu para colar o texto. Os anexos ficam guardados para uma pessoa ver na caixa de entrada do BOTSchool, não servem para o bot.

**Voz.** No Firefox o microfone não funciona porque o browser não reconhece voz. No Chrome reconhece bem, mas o texto desaparece sem ser enviado. A voz do bot funcionou na chamada de teste da consola (ouve e responde em português), mas as chamadas precisam de um canal de voz que a nossa organização não tem. O grupo decidiu que o chatbot fica sem voz.

**Leaderboard.** A tabela pode ser lida com a chave pública do Supabase, que o site já usa. Criámos no BOTSchool um pedido só de leitura (as 5 melhores pontuações), mas o BOTSchool obriga a guardar a chave como variável e dá sempre erro ao guardá-la, mesmo como variável visível. Também não deixa pôr a chave diretamente no pedido. Sem a chave o Supabase não responde, por isso não conseguimos ligar o bot à base de dados.

Reparámos também que a tabela tem pontuações impossíveis (por exemplo 999 999 999 999 999, quando o máximo do quiz são 10 500). Com a chave pública qualquer pessoa consegue gravar o valor que quiser.

## O que ficou no chatbot (SCRUM-36)

Tudo foi feito no BOTSchool (agente v8 e canal publicados), sem mudar o código do site:

- **Mensagem da meia-noite:** entre as 00h00 e as 06h00, uma vez por conversa, o bot acrescenta uma piada sobre DevOps a sugerir ir dormir.
- **Links para as páginas:** quando o tema está numa página do site, a resposta termina com o link dessa página. O bot só pode usar os seis endereços do site.
- **Páginas novas:** a base de conhecimento passou a ter a página Decisões e a Leaderboard. Se perguntarem quem está em primeiro, o bot diz que não sabe e manda para a página do leaderboard.
- **Perguntas iniciais:** «O que é DevOps?», «Métricas DORA» e «A simulação Decisões».
- **Ordem das regras:** a regra de fora do tema não se aplica a cumprimentos, a pedidos para falar com uma pessoa nem ao leaderboard.

Os testes no site (computador, telemóvel, falha do serviço e as 22 perguntas) estão em `perguntas-teste.md`, na secção "Versão final (v8, no site)".

## Para o backlog

- Consultar a leaderboard, quando o BOTSchool deixar guardar a chave.
- O bot saber em que página está o visitante e falar primeiro.
- Botões e cards nas respostas, se o chat do site os passar a mostrar.
- Anexos de imagens, se o BOTSchool os passar a dar ao bot.
- Email para a equipa.
