- PROMPT: Criar Épico no Jira com as Tasks e Sub-tasks 
Objetivo:
- Preciso criar uma aplicacao de controle de exercicios a fazer na academia. 
- Inicialmente será algo bem simples, com login e uma lista de exercicios a serem realizados no dia. 
- O sistema sempre terá grupos de exercicios em dias alternados, por exemplo: 
- Dia 1 com exercicios de musculos superiores, dia 2 com exercicios de musculos inferiores e dia 3 com exercicios de cardio. 
- Me ajude a criar um epico e as user stories para construcao desse aplicativo. Antes de registrar no Jira, 
- Me de a lista de epico e user stories para que eu possa revisar."

---
- PROMPT: Criar Casos de Testes para API no Jira
Objetivo:
- Construir casos de teste de API com base em uma Use Story do Jira

Contexto:
- A User Story do Jira é a SCRUM-5
- O Swagger que possui a definição dos endpoints está em docs\swagger.yaml

Regras:
- Cada caso de teste irá representar uma possivel variação de uso da API com base nos criterios de aceite da User Story mencionada na sessão contexto
- Cada caso de teste será representado atraves de uma sub-task na User Story com o prefixo [Caso de Testes]
- Cada caso de teste deverá ter as sessões Titulo, Operação [Método e o Endpoint], o Corpo da Requisição (Caso possua), Status Code da Resposta e o Corpo da Resposta (caso possua)

Passo a Passo da execução:
1. Leia a User Story do Jira
2. Defina quais Casos de Teste funcionais precisamos criar com base na User Story
3. Proponha a lista de casos de teste e espere até que eu aprove
4. Após a aprovação, crie os casos de teste no Jira como subtasks da User Story

Após validar, criar skill para gerar Casos de teste no Jira: 
- Vamos agora criar um skill para refletir os casos de teste que fizemos através desse prompt.

---
- PROMPT: Criar Casos de Testes para a aplicação WEB no Jira
Objetivo:
- Construir casos de teste para a aplicaçãO WEB com base em uma Use Story do Jira

Contexto:
- A User Story do Jira é a SCRUM-5
- O código fonte da aplicação WEB está em src

Regras:
- Cada caso de teste irá representar uma possivel variação de uso da aplicação WEB com base nos criterios de aceite da User Story mencionada na sessão contexto
- Cada caso de teste será representado atraves de uma sub-task na User Story com o prefixo [Caso de Testes WEB]
- Cada caso de teste deverá ter as sessões Titulo, Pré-Condições, Ações/Resultado Esperado e Pós-Condições

Passo a Passo da execução:
1. Leia a User Story do Jira
2. Defina quais Casos de Teste funcionais precisamos criar com base na User Story
3. Proponha a lista de casos de teste e espere até que eu aprove
4. Após a aprovação, crie os casos de teste no Jira como subtasks da User Story

---
- PROMPT: Criar API Rest
Objetivo: 
- Agora que você tem o swagger dessa API dentro de docs\swagger.yaml, crie uma API Rest com JavaScript, Express e banco de dados em memoria para implamentar as especificações que você criou.

---
- PROMPT: Criar o Swagger
Objetivo:
- Leia o Epico SCRUM-5 do atlassian e as user stories que estão abaixo desse epico e então construa uma especificaçao do Swagger para representar uma API Rest que estará no backend dessa aplicação, Salve essa especificação dentro de uma pasta chamada docs dentro desse projeto

---
- PROMPT: Criar a aplicação WEB
Objetivo: 
- Leia o Épico SCRUM-5 do Jira Atlassian Rovo e as User Stories que estão abaixo desse épico e então contrua uma aplicação Web usando React e conecte essa aplicação a API que está descrita no docs\swagger.yaml. Economize telas, coloco que o máximo possivel em cada tela sem ferir a usabilidade do Web app.

---
- PROMP: Criar os testes automatizados para API Rest
Objetivo:
- Criar testes automatizados de API Rest para as subtasks de uma User Story do jira

Contexto:
- A User Story é a SCRUM-5
- Os casos de teste estão abaixo da User Story
- O Swagger que possui a definição dos endpoints está em docs\swagger.yaml

Regras:
- Usaremos Mocha, Supertest, Chati e Mochawesome para escrita dos testes automatizados de API
- Se a estrutura da automação de testes com as ferramentas mencionadas ainda não estiver pronto, crie ela
- Escreva apenas os testes automatizadosqye cobrirão os casos de teste da User Story
- Faça a chamada dos testes automatizados via HTTP
- Gere relatório de execução de testes em HTML usando o mochawesome

Passo a passo da execução:
1. Leia os casos de teste da User Story
2. Identifique se precisamos instalar as bibliotecas para construção dos testes automatizados de API
3. Converta os casos de teste em testes automatizados de API
4. Execute os testes automatizados de API para verificar se foram escritos como deveriam e gere os relatórios de execução de testes 


---
- PROMP: Criar os testes automatizados para a Aplicação WEB
Objetivo:
- Criar testes automatizados para a Aplicação WEB para as subtasks de uma User Story do jira

Contexto:
- A User Story é a SCRUM-5
- Os casos de teste estão abaixo da User Story com o prefixo [Caso de teste WEB]
- Você conseguirá os locators da aplicação WEB na própria que está em src

Regras:
- Usaremos cypress para escrita dos testes automatizados da Aplicação WEB
- Se a estrutura da automação de testes com as ferramentas mencionadas ainda não estiver pronto, crie ela
- Escreva apenas os testes automatizadosqye cobrirão os casos de teste da User Story
- Gere relatório de execução de testes em HTML usando o mochawesome

Passo a passo da execução:
1. Leia os casos de teste da User Story
2. Identifique se precisamos instalar as bibliotecas para construção dos testes automatizados para a aplicação WEB
3. Converta os casos de teste em testes automatizados para a aplicação WEB
4. Execute os testes automatizados da aplicação WEB para verificar se foram escritos como deveriam e gere os relatórios de execução de testes 

---
- PROMP: Criar os testes automatizados de performance para API Rest usando o k6
Objetivo:
- Criar testes automatizados de performance para a API Rest usando o k6 tendo como base as subtasks de uma User Story do jira

Contexto:
- A User Story é a SCRUM-5
- Os casos de teste estão abaixo da User Story com o prefixo [Caso de teste de API]
- O Swagger que possui a definição dos endpoints está em docs\swagger.yaml

Regras:
- Usaremos o k6 para escrita dos testes automatizados de  performance para a API Rest
- Se a estrutura da automação de testes com as ferramentas mencionadas ainda não estiver pronto, crie ela
- Escreva apenas os testes automatizados que cobrirão os casos de teste da User Story que tem o prefixo [Caso de teste de API]
- Faça a chamada dos testes automatizados via HTTP
- Gere relatório de execução de testes em tempo real e da exportação do mesmo usando variáveis de ambiente do próprio k6, segue um exemplo: K6_WEB_DASHBOARD=true K6_WEB_DASHBOARD_EXPORT=html-report.html

Passo a passo da execução:
1. Leia os casos de teste da User Story com o prefixo [Caso de teste de API]
2. Identifique se precisamos instalar as bibliotecas para construção dos testes automatizados de performance para a API
3. Acesse os casos de teste do jira que possuem o com o prefixo [Caso de teste de API] e com base neles crie os scripts de
 testes automatizados de performance para a de API usando o k6
4. Execute os testes automatizados de performance da API Rest com o k6 para verificar se foram escritos como deveriam e gere os relatórios de execução de testes 
