import type { World } from './types';

export const W4: World = {
  id: 'w4',
  level: { en: 'Lower intermediate', pt: 'Pré-intermediário' },
  title: { en: 'Groove Forest', pt: 'Floresta do Groove' },
  blurb: {
    en: 'Swing, 6/8, open hi-hats and ghost notes. Time to groove.',
    pt: 'Swing, 6/8, Chimbal aberto e notas fantasma. Hora de fazer groove.',
  },
  color: '#5e8c61',
  sprite: 'tree',
  lessons: [
    {
      id: 'shuffle-swing',
      icon: 'heart',
      title: { en: 'Shuffle and swing', pt: 'Shuffle e swing' },
      summary: {
        en: 'Triplets with the middle note left out.',
        pt: 'Tercinas sem a nota do meio.',
      },
      body: [
        {
          p: {
            en: 'The **shuffle** feel comes from triplets. Play the first and last note, and skip the middle one.',
            pt: 'O **shuffle** vem das tercinas. Toque a primeira e a última nota e pule a do meio.',
          },
        },
        {
          p: {
            en: 'Count "1 tri let" but only play "1" and "let". It sounds long-short, long-short.',
            pt: 'Conte "1 tri let", mas toque só o "1" e o "let". Soa longo-curto, longo-curto.',
          },
        },
        {
          demo: { sub: 3, bpm: 80, counts: true, tracks: { hh: 'x.x x.x x.x x.x', sn: '... x.. ... x..', bd: 'x.. ... x.. ...' } },
          caption: {
            en: 'A basic shuffle groove.',
            pt: 'Uma levada de shuffle básica.',
          },
        },
        {
          tip: {
            en: 'Hum the full triplet in your head while you play. It keeps the swing even.',
            pt: 'Cante a tercina inteira na cabeça enquanto toca. Isso mantém o swing regular.',
          },
        },
      ],
      exercises: [
        {
          id: 'hihat-shuffle',
          title: { en: 'Hi-hat shuffle', pt: 'Shuffle no Chimbal' },
          info: {
            en: 'Play "1" and "let" of every beat on the hi-hat.',
            pt: 'Toque o "1" e o "let" de cada tempo no Chimbal.',
          },
          sub: 3,
          bpm: 80,
          input: 'one',
          counts: true,
          tracks: { hh: 'x.x x.x x.x x.x' },
        },
        {
          id: 'shuffle-groove',
          title: { en: 'Shuffle groove', pt: 'Levada de shuffle' },
          info: {
            en: 'Add kick on 1 and 3 and snare on 2 and 4 under the shuffle.',
            pt: 'Some Bumbo no 1 e no 3 e Caixa no 2 e no 4 sob o shuffle.',
          },
          sub: 3,
          bpm: 80,
          goal: 110,
          tracks: { hh: 'x.x x.x x.x x.x', sn: '... x.. ... x..', bd: 'x.. ... x.. ...' },
        },
        {
          id: 'jazz-ride',
          title: { en: 'Jazz ride pattern', pt: 'Condução de jazz' },
          info: {
            en: 'Ride on "1, 2 let, 3, 4 let", hi-hat foot on 2 and 4. Add a few light snare and kick notes.',
            pt: 'Condução no "1, 2 let, 3, 4 let", pé do Chimbal no 2 e no 4. Some algumas notas leves de Caixa e Bumbo.',
          },
          sub: 3,
          bpm: 100,
          goal: 130,
          tracks: {
            rd: 'x.. x.x x.. x.x|x.. x.x x.. x.x',
            sn: '... ... ..x ...|... ..x ... ...',
            bd: 'x.. ... ... ...|x.. ... ... ...',
            hf: '... x.. ... x..|... x.. ... x..',
          },
        },
        {
          id: 'half-time-shuffle',
          title: { en: 'Half-time shuffle', pt: 'Shuffle em meio tempo' },
          info: {
            en: 'The snare moves to beat 3 only. It feels slower but the hi-hat keeps rolling.',
            pt: 'A Caixa fica só no tempo 3. Parece mais lento, mas o Chimbal continua rolando.',
          },
          sub: 3,
          bpm: 70,
          goal: 90,
          tracks: { hh: 'x.x x.x x.x x.x', sn: '... ... x.. ...', bd: 'x.. ..x ... ..x' },
        },
      ],
    },
    {
      id: 'compound-time',
      icon: 'metronome',
      title: { en: '6/8 and 12/8', pt: '6/8 e 12/8' },
      summary: {
        en: 'Count in groups of three.',
        pt: 'Conte em grupos de três.',
      },
      body: [
        {
          p: {
            en: 'In **6/8** there are six eighth notes per bar. Count "1 2 3 4 5 6" and feel two big beats.',
            pt: 'No **6/8** há seis colcheias por compasso. Conte "1 2 3 4 5 6" e sinta dois tempos grandes.',
          },
        },
        {
          p: {
            en: '**12/8** has four groups of three. It is the sound of slow blues and ballads.',
            pt: 'O **12/8** tem quatro grupos de três. É o som do blues lento e das baladas.',
          },
        },
        {
          demo: { sig: '6/8', sub: 3, bpm: 50, counts: true, tracks: { hh: 'xxx xxx', sn: '... x..', bd: 'x.. ...' } },
          caption: {
            en: 'A 6/8 groove: kick on 1, snare on 4.',
            pt: 'Uma levada em 6/8: Bumbo no 1, Caixa no 4.',
          },
        },
        {
          tip: {
            en: 'The metronome clicks on 1 and 4 only. Each click is one big beat.',
            pt: 'O metrônomo marca só o 1 e o 4. Cada clique é um tempo grande.',
          },
        },
      ],
      exercises: [
        {
          id: 'six-eight-groove',
          title: { en: '6/8 groove', pt: 'Levada em 6/8' },
          info: {
            en: 'Hi-hat on all six eighths, kick on 1, snare on 4.',
            pt: 'Chimbal nas seis colcheias, Bumbo no 1, Caixa no 4.',
          },
          sig: '6/8',
          sub: 3,
          bpm: 50,
          goal: 65,
          counts: true,
          tracks: { hh: 'xxx xxx|xxx xxx', sn: '... x..|... x..', bd: 'x.. ...|x.. ...' },
        },
        {
          id: 'six-eight-sticking',
          title: { en: '6/8 sticking', pt: 'Baqueamento em 6/8' },
          info: {
            en: 'Alternate hands and accent the first note of each group of three. Each group starts with a new hand.',
            pt: 'Alterne as mãos e acentue a primeira nota de cada grupo de três. Cada grupo começa com uma mão diferente.',
          },
          sig: '6/8',
          sub: 3,
          bpm: 50,
          goal: 70,
          counts: true,
          tracks: { sn: 'Xxx Xxx|Xxx Xxx' },
          stick: 'RLR LRL|RLR LRL',
        },
        {
          id: 'twelve-eight-blues',
          title: { en: '12/8 slow blues', pt: 'Blues lento em 12/8' },
          info: {
            en: 'Hi-hat on all twelve eighths. Kick on 1 and 7, snare on 4 and 10.',
            pt: 'Chimbal nas doze colcheias. Bumbo no 1 e no 7, Caixa no 4 e no 10.',
          },
          sig: '12/8',
          sub: 3,
          bpm: 50,
          goal: 60,
          counts: true,
          tracks: { hh: 'xxx xxx xxx xxx', sn: '... x.. ... x..', bd: 'x.. ... x.. ...' },
        },
        {
          id: 'six-eight-fill',
          title: { en: '6/8 sixteenth fill', pt: 'Virada em semicolcheias no 6/8' },
          info: {
            en: 'One bar of groove, then six sixteenths on the snare and six on the floor tom.',
            pt: 'Um compasso de levada, depois seis semicolcheias na Caixa e seis no Surdo.',
          },
          sig: '6/8',
          sub: 6,
          bpm: 45,
          goal: 60,
          tracks: {
            hh: 'x.x.x. x.x.x.|...... ......',
            sn: '...... x.....|xxxxxx ......',
            ft: '...... ......|...... xxxxxx',
            bd: 'x..... ......|x..... ......',
          },
        },
      ],
    },
    {
      id: 'open-hi-hat',
      icon: 'hihat',
      title: { en: 'Open hi-hat', pt: 'Chimbal aberto' },
      summary: {
        en: 'Lift your foot to make the hi-hat sing.',
        pt: 'Levante o pé para o Chimbal cantar.',
      },
      body: [
        {
          p: {
            en: 'For an **open hi-hat**, lift your foot as you hit. Close it again on the next note.',
            pt: 'Para o **Chimbal aberto**, levante o pé na hora do toque. Feche de novo na nota seguinte.',
          },
        },
        {
          p: {
            en: 'On the staff, an open hi-hat has a small **circle** above the note.',
            pt: 'Na pauta, o Chimbal aberto tem um pequeno **círculo** sobre a nota.',
          },
        },
        {
          demo: {
            sub: 2,
            bpm: 90,
            tracks: { hho: '.x .x .x .x', hh: 'x. x. x. x.', sn: '.. x. .. x.', bd: 'x. x. x. x.' },
          },
          caption: {
            en: 'The disco beat: open hats on every "&".',
            pt: 'A levada disco: Chimbal aberto em todo "e".',
          },
        },
        {
          tip: {
            en: 'Closing the hat exactly on time matters as much as opening it.',
            pt: 'Fechar o Chimbal no tempo certo importa tanto quanto abrir.',
          },
        },
      ],
      exercises: [
        {
          id: 'open-and-of-4',
          title: { en: 'Open on the "&" of 4', pt: 'Aberto no "e" do 4' },
          info: {
            en: 'A rock beat with one open hat at the end of the bar. Close it on beat 1.',
            pt: 'Uma levada de rock com o Chimbal aberto no fim do compasso. Feche no tempo 1.',
          },
          sub: 2,
          bpm: 80,
          counts: true,
          tracks: { hho: '.. .. .. .x', hh: 'xx xx xx x.', sn: '.. x. .. x.', bd: 'x. .. x. ..' },
        },
        {
          id: 'disco-beat',
          title: { en: 'Disco beat', pt: 'Levada disco' },
          info: {
            en: 'Kick on every beat and open hats on every "&". Your foot works hard.',
            pt: 'Bumbo em todos os tempos e Chimbal aberto em todo "e". O pé trabalha bastante.',
          },
          sub: 2,
          bpm: 90,
          goal: 115,
          tracks: { hho: '.x .x .x .x', hh: 'x. x. x. x.', sn: '.. x. .. x.', bd: 'x. x. x. x.' },
        },
        {
          id: 'snare-and-of-4',
          title: { en: 'Snare on the "&" of 4', pt: 'Caixa no "e" do 4' },
          info: {
            en: 'An extra snare joins the open hat on the "&" of 4.',
            pt: 'Uma Caixa extra entra junto com o Chimbal aberto no "e" do 4.',
          },
          sub: 2,
          bpm: 85,
          goal: 105,
          tracks: { hho: '.. .. .. .x', hh: 'xx xx xx x.', sn: '.. x. .. xx', bd: 'x. .. xx ..' },
        },
        {
          id: 'open-2-and-4',
          title: { en: 'Open on the "&" of 2 and 4', pt: 'Aberto no "e" do 2 e do 4' },
          info: {
            en: 'Two open hats per bar. Each one closes on the next beat.',
            pt: 'Duas aberturas de Chimbal por compasso. Cada um fecha no tempo seguinte.',
          },
          sub: 2,
          bpm: 85,
          goal: 105,
          tracks: { hho: '.. .x .. .x', hh: 'xx x. xx x.', sn: '.. x. .. x.', bd: 'x. .. xx ..' },
        },
      ],
      quiz: 'ear',
    },
    {
      id: 'ghost-notes',
      icon: 'ear',
      title: { en: 'Ghost notes', pt: 'Notas fantasma' },
      summary: {
        en: 'Very soft snare notes that add funk.',
        pt: 'Notas muito suaves na Caixa que trazem o funk.',
      },
      body: [
        {
          p: {
            en: 'A **ghost note** is a very soft snare note. You feel it more than you hear it.',
            pt: 'A **nota fantasma** é uma nota bem suave na Caixa. Você sente mais do que ouve.',
          },
        },
        {
          list: [
            { en: '**Accent**: stick high, loud.', pt: '**Acento**: baqueta alta, forte.' },
            { en: '**Tap**: stick low, normal.', pt: '**Toque**: baqueta baixa, normal.' },
            {
              en: '**Ghost**: stick very low, barely touching the drum.',
              pt: '**Fantasma**: baqueta bem baixa, quase sem tocar a pele.',
            },
          ],
        },
        {
          demo: {
            sub: 4,
            bpm: 80,
            tracks: { hh: 'x.x. x.x. x.x. x.x.', sn: '...g X..g .g.. X..g', bd: 'x... ..x. ..x. ....' },
          },
          caption: {
            en: 'A funk groove with ghost notes around the backbeat.',
            pt: 'Uma levada de funk com notas fantasma em volta do backbeat.',
          },
        },
        {
          tip: {
            en: 'The bigger the gap between accent and ghost, the funkier it sounds.',
            pt: 'Quanto maior a diferença entre acento e fantasma, mais funk soa.',
          },
        },
      ],
      exercises: [
        {
          id: 'accent-tap-ghost',
          title: { en: 'Accent, tap, ghost', pt: 'Acento, toque, fantasma' },
          info: {
            en: 'Three volumes on the snare: loud, medium and very soft.',
            pt: 'Três volumes na Caixa: forte, médio e bem suave.',
          },
          sub: 4,
          bpm: 60,
          goal: 80,
          tracks: { sn: 'Xxgg Xxgg Xxgg Xxgg' },
          stick: 'RLRL RLRL RLRL RLRL',
        },
        {
          id: 'ghosts-around-backbeat',
          title: { en: 'Ghosts around the backbeat', pt: 'Fantasmas em volta do backbeat' },
          info: {
            en: 'Left-hand ghosts on the "a" before and the "e" after each accent.',
            pt: 'Fantasmas da esquerda no "a" antes e no "e" depois de cada acento.',
          },
          sub: 4,
          bpm: 70,
          goal: 90,
          tracks: { sn: '...g Xg.. ...g Xg..' },
          stick: '...L RL.. ...L RL..',
        },
        {
          id: 'funk-groove',
          title: { en: 'Funk groove', pt: 'Levada de funk' },
          info: {
            en: 'Hi-hat eighths, a strong backbeat and soft ghosts in between. Keep the ghosts quiet.',
            pt: 'Chimbal em colcheias, backbeat forte e fantasmas suaves no meio. Mantenha os fantasmas baixos.',
          },
          sub: 4,
          bpm: 75,
          goal: 95,
          tracks: { hh: 'x.x. x.x. x.x. x.x.', sn: '...g X..g .g.. X..g', bd: 'x... ..x. ..x. ....' },
        },
        {
          id: 'two-bar-funk',
          title: { en: 'Two-bar funk', pt: 'Funk de dois compassos' },
          info: {
            en: 'The second bar moves the ghosts and kicks around. Stay relaxed.',
            pt: 'O segundo compasso muda os fantasmas e os Bumbos de lugar. Fique relaxado.',
          },
          sub: 4,
          bpm: 80,
          goal: 100,
          tracks: {
            hh: 'x.x. x.x. x.x. x.x.|x.x. x.x. x.x. x.x.',
            sn: '...g X..g .g.. X..g|.g.. X..g ...g X.g.',
            bd: 'x... ..x. ..x. ....|x..x ..x. .x.. ....',
          },
        },
      ],
    },
  ],
};
