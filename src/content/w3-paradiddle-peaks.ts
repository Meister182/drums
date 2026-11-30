import type { World } from './types';

export const W3: World = {
  id: 'w3',
  level: { en: 'Novice', pt: 'Básico' },
  title: { en: 'Paradiddle Peaks', pt: 'Picos do Paradiddle' },
  blurb: {
    en: 'Climb through accents, paradiddles, sixteenth grooves and triplets.',
    pt: 'Suba por acentos, paradiddles, levadas em semicolcheias e tercinas.',
  },
  color: '#8e7dbe',
  sprite: 'mountain',
  lessons: [
    {
      id: 'accents',
      icon: 'star',
      title: { en: 'Accents', pt: 'Acentos' },
      summary: {
        en: 'Loud and soft strokes shape your sound.',
        pt: 'Toques fortes e fracos dão forma ao seu som.',
      },
      body: [
        {
          p: {
            en: 'An **accent** is a louder note, marked with **>**. The other notes are soft **taps**.',
            pt: 'O **acento** é uma nota mais forte, marcada com **>**. As outras são toques fracos.',
          },
        },
        {
          list: [
            {
              en: '**Accent**: start the stick high and let it fall.',
              pt: '**Acento**: comece com a baqueta alta e deixe cair.',
            },
            {
              en: '**Tap**: start the stick low, just a few centimetres above the drum.',
              pt: '**Toque fraco**: comece com a baqueta baixa, poucos centímetros acima da pele.',
            },
            {
              en: 'Stop the accent low, so the next tap is ready.',
              pt: 'Pare o acento embaixo, para o próximo toque fraco já estar pronto.',
            },
          ],
        },
        {
          demo: { sub: 2, bpm: 70, counts: true, tracks: { sn: 'Xx Xx Xx Xx' }, stick: 'RL RL RL RL' },
          caption: {
            en: 'Accents on every beat, taps on the "&".',
            pt: 'Acentos em cada tempo, toques fracos no "e".',
          },
        },
        {
          tip: {
            en: 'Stick height controls volume. Do not hit harder, lift higher.',
            pt: 'A altura da baqueta controla o volume. Não bata mais forte, levante mais.',
          },
        },
      ],
      exercises: [
        {
          id: 'accent-each-beat',
          title: { en: 'Accent on every beat', pt: 'Acento em cada tempo' },
          info: {
            en: 'Right hand accents, left hand taps. Keep the taps low.',
            pt: 'A direita acentua, a esquerda faz toques fracos. Mantenha os fracos baixos.',
          },
          sub: 2,
          bpm: 70,
          counts: true,
          tracks: { sn: 'Xx Xx Xx Xx' },
          stick: 'RL RL RL RL',
        },
        {
          id: 'accent-upbeats',
          title: { en: 'Accents on the "&"', pt: 'Acentos no "e"' },
          info: {
            en: 'Now the left hand accents the upbeats.',
            pt: 'Agora a esquerda acentua os contratempos.',
          },
          sub: 2,
          bpm: 70,
          counts: true,
          tracks: { sn: 'xX xX xX xX' },
          stick: 'RL RL RL RL',
        },
        {
          id: 'moving-accent',
          title: { en: 'Moving accent', pt: 'Acento que anda' },
          info: {
            en: 'The accent moves one sixteenth later each beat: 1, e, &, a.',
            pt: 'O acento anda uma semicolcheia a cada tempo: 1, e, &, a.',
          },
          sub: 4,
          bpm: 60,
          counts: true,
          tracks: { sn: 'Xxxx xXxx xxXx xxxX' },
          stick: 'RLRL RLRL RLRL RLRL',
        },
        {
          id: 'accent-3-3-2',
          title: { en: '3-3-2 accents', pt: 'Acentos 3-3-2' },
          info: {
            en: 'Group the sixteenths as 3 + 3 + 2, twice per bar. Accent the first note of each group.',
            pt: 'Agrupe as semicolcheias em 3 + 3 + 2, duas vezes por compasso. Acentue a primeira de cada grupo.',
          },
          sub: 4,
          bpm: 70,
          goal: 90,
          tracks: { sn: 'XxxX xxXx XxxX xxXx' },
          stick: 'RLRL RLRL RLRL RLRL',
        },
        {
          id: 'accented-singles-fast',
          title: { en: 'Faster accented singles', pt: 'Simples acentuados mais rápidos' },
          info: {
            en: 'Accent each beat at a higher tempo. Keep the taps quiet and relaxed.',
            pt: 'Acentue cada tempo num andamento maior. Mantenha os fracos suaves e relaxados.',
          },
          sub: 4,
          bpm: 90,
          goal: 110,
          tracks: { sn: 'Xxxx Xxxx Xxxx Xxxx' },
          stick: 'RLRL RLRL RLRL RLRL',
        },
      ],
    },
    {
      id: 'paradiddles',
      icon: 'sticks',
      title: { en: 'Paradiddles', pt: 'Paradiddles' },
      summary: {
        en: 'Singles and doubles in one rudiment: RLRR LRLL.',
        pt: 'Simples e duplos em um só rudimento: RLRR LRLL.',
      },
      body: [
        {
          p: {
            en: 'The **single paradiddle** is R L R R, L R L L. Two singles, then a double.',
            pt: 'O **paradiddle simples** é R L R R, L R L L. Dois toques simples e um duplo.',
          },
        },
        {
          p: {
            en: 'The double at the end makes the lead hand switch. Accent the first note of each group.',
            pt: 'O duplo no final troca a mão que começa. Acentue a primeira nota de cada grupo.',
          },
        },
        {
          demo: { sub: 4, bpm: 70, tracks: { sn: 'Xxxx Xxxx Xxxx Xxxx' }, stick: 'RLRR LRLL RLRR LRLL' },
          caption: {
            en: 'Accented paradiddles in sixteenths.',
            pt: 'Paradiddles acentuados em semicolcheias.',
          },
        },
        {
          tip: {
            en: 'Say it out loud: "pa-ra-di-ddle". The word matches the sticking.',
            pt: 'Fale em voz alta: "pa-ra-di-ddle". A palavra segue o baqueamento.',
          },
        },
      ],
      exercises: [
        {
          id: 'eighth-paradiddles',
          title: { en: 'Paradiddles in eighths', pt: 'Paradiddles em colcheias' },
          info: {
            en: 'Slow and even. Watch the switch after each double.',
            pt: 'Lento e uniforme. Atenção à troca depois de cada duplo.',
          },
          sub: 2,
          bpm: 70,
          counts: true,
          tracks: { sn: 'xx xx xx xx' },
          stick: 'RL RR LR LL',
        },
        {
          id: 'sixteenth-paradiddles',
          title: { en: 'Paradiddles in sixteenths', pt: 'Paradiddles em semicolcheias' },
          info: {
            en: 'One paradiddle per beat. Keep all notes the same volume.',
            pt: 'Um paradiddle por tempo. Todas as notas com o mesmo volume.',
          },
          sub: 4,
          bpm: 60,
          goal: 90,
          tracks: { sn: 'xxxx xxxx xxxx xxxx' },
          stick: 'RLRR LRLL RLRR LRLL',
        },
        {
          id: 'accented-paradiddles',
          title: { en: 'Accented paradiddles', pt: 'Paradiddles acentuados' },
          info: {
            en: 'Accent the first note of each beat. The rest are low taps.',
            pt: 'Acentue a primeira nota de cada tempo. O resto são toques fracos.',
          },
          sub: 4,
          bpm: 70,
          goal: 95,
          tracks: { sn: 'Xxxx Xxxx Xxxx Xxxx' },
          stick: 'RLRR LRLL RLRR LRLL',
        },
        {
          id: 'paradiddle-floor-tom',
          title: { en: 'Accents on the floor tom', pt: 'Acentos no Surdo' },
          info: {
            en: 'Right-hand accents move to the floor tom. Left-hand accents stay on the snare.',
            pt: 'Os acentos da direita vão para o Surdo. Os da esquerda ficam na Caixa.',
          },
          sub: 4,
          bpm: 70,
          tracks: { sn: '.xxx Xxxx .xxx Xxxx', ft: 'X... .... X... ....' },
          stick: 'RLRR LRLL RLRR LRLL',
        },
        {
          id: 'paradiddle-groove',
          title: { en: 'Paradiddle groove', pt: 'Levada de paradiddle' },
          info: {
            en: 'Right hand on the hi-hat, left hand on the snare. Accent the snare on 2 and 4, the other snare notes are ghosts.',
            pt: 'Direita no Chimbal, esquerda na Caixa. Acentue a Caixa no 2 e no 4, as outras são notas fantasma.',
          },
          sub: 4,
          bpm: 70,
          goal: 90,
          tracks: { hh: 'x.xx .x.. x.xx .x..', sn: '.g.. X.gg .g.. X.gg' },
          stick: 'RLRR LRLL RLRR LRLL',
        },
        {
          id: 'paradiddle-with-kick',
          title: { en: 'Paradiddles with kick', pt: 'Paradiddles com Bumbo' },
          info: {
            en: 'Add the bass drum on 1 and 3, together with the right hand. Your hands are graded.',
            pt: 'Some o Bumbo no 1 e no 3, junto com a mão direita. As mãos são avaliadas.',
          },
          sub: 4,
          bpm: 70,
          goal: 90,
          tracks: { sn: 'Xxxx Xxxx Xxxx Xxxx', bd: 'x... .... x... ....' },
          stick: 'RLRR LRLL RLRR LRLL',
        },
      ],
    },
    {
      id: 'sixteenth-grooves',
      icon: 'hihat',
      title: { en: 'Sixteenth grooves', pt: 'Levadas em semicolcheias' },
      summary: {
        en: 'Busy hi-hats and kicks between the beats.',
        pt: 'Chimbal agitado e Bumbo entre os tempos.',
      },
      body: [
        {
          p: {
            en: 'Sixteenth notes bring energy to a groove. You can play them on the hi-hat or with the kick.',
            pt: 'Semicolcheias dão energia à levada. Você pode tocá-las no Chimbal ou no Bumbo.',
          },
        },
        {
          list: [
            {
              en: '**One hand**: the right hand plays all sixteenths. Good for slow tempos.',
              pt: '**Uma mão**: a direita toca todas as semicolcheias. Bom para andamentos lentos.',
            },
            {
              en: '**Two hands**: both hands alternate on the hi-hat. The right hand moves to the snare on 2 and 4.',
              pt: '**Duas mãos**: as duas mãos alternam no Chimbal. A direita vai para a Caixa no 2 e no 4.',
            },
          ],
        },
        {
          demo: {
            sub: 4,
            bpm: 75,
            counts: true,
            tracks: { hh: 'x.x. x.x. x.x. x.x.', sn: '.... x... .... x...', bd: 'x... ...x x... ....' },
          },
          caption: {
            en: 'A kick on the "a" of 2 leads into beat 3.',
            pt: 'Um Bumbo no "a" do 2 leva para o tempo 3.',
          },
        },
        {
          tip: {
            en: 'Count the sixteenths out loud before you play a new kick pattern.',
            pt: 'Conte as semicolcheias em voz alta antes de tocar um novo desenho de Bumbo.',
          },
        },
      ],
      exercises: [
        {
          id: 'one-hand-sixteenths',
          title: { en: 'One-hand sixteenths', pt: 'Semicolcheias com uma mão' },
          info: {
            en: 'Right hand plays all sixteenths on the hi-hat. Left hand plays the backbeat.',
            pt: 'A direita toca todas as semicolcheias no Chimbal. A esquerda faz o backbeat.',
          },
          sub: 4,
          bpm: 60,
          goal: 75,
          counts: true,
          tracks: { hh: 'xxxx xxxx xxxx xxxx', sn: '.... x... .... x...', bd: 'x... .... x... ....' },
        },
        {
          id: 'two-hand-sixteenths',
          title: { en: 'Two-hand sixteenths', pt: 'Semicolcheias com duas mãos' },
          info: {
            en: 'Alternate hands on the hi-hat. On 2 and 4 the right hand plays the snare instead.',
            pt: 'Alterne as mãos no Chimbal. No 2 e no 4 a direita toca a Caixa.',
          },
          sub: 4,
          bpm: 70,
          goal: 95,
          input: 'kit',
          tracks: { hh: 'xxxx .xxx xxxx .xxx', sn: '.... x... .... x...', bd: 'x... .... x... ....' },
          stick: 'RLRL RLRL RLRL RLRL',
        },
        {
          id: 'kick-a-of-2',
          title: { en: 'Kick on the "a" of 2', pt: 'Bumbo no "a" do 2' },
          info: {
            en: 'The kick lands just before beat 3. Count "2 e & a".',
            pt: 'O Bumbo cai logo antes do tempo 3. Conte "2 e & a".',
          },
          sub: 4,
          bpm: 75,
          counts: true,
          tracks: { hh: 'x.x. x.x. x.x. x.x.', sn: '.... x... .... x...', bd: 'x... ...x x... ....' },
        },
        {
          id: 'kick-e-of-3',
          title: { en: 'Kick on the "e" of 3', pt: 'Bumbo no "e" do 3' },
          info: {
            en: 'Two quick kicks on 3 and its "e". Keep the hi-hat steady over them.',
            pt: 'Dois Bumbos rápidos no 3 e no seu "e". Mantenha o Chimbal firme por cima.',
          },
          sub: 4,
          bpm: 75,
          counts: true,
          tracks: { hh: 'x.x. x.x. x.x. x.x.', sn: '.... x... .... x...', bd: 'x... .... xx.. ....' },
        },
        {
          id: 'two-bar-groove',
          title: { en: 'Two-bar groove', pt: 'Levada de dois compassos' },
          info: {
            en: 'Different kicks in each bar. Hands stay the same.',
            pt: 'Bumbos diferentes em cada compasso. As mãos ficam iguais.',
          },
          sub: 4,
          bpm: 80,
          goal: 95,
          tracks: {
            hh: 'x.x. x.x. x.x. x.x.|x.x. x.x. x.x. x.x.',
            sn: '.... x... .... x...|.... x... .... x...',
            bd: 'x... ...x x.x. ....|x.x. ...x ..x. ....',
          },
        },
      ],
    },
    {
      id: 'triplets',
      icon: 'note',
      title: { en: 'Triplets', pt: 'Tercinas' },
      summary: {
        en: 'Three notes per beat: "1 tri let".',
        pt: 'Três notas por tempo: "1 tri let".',
      },
      body: [
        {
          p: {
            en: 'An **eighth-note triplet** fits three notes into one beat. Count "1 tri let, 2 tri let".',
            pt: 'A **tercina** de colcheia coloca três notas em um tempo. Conte "1 tri let, 2 tri let".',
          },
        },
        {
          p: {
            en: 'With alternating hands, the lead hand switches every beat: R L R, L R L.',
            pt: 'Com mãos alternadas, a mão que começa troca a cada tempo: R L R, L R L.',
          },
        },
        {
          demo: { sub: 3, bpm: 60, counts: true, tracks: { sn: 'xxx xxx xxx xxx' }, stick: 'RLR LRL RLR LRL' },
          caption: {
            en: 'Triplets on the snare, hand to hand.',
            pt: 'Tercinas na Caixa, mão a mão.',
          },
        },
        {
          tip: {
            en: 'Triplets roll, they do not gallop. Keep all three notes evenly spaced.',
            pt: 'Tercinas rolam, não galopam. Mantenha as três notas igualmente espaçadas.',
          },
        },
      ],
      exercises: [
        {
          id: 'triplet-singles',
          title: { en: 'Triplet singles', pt: 'Tercinas alternadas' },
          info: {
            en: 'Three even notes per beat. Notice how the lead hand switches.',
            pt: 'Três notas iguais por tempo. Perceba como a mão que começa troca.',
          },
          sub: 3,
          bpm: 60,
          counts: true,
          tracks: { sn: 'xxx xxx xxx xxx' },
          stick: 'RLR LRL RLR LRL',
        },
        {
          id: 'quarters-and-triplets',
          title: { en: 'Quarters and triplets', pt: 'Semínimas e tercinas' },
          info: {
            en: 'Switch between one note and three notes per beat.',
            pt: 'Alterne entre uma nota e três notas por tempo.',
          },
          sub: 3,
          bpm: 60,
          counts: true,
          tracks: { sn: 'x.. xxx x.. xxx' },
          stick: 'R.. RLR R.. RLR',
        },
        {
          id: 'accented-triplets',
          title: { en: 'Accented triplets', pt: 'Tercinas acentuadas' },
          info: {
            en: 'Accent the first note of each beat. The accent switches hands too.',
            pt: 'Acentue a primeira nota de cada tempo. O acento também troca de mão.',
          },
          sub: 3,
          bpm: 70,
          goal: 90,
          tracks: { sn: 'Xxx Xxx Xxx Xxx' },
          stick: 'RLR LRL RLR LRL',
        },
        {
          id: 'triplet-tom-fill',
          title: { en: 'Triplet fill around the toms', pt: 'Virada de tercinas pelos tons' },
          info: {
            en: 'One bar of beat, then one triplet on each drum from snare to floor tom.',
            pt: 'Um compasso de levada, depois uma tercina em cada tambor, da Caixa ao Surdo.',
          },
          sub: 3,
          bpm: 70,
          goal: 85,
          tracks: {
            hh: 'x.. x.. x.. x..|... ... ... ...',
            t1: '... ... ... ...|... xxx ... ...',
            sn: '... x.. ... x..|xxx ... ... ...',
            t2: '... ... ... ...|... ... xxx ...',
            ft: '... ... ... ...|... ... ... xxx',
            bd: 'x.. ... x.. ...|... ... ... ...',
          },
        },
      ],
      quiz: 'ear',
    },
  ],
};
