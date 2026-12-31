# Treino na TV

App de treino feito para a TV da sala e navegado pelas setas do controle remoto. Não precisa instalar nada: abre direto no navegador da TV.

**Abrir:** https://jsilva-git.github.io/treino-na-tv/

## O que tem

- **Agenda automática**: de segunda a sexta em casa (Superior A, Inferior A, Corda e shadow, Superior B, Inferior B). Quando o kickboxing começa, muda para 3 treinos de corpo inteiro + 2 dias de aula. As datas e os dias de aula são definidos em Ajustes e ficam só na TV.
- **Treinos para o kit em casa**: halteres, barra longa, kettlebell, elásticos, corda, manta e uma cadeira firme.
- **Séries combinadas**: exercícios marcados com a mesma letra (A1 e A2) são feitos em sequência, para caber mais treino no mesmo tempo.
- **Versão curta** de cada treino (cerca de 25 min): os 4 primeiros exercícios, 2 séries cada.
- **Treino que ficou para trás**: se faltou um treino de força na semana, a tela inicial oferece fazê-lo.
- **Progressão de carga**: registra peso e repetições de cada série, avisa quando subir e quando bateu recorde. Marcou errado? **Corrigir série** volta para ela.
- **Minhas anilhas** (em Ajustes): com o kit cadastrado, o app só sugere cargas possíveis e mostra o que montar de cada lado.
- **Aquecimento guiado** de 6 min conforme o treino, terminando com o ensaio do primeiro exercício; descanso cronometrado e tempo extra para trocar as anilhas.
- **Corda** e **Corda e shadow** (com combos falados), em blocos que crescem a cada semana.
- **Mobilidade** (10 min), **Alongamento** (7 min) e **Flexibilidade** (16 min) guiados, com troca de lado automática.
- **Biblioteca de exercícios** com animação em 3D (músculo destacado, seta do movimento, barra de ritmo e outro ângulo), passo a passo, erros comuns e respiração.
- **Fases** automáticas em 12 semanas, com semana leve a cada 4.
- **Progresso**: dias treinados por semana, séries por músculo, evolução das cargas, peso corporal com média de 7 dias e histórico. Tudo salvo só na própria TV.
- **Treino em andamento salvo**: dá para ver um vídeo no YouTube, voltar e continuar de onde parou.

## Como abrir na TV Samsung

1. Abra o app **Internet** da TV.
2. Digite o endereço acima.
3. Adicione aos favoritos para abrir rápido nas próximas vezes.

## Controles

| Botão | Ação |
|---|---|
| Setas | Mover entre os botões |
| OK / Enter | Selecionar |
| Voltar | Tela anterior; durante o treino, pede confirmação para sair |
| Play/Pause ou espaço | Pausar e continuar os treinos de intervalo |

## Observações

- O histórico, as cargas e o peso ficam salvos no navegador da TV. Limpar os dados do navegador apaga esse registro. Como cópia simples, fotografe a tela Progresso > Cargas de vez em quando.
- A voz depende do suporte do navegador. Sem ela, os bipes continuam funcionando.
- Este app não substitui orientação profissional. Pare se sentir dor.

## Tecnologia

`index.html` (página e estilos), `app.js` (o app) e `fonts/` (Barlow, licença OFL), sem dependências nem serviços externos. As animações são desenhadas pelo próprio app. A pasta `testes/` serve só para conferir mudanças: o app não carrega nada dela.

## Testes

Com o Node instalado (conferido na versão 24), na raiz do projeto e sem instalar nada:

```
node --test
```

**Tudo verde não garante que o app funciona na TV Samsung.** Os testes simulam o navegador. Antes de publicar, abra o app na TV.

- **O que cobrem**: a retomada de sessão (inclusive com a TV desligada sem aviso, ou gravada em formato antigo, vencida ou corrompida), os tempos (aquecimento, descanso, série com cronômetro, sequências de intervalo, pausa e +30 s) e os desenhos (todo exercício e toda etapa têm desenho, com coordenadas válidas em todo o movimento).
- **O que não cobrem**: recursos de CSS ou JavaScript que o Chromium antigo da TV não conhece, se a postura desenhada está correta, a aparência das telas e a navegação pelas setas.
- **Quando um teste falha**: a mensagem diz o exercício ou a etapa, o valor esperado e o encontrado. Só troque o valor esperado se a mudança foi de propósito, como passar uma etapa de 45 para 60 s. Se não foi, o defeito está no app. Não apague o teste.
- **Exercício ou etapa nova**: os testes de desenhos pegam a lista do próprio app. Os tempos ficam escritos em `testes/tempos.test.js` e precisam ser atualizados.
- **Pendência conhecida** (marca ⚠, contada em `todo`): defeito que já existe no app e ainda não foi corrigido. Aparece no fim da saída, sob "failing tests", com o esperado e o encontrado, mas não reprova o conjunto. O que reprova é `fail` maior que zero. Ao corrigir o defeito, retire a marca `todo` do teste.
