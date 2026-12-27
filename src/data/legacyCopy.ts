/**
 * TEXTOS ANTIGOS → TEXTOS NOVOS
 *
 * O serviço e o perfil da Julia ficam salvos no banco de dados. Quando o site
 * foi criado, os textos antigos foram copiados para lá. Para o site mostrar
 * os textos novos sem apagar nada do banco, este arquivo troca, só na hora de
 * mostrar, um texto que ainda está EXATAMENTE igual ao antigo.
 *
 * Se a Julia editar um texto pelo painel, a versão dela é mostrada como está.
 */
import { ABOUT_PROFESSIONAL_CONTENT } from './content';
import { DEFAULT_TREATMENTS } from './treatments';
import { StudioSettings, Treatment } from '../types';

const NEW_PRIMARY = DEFAULT_TREATMENTS[0];

const LEGACY_STEPS: string[] = [
  'Higienização e acolhimento::Retiro maquiagem, protetor e oleosidade com calma, entendendo o que a sua pele está precisando hoje.',
  'Preparo suave dos poros::Uso emoliência para amolecer cravos e impurezas, preparando o rosto para uma limpeza delicada.',
  'Extração cuidadosa::Faço a remoção com paciência, mãos leves e pausas sempre que você quiser respirar.',
  'Alta frequência calmante::Acalma, refresca e protege a pele logo após a limpeza, deixando tudo mais sereno.',
  'Máscara hidratante::O momento de fechar os olhos e sentir o frescor devolvendo maciez, calma e conforto ao rosto.',
  'Finalização e orientação::Protetor solar leve e dicas simples, fáceis de encaixar na sua rotina, para o cuidado durar mais.',
];

const LEGACY_TEXT: Record<string, string> = {
  // Perfil
  'Comecei a atender em casa para caber na rotina de quem quase nunca acha tempo para si. Levo material higienizado, atenção inteira e mãos cuidadosas.':
    ABOUT_PROFESSIONAL_CONTENT.defaultBio,
  'Esteticista Facial': 'Esteticista facial',
  // Serviço
  'Limpeza de Pele Completa': 'Limpeza de pele completa',
  'Cerca de 60 minutos de cuidado calmo, respeitando o jeito e o tempo da sua pele em cada detalhe.':
    NEW_PRIMARY.shortDescription,
  'Quem sente cravos, excesso de brilho ou o rosto opaco e quer voltar a sentir a pele leve e macia sem sair de casa.':
    NEW_PRIMARY.idealFor,
};

LEGACY_STEPS.forEach((oldStep, index) => {
  LEGACY_TEXT[oldStep] = NEW_PRIMARY.steps[index];
});

export function upgradeLegacyText(value: string): string {
  return LEGACY_TEXT[value.trim()] ?? value;
}

export function upgradeSettingsCopy(settings: StudioSettings): StudioSettings {
  return {
    ...settings,
    professionalRole: upgradeLegacyText(settings.professionalRole),
    professionalBio: upgradeLegacyText(settings.professionalBio || ''),
  };
}

export function upgradeTreatmentsCopy(treatments: Treatment[]): Treatment[] {
  return treatments.map((t) => ({
    ...t,
    name: upgradeLegacyText(t.name),
    shortDescription: upgradeLegacyText(t.shortDescription),
    idealFor: upgradeLegacyText(t.idealFor),
    steps: t.steps.map(upgradeLegacyText),
  }));
}
