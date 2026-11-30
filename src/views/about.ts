import { h } from '../core/dom';
import { sprite } from '../core/sprites';
import { t } from '../app';

const ext = (href: string, text: string) => h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, text);

export function aboutView(root: HTMLElement) {
  document.title = `${t('navAbout')} · Drum Den`;
  root.append(
    h(
      'section',
      { class: 'panel prose about' },
      h('h1', null, sprite('drum', 40), ' ', t('aboutTitle')),
      h('p', { class: 'lead' }, t('aboutLead')),
      h('h2', null, t('aboutStudents')),
      h('ol', { class: 'pixel-list' }, h('li', null, t('aboutS1')), h('li', null, t('aboutS2')), h('li', null, t('aboutS3'))),
      h('h2', null, t('aboutTeachers')),
      h('ol', { class: 'pixel-list' }, h('li', null, t('aboutT1')), h('li', null, t('aboutT2')), h('li', null, t('aboutT3'))),
      h('h2', null, t('aboutPrivacy')),
      h('p', null, t('aboutPrivacyText')),
      h('h2', null, t('aboutCredits')),
      h(
        'ul',
        null,
        h(
          'li',
          null,
          'Drum samples: MuldjordKit by Lars Muldjord, assembled for the FreePats project by Roberto (zenvoid.org), ',
          ext('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0'),
          '. Source: ',
          ext('https://freepats.zenvoid.org/Percussion/acoustic-drum-kit.html', 'freepats.zenvoid.org'),
          '. Changes: selected one-shots, downmixed to mono, trimmed tails, peak-normalised, converted to 16-bit WAV. Drum samples provided by DrumGizmo.org.',
        ),
        h('li', null, 'Music notation: ', ext('https://www.vexflow.com/', 'VexFlow'), ' (MIT) with the Bravura font (SIL OFL).'),
        h('li', null, 'Fonts: Pixelify Sans and Nunito (SIL OFL), self-hosted via Fontsource.'),
        h('li', null, 'QR codes: qrcode-generator by Kazuhiko Arase (MIT).'),
      ),
      h('p', null, ext('https://github.com/Meister182/drums', t('aboutSource')), ' · ', h('a', { href: `${import.meta.env.BASE_URL}legacy/` }, t('navLegacy'))),
    ),
  );
}
