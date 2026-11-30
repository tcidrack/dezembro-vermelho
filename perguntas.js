// Perguntas do quiz. Este arquivo é usado pelo site (index.html) e pela API
// (api/responder.js e api/resultados.js).
//
// Para editar: mude o texto, a resposta ("mito" ou "verdade") e a explicação.
// Atenção: o GABARITO também está em supabase/01_schema.sql (função
// dv_registrar_resposta), que calcula os acertos no banco. Se mudar uma resposta,
// a ordem ou a quantidade de perguntas, atualize o SQL e rode-o de novo no Supabase.
// Evite mudar a ordem ou o sentido das perguntas depois que a coleta começou.

export const PERGUNTAS = [
  {
    texto: "HIV e Aids são a mesma coisa.",
    resposta: "mito",
    explicacao: "HIV é o vírus. Aids é a doença que pode surgir quando o HIV não é tratado e enfraquece o sistema imunológico. Com tratamento, a pessoa vive com HIV sem desenvolver Aids."
  },
  {
    texto: "Uma pessoa que vive com HIV, faz o tratamento corretamente e tem carga viral indetectável não transmite o vírus por via sexual.",
    resposta: "verdade",
    explicacao: "É o princípio Indetectável = Intransmissível (I = I). Com o tratamento em dia e a carga viral indetectável há pelo menos 6 meses, o HIV não é transmitido pelo sexo."
  },
  {
    texto: "É possível pegar HIV por abraço, beijo no rosto, aperto de mão, talheres ou banheiro compartilhado.",
    resposta: "mito",
    explicacao: "O HIV não é transmitido pelo convívio social. A transmissão acontece por sexo sem camisinha, compartilhamento de seringas, transfusão de sangue contaminado e da mãe para o bebê sem tratamento."
  },
  {
    texto: "Mosquitos podem transmitir o HIV.",
    resposta: "mito",
    explicacao: "O HIV não sobrevive nem se multiplica no mosquito. Picadas de insetos não transmitem o vírus."
  },
  {
    texto: "Só precisa fazer o teste de HIV quem tem sintomas.",
    resposta: "mito",
    explicacao: "Uma pessoa pode viver anos com HIV sem nenhum sintoma. Quem tem vida sexual ativa deve se testar regularmente, e sempre depois de uma situação de risco."
  },
  {
    texto: "O SUS oferece testes rápidos gratuitos de HIV, sífilis e hepatites B e C, com resultado em cerca de 30 minutos.",
    resposta: "verdade",
    explicacao: "Os testes rápidos são gratuitos, sigilosos e estão disponíveis nas UBS e nos Centros de Testagem e Aconselhamento (CTA)."
  },
  {
    texto: "A sífilis tem cura, e o tratamento é gratuito no SUS.",
    resposta: "verdade",
    explicacao: "A sífilis tem cura com penicilina, oferecida gratuitamente pelo SUS. As parcerias sexuais também precisam ser tratadas para evitar a reinfecção."
  },
  {
    texto: "Depois de uma situação de risco, como uma relação sem camisinha, não há nada a fazer além de esperar.",
    resposta: "mito",
    explicacao: "Existe a PEP (Profilaxia Pós-Exposição): medicamentos que reduzem o risco de infecção pelo HIV. Ela deve ser iniciada o quanto antes, em até 72 horas, em um serviço de saúde."
  },
  {
    texto: "A PrEP, quando tomada corretamente, previne a infecção pelo HIV.",
    resposta: "verdade",
    explicacao: "A PrEP (Profilaxia Pré-Exposição) é um medicamento tomado antes da exposição ao vírus. É gratuita pelo SUS. Ela não protege contra outras ISTs, por isso a camisinha continua importante."
  },
  {
    texto: "Uma gestante que vive com HIV pode ter um bebê sem o vírus se fizer o tratamento e o acompanhamento pré-natal.",
    resposta: "verdade",
    explicacao: "Com o tratamento durante a gestação, cuidados no parto e acompanhamento do bebê, a chance de transmissão para a criança cai para menos de 1%."
  }
];
