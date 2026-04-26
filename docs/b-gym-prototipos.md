# B-Gym MVP - Prototipos Web

Baseado no epico `SCRUM-5` e nas historias `SCRUM-6` a `SCRUM-14`.

## Resumo funcional

O MVP precisa permitir:

- cadastro de usuario
- login de usuario
- identificacao automatica do dia do ciclo
- exibicao do treino do dia
- ciclo continuo de 3 dias
- lista simples e clara de exercicios

## Estrategia de UX

Para economizar telas sem ferir a usabilidade, a proposta concentra o produto em 2 telas principais e 1 variacao de estado:

1. Tela de acesso unificada
2. Dashboard de treino do dia
3. Variacao do dashboard para demonstrar o Dia 3 e o reinicio automatico do ciclo

Isso cobre todos os requisitos do MVP sem criar paginas separadas para cadastro, login, treino do dia e consulta do ciclo.

## Tela 1 - Acesso unificado

### Objetivo

Resolver cadastro e login na mesma experiencia.

### Estrutura sugerida

- cabecalho simples com logo `B-Gym`
- frase curta de apoio: `Sua rotina de treino, organizada por dia`
- card central com alternancia entre `Entrar` e `Criar conta`
- formulario de login:
  - e-mail
  - senha
  - botao `Entrar`
- formulario de cadastro:
  - nome
  - e-mail
  - senha
  - botao `Criar conta`
- area de mensagens de erro e validacao no proprio card

### Decisoes de economia

- login e cadastro compartilham a mesma pagina
- validacoes aparecem inline, sem telas extras

## Tela 2 - Dashboard do treino do dia

### Objetivo

Mostrar rapidamente o treino atual e permitir entender o ciclo inteiro sem sair da pagina.

### Estrutura sugerida

- header com:
  - saudacao
  - data atual
  - acao de logout
- faixa do ciclo com 3 etapas:
  - Dia 1 - Superiores
  - Dia 2 - Inferiores
  - Dia 3 - Cardio
- destaque visual para o dia atual calculado automaticamente
- card principal `Treino de hoje`
  - nome do dia do ciclo
  - grupo muscular
  - lista objetiva de exercicios
- coluna lateral ou bloco secundario:
  - explicacao curta do ciclo automatico
  - aviso: `Apos o Dia 3, o sistema volta ao Dia 1`
  - mini preview do proximo dia
- tabs ou seletor compacto para consultar os tres dias sem trocar de tela

### Decisoes de economia

- o treino do dia e a consulta dos outros dias vivem na mesma tela
- nao existe pagina separada para configuracao do ciclo
- nao existe pagina separada para detalhes do treino

## Tela 3 - Variacao de estado do dashboard

### Objetivo

Demonstrar o comportamento do mesmo layout quando o usuario estiver no Dia 3.

### Conteudo

- regua do ciclo com `Dia 3 - Cardio` ativo
- lista fixa de cardio
- mensagem de reinicio automatico para o Dia 1
- preview do proximo treino: superiores

### Observacao

Essa nao precisa ser uma tela nova no produto final. Pode ser apenas um frame adicional de prototipo para validacao da regra de negocio.

## Conteudo fixo por dia

### Dia 1 - Membros superiores

- supino reto
- puxada frontal
- desenvolvimento de ombros
- rosca biceps
- triceps pulley
- abdominal

### Dia 2 - Membros inferiores

- agachamento
- leg press
- cadeira extensora
- cadeira flexora
- elevacao pelvica
- panturrilha em pe

### Dia 3 - Cardio

- esteira por 20 minutos
- bicicleta por 15 minutos
- eliptico por 10 minutos
- polichinelos
- burpees
- alongamento final

## Fluxos cobertos

### Fluxo de autenticacao

1. usuario acessa a tela de acesso
2. escolhe entrar ou criar conta
3. envia dados
4. sistema valida
5. usuario vai para a dashboard

### Fluxo principal do treino

1. usuario faz login
2. sistema calcula automaticamente o dia do ciclo
3. dashboard destaca o treino do dia
4. usuario consulta a lista simples de exercicios
5. usuario pode visualizar os outros dias pelo seletor, sem sair da tela

## Direcao visual recomendada

- layout web desktop-first com boa adaptacao para tablet
- base clara com contraste alto
- verde como cor de destaque para contexto fitness
- cards limpos e densos em informacao
- tipografia objetiva e legivel para consulta rapida na academia

## Frames recomendados no Figma

Quando o acesso ao Figma estiver liberado, criar:

1. `01 - Auth`
2. `02 - Dashboard - Dia 1`
3. `03 - Dashboard - Dia 3`

## Mapeamento Jira -> UI

- `SCRUM-6`: formulario de cadastro na tela de acesso
- `SCRUM-7`: formulario de login na tela de acesso e redirecionamento para dashboard
- `SCRUM-8`: card principal com treino do dia
- `SCRUM-9`: regua com identificacao automatica do ciclo
- `SCRUM-10`: mensagem e logica visual de reinicio do ciclo
- `SCRUM-11`: lista simples e clara de exercicios
- `SCRUM-12`: conteudo fixo do Dia 1
- `SCRUM-13`: conteudo fixo do Dia 2
- `SCRUM-14`: conteudo fixo do Dia 3
