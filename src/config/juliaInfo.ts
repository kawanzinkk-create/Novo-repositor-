/**
 * INFORMAÇÕES QUE SÓ A JULIA SABE
 *
 * Tudo que está vazio aqui ('' ou []) ainda NÃO aparece no site: no lugar,
 * o site mostra uma frase segura, que não promete nada (ex.: "Me fala seu
 * bairro no WhatsApp que eu confirmo").
 *
 * Quando a Julia responder, é só preencher o campo entre as aspas e publicar.
 * Cada campo tem um exemplo do formato esperado. Nada aqui foi inventado.
 */
export const JULIA_INFO = {
  /**
   * Região em poucas palavras. Aparece na capa, no rodapé e no Google.
   * Exemplo: 'Zona Leste de São Paulo'
   */
  region: '',

  /**
   * Bairros onde ela atende, na ordem em que quer mostrar.
   * Exemplo: ['Penha', 'Vila Matilde', 'Tatuapé']
   * (Para o Google, preencha também serviceNeighborhoods em publicSite.ts.)
   */
  neighborhoods: [] as string[],

  /**
   * Regra da taxa de deslocamento, em uma frase do jeito que ela fala.
   * Exemplo: 'Na Penha e na Vila Matilde não tem taxa. Nos outros bairros é R$ 10.'
   */
  travelFee: '',

  /**
   * Com quanta antecedência a cliente pode remarcar ou cancelar sem problema.
   * Exemplo: '12 horas'
   */
  rescheduleNotice: '',

  /**
   * Tolerância de atraso, em uma frase.
   * Exemplo: 'Se eu me atrasar, aviso no WhatsApp. Se você precisar de mais 15 minutos, tudo bem.'
   */
  lateRule: '',

  /**
   * Em quanto tempo ela costuma responder um pedido, e em que horário.
   * Exemplo: 'em até 2 horas, das 8h às 20h'
   */
  replyTime: '',

  /**
   * Perguntas que dependem só da resposta dela. Pergunta com resposta vazia
   * não aparece no site. Escreva a resposta em uma ou duas frases.
   */
  /**
   * O que a cliente ganha quando indica uma amiga. Vazio = o site só convida
   * a indicar, sem prometer nada. Só preencha depois que a Julia aprovar.
   * Proposta (ainda não aprovada): 'Cada amiga que marcar com o seu nome vale
   * um mimo na sua próxima limpeza, por 30 dias. Na 3ª indicação, sua limpeza
   * sai de graça.'
   */
  referralReward: '',

  extraFaq: [
    { id: 'homem', question: 'Você atende homem?', answer: 'Sim. Um dos vídeos aqui em cima é de um atendimento masculino.' },
    { id: 'gravida', question: 'Grávida pode fazer?', answer: '' },
    { id: 'menor', question: 'Atende menor de idade?', answer: '' },
    { id: 'frequencia', question: 'De quanto em quanto tempo devo fazer?', answer: '' },
  ],
};

/** Lista de bairros em texto corrido: "Penha, Vila Matilde e Tatuapé". */
export function formatNeighborhoodList(list: readonly string[]): string {
  if (list.length === 0) return '';
  if (list.length === 1) return list[0];
  return `${list.slice(0, -1).join(', ')} e ${list[list.length - 1]}`;
}

/** Região para frases curtas. Sem a região preenchida, fica "São Paulo". */
export function regionLabel(): string {
  return JULIA_INFO.region.trim() || 'São Paulo';
}
