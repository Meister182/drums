import type { World } from './types';

export const W2: World = {
  id: 'w2',
  level: { en: 'Beginner', pt: 'Iniciante' },
  title: { en: 'Rock Town', pt: 'Cidade do Rock' },
  blurb: {
    en: 'Build your first rock beat, learn sixteenths and play your first fill.',
    pt: 'Monte sua primeira levada de rock, aprenda semicolcheias e toque sua primeira virada.',
  },
  color: '#e07a5f',
  sprite: 'tree',
  lessons: [
    {
      id: 'first-beat',
      icon: 'hihat',
      title: { en: 'Your first beat', pt: 'Sua primeira levada' },
      summary: {
        en: 'Build the basic rock beat one limb at a time.',
        pt: 'Monte a levada básica de rock um membro de cada vez.',
      },
      body: [
        {
          p: {
            en: 'The rock beat has three parts: **hi-hat** eighths, **snare** on 2 and 4, and **bass drum** on 1 and 3.',
            pt: 'A levada de rock tem três partes: colcheias no **Chimbal**, **Caixa** no 2 e no 4, e **Bumbo** no 1 e no 3.',
          },
        },
        {
          p: {
            en: 'We add one part at a time. Only move on when the last step feels easy.',
            pt: 'Vamos somar uma parte de cada vez. Só avance quando o passo anterior estiver fácil.',
          },
        },
        {
          demo: {
            sub: 2,
            bpm: 80,
            counts: true,
            tracks: { hh: 'xx xx xx xx', sn: '.. x. .. x.', bd: 'x. .. x. ..' },
          },
          caption: {
            en: 'The full rock beat.',
            pt: 'A levada de rock completa.',
          },
        },
        {
          tip: {
            en: 'The snare on 2 and 4 is the **backbeat**. Make it strong and steady.',
            pt: 'A Caixa no 2 e no 4 é o **backbeat**. Toque forte e firme.',
          },
        },
      ],
      exercises: [
        {
          id: 'hihat-eighths',
          title: { en: 'Hi-hat eighths', pt: 'Colcheias no Chimbal' },
          info: {
            en: 'Right hand plays eighths on the closed hi-hat. Count "1 & 2 &".',
            pt: 'A mão direita toca colcheias no Chimbal fechado. Conte "1 e 2 e".',
          },
          sub: 2,
          bpm: 70,
          input: 'kit',
          counts: true,
          tracks: { hh: 'xx xx xx xx' },
        },
        {
          id: 'hihat-and-snare',
          title: { en: 'Add the snare', pt: 'Some a Caixa' },
          info: {
            en: 'Keep the hi-hat going and add the snare on 2 and 4.',
            pt: 'Mantenha o Chimbal e some a Caixa no 2 e no 4.',
          },
          sub: 2,
          bpm: 70,
          input: 'kit',
          counts: true,
          tracks: { hh: 'xx xx xx xx', sn: '.. x. .. x.' },
        },
        {
          id: 'hihat-and-kick',
          title: { en: 'Add the kick', pt: 'Some o Bumbo' },
          info: {
            en: 'Now hi-hat with bass drum on 1 and 3. Hand and foot land together.',
            pt: 'Agora Chimbal com Bumbo no 1 e no 3. Mão e pé caem juntos.',
          },
          sub: 2,
          bpm: 70,
          input: 'kit',
          counts: true,
          tracks: { hh: 'xx xx xx xx', bd: 'x. .. x. ..' },
        },
        {
          id: 'full-beat',
          title: { en: 'The full beat', pt: 'A levada completa' },
          info: {
            en: 'All three together. Listen for a steady hi-hat on top.',
            pt: 'Os três juntos. Busque um Chimbal firme por cima.',
          },
          sub: 2,
          bpm: 70,
          goal: 90,
          input: 'kit',
          counts: true,
          tracks: { hh: 'xx xx xx xx', sn: '.. x. .. x.', bd: 'x. .. x. ..' },
        },
        {
          id: 'quarter-hat-beat',
          title: { en: 'Quarter-note hi-hat', pt: 'Chimbal em semínimas' },
          info: {
            en: 'A calmer version: hi-hat on every beat only. Great for slow songs.',
            pt: 'Uma versão mais calma: Chimbal só nos tempos. Ótima para músicas lentas.',
          },
          sub: 1,
          bpm: 80,
          input: 'kit',
          counts: true,
          tracks: { hh: 'xxxx', sn: '.x.x', bd: 'x.x.' },
        },
      ],
    },
    {
      id: 'kick-variations',
      icon: 'kick',
      title: { en: 'Kick variations', pt: 'Variações de Bumbo' },
      summary: {
        en: 'Move the bass drum to make the beat groove.',
        pt: 'Mova o Bumbo para a levada ganhar balanço.',
      },
      body: [
        {
          p: {
            en: 'Hands stay the same, the **bass drum** moves. A kick on an "&" makes the beat bounce.',
            pt: 'As mãos ficam iguais, o **Bumbo** muda. Um Bumbo no "e" faz a levada balançar.',
          },
        },
        {
          demo: {
            sub: 2,
            bpm: 80,
            counts: true,
            tracks: { hh: 'xx xx xx xx', sn: '.. x. .. x.', bd: 'x. .. xx ..' },
          },
          caption: {
            en: 'Kick on 1, 3 and the "&" of 3.',
            pt: 'Bumbo no 1, no 3 e no "e" do 3.',
          },
        },
        {
          tip: {
            en: 'If the kick pulls your hands off, play just hi-hat and kick first.',
            pt: 'Se o Bumbo atrapalhar as mãos, toque primeiro só Chimbal e Bumbo.',
          },
        },
      ],
      exercises: [
        {
          id: 'kick-and-of-3',
          title: { en: 'Kick on the "&" of 3', pt: 'Bumbo no "e" do 3' },
          info: {
            en: 'Two kicks in a row on 3 and its "&".',
            pt: 'Dois Bumbos seguidos no 3 e no seu "e".',
          },
          sub: 2,
          bpm: 75,
          counts: true,
          tracks: { hh: 'xx xx xx xx', sn: '.. x. .. x.', bd: 'x. .. xx ..' },
        },
        {
          id: 'kick-and-of-2',
          title: { en: 'Kick on the "&" of 2', pt: 'Bumbo no "e" do 2' },
          info: {
            en: 'The kick sneaks in just after the snare on 2.',
            pt: 'O Bumbo entra logo depois da Caixa no 2.',
          },
          sub: 2,
          bpm: 75,
          counts: true,
          tracks: { hh: 'xx xx xx xx', sn: '.. x. .. x.', bd: 'x. .x x. ..' },
        },
        {
          id: 'kick-on-1-and',
          title: { en: 'Kick on 1 and "&"', pt: 'Bumbo no 1 e no "e"' },
          info: {
            en: 'Two quick kicks to start the bar, then one on 3.',
            pt: 'Dois Bumbos rápidos no início do compasso e um no 3.',
          },
          sub: 2,
          bpm: 75,
          counts: true,
          tracks: { hh: 'xx xx xx xx', sn: '.. x. .. x.', bd: 'xx .. x. ..' },
        },
        {
          id: 'kick-and-of-4',
          title: { en: 'Kick on the "&" of 4', pt: 'Bumbo no "e" do 4' },
          info: {
            en: 'The last kick pushes into the next bar.',
            pt: 'O último Bumbo empurra para o próximo compasso.',
          },
          sub: 2,
          bpm: 75,
          counts: true,
          tracks: { hh: 'xx xx xx xx', sn: '.. x. .. x.', bd: 'x. .. x. .x' },
        },
        {
          id: 'kick-phrase',
          title: { en: 'Two-bar kick phrase', pt: 'Frase de Bumbo em dois compassos' },
          info: {
            en: 'Two different kick patterns, one per bar. Read ahead to the second bar.',
            pt: 'Dois desenhos de Bumbo, um por compasso. Leia o segundo compasso antes de chegar nele.',
          },
          sub: 2,
          bpm: 75,
          goal: 95,
          counts: true,
          tracks: {
            hh: 'xx xx xx xx|xx xx xx xx',
            sn: '.. x. .. x.|.. x. .. x.',
            bd: 'x. .. xx ..|x. .x x. .x',
          },
        },
      ],
    },
    {
      id: 'sixteenth-notes',
      icon: 'note',
      title: { en: 'Sixteenth notes', pt: 'Semicolcheias' },
      summary: {
        en: 'Four notes per beat: count "1 e & a".',
        pt: 'Quatro notas por tempo: conte "1 e & a".',
      },
      body: [
        {
          p: {
            en: 'A **sixteenth note** is a quarter of a beat. Four of them fit in one beat.',
            pt: 'A **semicolcheia** vale um quarto de tempo. Quatro delas cabem em um tempo.',
          },
        },
        {
          p: {
            en: 'Count "1 e & a, 2 e & a". The "&" is still exactly halfway through the beat.',
            pt: 'Conte "1 e & a, 2 e & a". O "&" continua exatamente no meio do tempo.',
          },
        },
        { widget: 'counting' },
        {
          demo: { sub: 4, bpm: 60, counts: true, tracks: { sn: 'x.xx x.xx xxx. xxx.' } },
          caption: {
            en: 'Two gallops, then two reverse gallops.',
            pt: 'Dois galopes, depois dois galopes invertidos.',
          },
        },
        {
          tip: {
            en: 'Start slowly. Sixteenths at 60 BPM are already quite busy.',
            pt: 'Comece devagar. Semicolcheias a 60 BPM já são bem movimentadas.',
          },
        },
      ],
      exercises: [
        {
          id: 'sixteenth-singles',
          title: { en: 'Sixteenth singles', pt: 'Semicolcheias alternadas' },
          info: {
            en: 'Four even notes per beat, hand to hand.',
            pt: 'Quatro notas iguais por tempo, mão a mão.',
          },
          sub: 4,
          bpm: 60,
          counts: true,
          tracks: { sn: 'xxxx xxxx xxxx xxxx' },
          stick: 'RLRL RLRL RLRL RLRL',
        },
        {
          id: 'gallop',
          title: { en: 'The gallop', pt: 'O galope' },
          info: {
            en: 'An eighth and two sixteenths: "1 & a". It sounds like a horse.',
            pt: 'Uma colcheia e duas semicolcheias: "1 & a". Soa como um cavalo.',
          },
          sub: 4,
          bpm: 60,
          input: 'one',
          counts: true,
          tracks: { sn: 'x.xx x.xx x.xx x.xx' },
        },
        {
          id: 'reverse-gallop',
          title: { en: 'Reverse gallop', pt: 'Galope invertido' },
          info: {
            en: 'Two sixteenths and an eighth: "1 e &".',
            pt: 'Duas semicolcheias e uma colcheia: "1 e &".',
          },
          sub: 4,
          bpm: 60,
          input: 'one',
          counts: true,
          tracks: { sn: 'xxx. xxx. xxx. xxx.' },
        },
        {
          id: 'sixteenth-reading',
          title: { en: 'Mixed reading', pt: 'Leitura misturada' },
          info: {
            en: 'Sixteenths, gallops and eighths in two bars. Count every "e" and "a".',
            pt: 'Semicolcheias, galopes e colcheias em dois compassos. Conte cada "e" e "a".',
          },
          sub: 4,
          bpm: 60,
          input: 'one',
          counts: true,
          tracks: { sn: 'xxxx x.x. x.xx xxx.|x.xx xxx. xxxx x...' },
        },
        {
          id: 'hihat-snare-split',
          title: { en: 'Hi-hat and snare split', pt: 'Chimbal e Caixa divididos' },
          info: {
            en: 'Right hand on the hi-hat, left hand on the snare, always alternating.',
            pt: 'Mão direita no Chimbal, mão esquerda na Caixa, sempre alternando.',
          },
          sub: 4,
          bpm: 60,
          goal: 80,
          tracks: { hh: 'x.x. x.x. x.x. x.x.', sn: '.x.x .x.x .x.x .x.x' },
          stick: 'RLRL RLRL RLRL RLRL',
        },
      ],
    },
    {
      id: 'double-strokes',
      icon: 'sticks',
      title: { en: 'Double strokes', pt: 'Toques duplos' },
      summary: {
        en: 'Two even strokes per hand: RRLL.',
        pt: 'Dois toques iguais em cada mão: RRLL.',
      },
      body: [
        {
          p: {
            en: 'The **double stroke** is two notes per hand: R R L L. Both notes should sound equal.',
            pt: 'O **toque duplo** são duas notas por mão: R R L L (direita, direita, esquerda, esquerda). As duas notas devem soar iguais.',
          },
        },
        {
          p: {
            en: 'Use the **rebound**. Throw the stick down and let it bounce into the second note.',
            pt: 'Use o **rebote**. Jogue a baqueta e deixe ela quicar para a segunda nota.',
          },
        },
        {
          demo: { sub: 4, bpm: 60, counts: true, tracks: { sn: 'xxxx xxxx xxxx xxxx' }, stick: 'RRLL RRLL RRLL RRLL' },
          caption: {
            en: 'Doubles in sixteenths.',
            pt: 'Toques duplos em semicolcheias.',
          },
        },
        {
          tip: {
            en: 'The second note is often weaker. Give it a little help from your fingers.',
            pt: 'A segunda nota costuma sair mais fraca. Ajude um pouco com os dedos.',
          },
        },
      ],
      exercises: [
        {
          id: 'eighth-doubles',
          title: { en: 'Doubles in eighths', pt: 'Toques duplos em colcheias' },
          info: {
            en: 'Two notes with each hand. Make both notes the same volume.',
            pt: 'Duas notas em cada mão. As duas com o mesmo volume.',
          },
          sub: 2,
          bpm: 70,
          counts: true,
          tracks: { sn: 'xx xx xx xx' },
          stick: 'RR LL RR LL',
        },
        {
          id: 'sixteenth-doubles',
          title: { en: 'Doubles in sixteenths', pt: 'Toques duplos em semicolcheias' },
          info: {
            en: 'Same motion, twice as fast. Stay loose and use the bounce.',
            pt: 'O mesmo movimento, duas vezes mais rápido. Fique solto e use o rebote.',
          },
          sub: 4,
          bpm: 60,
          goal: 80,
          counts: true,
          tracks: { sn: 'xxxx xxxx xxxx xxxx' },
          stick: 'RRLL RRLL RRLL RRLL',
        },
        {
          id: 'left-lead-doubles',
          title: { en: 'Left-lead doubles', pt: 'Toques duplos começando com a esquerda' },
          info: {
            en: 'Start with the left hand: L L R R.',
            pt: 'Comece com a mão esquerda: L L R R.',
          },
          sub: 4,
          bpm: 60,
          goal: 80,
          tracks: { sn: 'xxxx xxxx xxxx xxxx' },
          stick: 'LLRR LLRR LLRR LLRR',
        },
        {
          id: 'singles-to-doubles',
          title: { en: 'Singles to doubles', pt: 'De simples para duplos' },
          info: {
            en: 'Two beats of singles, then two beats of doubles. Keep the flow even.',
            pt: 'Dois tempos de toques simples, depois dois de duplos. Mantenha o fluxo igual.',
          },
          sub: 4,
          bpm: 65,
          tracks: { sn: 'xxxx xxxx xxxx xxxx' },
          stick: 'RLRL RLRL RRLL RRLL',
        },
        {
          id: 'hihat-snare-doubles',
          title: { en: 'Doubles on hi-hat and snare', pt: 'Duplos no Chimbal e na Caixa' },
          info: {
            en: 'Right-hand doubles on the hi-hat, left-hand doubles on the snare.',
            pt: 'Duplos da direita no Chimbal, duplos da esquerda na Caixa.',
          },
          sub: 4,
          bpm: 60,
          goal: 80,
          tracks: { hh: 'xx.. xx.. xx.. xx..', sn: '..xx ..xx ..xx ..xx' },
          stick: 'RRLL RRLL RRLL RRLL',
        },
      ],
    },
    {
      id: 'first-fill',
      icon: 'tom',
      title: { en: 'Your first fill', pt: 'Sua primeira virada' },
      summary: {
        en: 'Three bars of beat and one bar of fill.',
        pt: 'Três compassos de levada e um de virada.',
      },
      body: [
        {
          p: {
            en: 'A **fill** is a short break from the beat. It tells the band a new section is coming.',
            pt: 'A **virada** é uma quebra curta na levada. Ela avisa a banda que uma nova parte vai começar.',
          },
        },
        {
          p: {
            en: 'A common phrase is three bars of beat plus one bar of fill. Start with a **crash** and kick on beat 1.',
            pt: 'Uma frase comum é três compassos de levada mais um de virada. Comece com **Prato de ataque** e Bumbo no tempo 1.',
          },
        },
        {
          demo: {
            sub: 2,
            bpm: 80,
            counts: true,
            tracks: {
              t1: '.. xx .. ..',
              sn: 'xx .. .. ..',
              t2: '.. .. xx ..',
              ft: '.. .. .. xx',
            },
          },
          caption: {
            en: 'A fill that travels down the toms.',
            pt: 'Uma virada que desce pelos tons.',
          },
        },
        {
          tip: {
            en: 'Never slow down for the fill. Come back to beat 1 right on time.',
            pt: 'Nunca atrase na virada. Caia no tempo 1 na hora certa.',
          },
        },
      ],
      exercises: [
        {
          id: 'quarter-fill',
          title: { en: 'Quarter-note fill', pt: 'Virada em semínimas' },
          info: {
            en: 'Three bars of beat, then four snare notes.',
            pt: 'Três compassos de levada, depois quatro notas na Caixa.',
          },
          sub: 2,
          bpm: 70,
          counts: true,
          tracks: {
            cr: 'x. .. .. ..|.. .. .. ..|.. .. .. ..|.. .. .. ..',
            hh: '.x xx xx xx|xx xx xx xx|xx xx xx xx|.. .. .. ..',
            sn: '.. x. .. x.|.. x. .. x.|.. x. .. x.|x. x. x. x.',
            bd: 'x. .. x. ..|x. .. x. ..|x. .. x. ..|.. .. .. ..',
          },
        },
        {
          id: 'eighth-fill',
          title: { en: 'Eighth-note fill', pt: 'Virada em colcheias' },
          info: {
            en: 'Same phrase, now eight snare notes in the fill bar.',
            pt: 'A mesma frase, agora com oito notas na Caixa na virada.',
          },
          sub: 2,
          bpm: 70,
          counts: true,
          tracks: {
            cr: 'x. .. .. ..|.. .. .. ..|.. .. .. ..|.. .. .. ..',
            hh: '.x xx xx xx|xx xx xx xx|xx xx xx xx|.. .. .. ..',
            sn: '.. x. .. x.|.. x. .. x.|.. x. .. x.|xx xx xx xx',
            bd: 'x. .. x. ..|x. .. x. ..|x. .. x. ..|.. .. .. ..',
          },
        },
        {
          id: 'tom-fill',
          title: { en: 'Around the toms', pt: 'Pelos tons' },
          info: {
            en: 'Two eighths on each drum: snare, high tom, mid tom, floor tom.',
            pt: 'Duas colcheias em cada tambor: Caixa, tom agudo, tom médio, Surdo.',
          },
          sub: 2,
          bpm: 70,
          goal: 90,
          tracks: {
            cr: 'x. .. .. ..|.. .. .. ..|.. .. .. ..|.. .. .. ..',
            hh: '.x xx xx xx|xx xx xx xx|xx xx xx xx|.. .. .. ..',
            t1: '.. .. .. ..|.. .. .. ..|.. .. .. ..|.. xx .. ..',
            sn: '.. x. .. x.|.. x. .. x.|.. x. .. x.|xx .. .. ..',
            t2: '.. .. .. ..|.. .. .. ..|.. .. .. ..|.. .. xx ..',
            ft: '.. .. .. ..|.. .. .. ..|.. .. .. ..|.. .. .. xx',
            bd: 'x. .. x. ..|x. .. x. ..|x. .. x. ..|.. .. .. ..',
          },
        },
        {
          id: 'sixteenth-fill',
          title: { en: 'Sixteenth fill on 3 and 4', pt: 'Virada em semicolcheias no 3 e 4' },
          info: {
            en: 'Keep the beat for half of the last bar, then eight fast snare notes.',
            pt: 'Mantenha a levada na metade do último compasso, depois oito notas rápidas na Caixa.',
          },
          sub: 4,
          bpm: 70,
          goal: 85,
          tracks: {
            cr: 'x... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ....',
            hh: '..x. x.x. x.x. x.x.|x.x. x.x. x.x. x.x.|x.x. x.x. x.x. x.x.|x.x. x.x. .... ....',
            sn: '.... x... .... x...|.... x... .... x...|.... x... .... x...|.... x... xxxx xxxx',
            bd: 'x... .... x... ....|x... .... x... ....|x... .... x... ....|x... .... .... ....',
          },
        },
      ],
      quiz: 'ear',
    },
  ],
};
