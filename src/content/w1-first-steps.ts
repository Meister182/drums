import type { World } from './types';

export const W1: World = {
  id: 'w1',
  level: { en: 'Absolute beginner', pt: 'Iniciante absoluto' },
  title: { en: 'First Steps', pt: 'Primeiros Passos' },
  blurb: {
    en: 'Meet the kit, find the beat and play your very first notes.',
    pt: 'Conheça a bateria, encontre o tempo e toque suas primeiras notas.',
  },
  color: '#7fb069',
  sprite: 'house',
  lessons: [
    {
      id: 'meet-the-kit',
      icon: 'drum',
      title: { en: 'Meet the kit', pt: 'Conheça a bateria' },
      summary: {
        en: 'The parts of the drum set, how to sit and how to hold the sticks.',
        pt: 'As peças da bateria, como sentar e como segurar as baquetas.',
      },
      body: [
        {
          p: {
            en: 'Welcome to the drums! Each part of the kit has its own place on the staff. Cymbals use an **x** notehead.',
            pt: 'Bem-vindo à bateria! Cada peça tem seu lugar na pauta. Os pratos usam uma cabeça de nota em **x**.',
          },
        },
        { widget: 'kit' },
        {
          list: [
            {
              en: '**Seat**: sit so your thighs slope slightly down toward the pedals.',
              pt: '**Banco**: sente-se de modo que as coxas fiquem levemente inclinadas para os pedais.',
            },
            {
              en: '**Posture**: keep your back tall and your shoulders loose.',
              pt: '**Postura**: mantenha as costas retas e os ombros soltos.',
            },
            {
              en: '**Grip**: hold each stick about a third from the end, between thumb and first fingers. Both hands hold it the same way (**matched grip**).',
              pt: '**Pegada**: segure cada baqueta a cerca de um terço da extremidade de trás, entre o polegar e os primeiros dedos. As duas mãos seguram igual (**pegada paralela**).',
            },
            {
              en: '**Rebound**: let the stick bounce back up after each stroke. Do not squeeze.',
              pt: '**Rebote**: deixe a baqueta voltar depois de cada toque. Não aperte.',
            },
          ],
        },
        {
          demo: { sub: 1, bpm: 70, tracks: { hh: 'xxxx', sn: '.x.x', bd: 'x.x.' } },
          caption: {
            en: 'Hi-hat on top, snare in the middle, bass drum at the bottom. Listen to all three together.',
            pt: 'Chimbal em cima, Caixa no meio, Bumbo embaixo. Ouça os três juntos.',
          },
        },
        {
          tip: {
            en: 'Relaxed hands sound better and last longer. If your grip hurts, loosen it.',
            pt: 'Mãos relaxadas soam melhor e cansam menos. Se a pegada doer, afrouxe.',
          },
        },
      ],
      exercises: [
        {
          id: 'snare-quarters',
          title: { en: 'Snare quarter notes', pt: 'Semínimas na Caixa' },
          info: {
            en: 'Play the snare on every beat. Let the stick bounce back up.',
            pt: 'Toque a Caixa em todos os tempos. Deixe a baqueta voltar.',
          },
          sub: 1,
          bpm: 60,
          input: 'one',
          counts: true,
          tracks: { sn: 'xxxx' },
        },
        {
          id: 'kick-and-snare',
          title: { en: 'Kick and snare', pt: 'Bumbo e Caixa' },
          info: {
            en: 'Bass drum on 1 and 3, snare on 2 and 4. Your foot and hand take turns.',
            pt: 'Bumbo no 1 e no 3, Caixa no 2 e no 4. O pé e a mão se revezam.',
          },
          sub: 1,
          bpm: 60,
          input: 'kit',
          counts: true,
          tracks: { sn: '.x.x', bd: 'x.x.' },
        },
        {
          id: 'hihat-quarters',
          title: { en: 'Hi-hat quarter notes', pt: 'Semínimas no Chimbal' },
          info: {
            en: 'Keep the hi-hat closed with your foot and play it on every beat.',
            pt: 'Mantenha o Chimbal fechado com o pé e toque em todos os tempos.',
          },
          sub: 1,
          bpm: 60,
          input: 'one',
          counts: true,
          tracks: { hh: 'xxxx' },
        },
      ],
      quiz: 'kit',
    },
    {
      id: 'steady-pulse',
      icon: 'metronome',
      title: { en: 'A steady pulse', pt: 'Um pulso constante' },
      summary: {
        en: 'Find the beat and lock in with the metronome.',
        pt: 'Encontre o tempo e se encaixe no metrônomo.',
      },
      body: [
        {
          p: {
            en: 'The **beat** is the steady pulse you tap your foot to. Drummers keep it even for the whole band.',
            pt: 'O **tempo** é o pulso constante que você marca com o pé. O baterista o mantém firme para a banda toda.',
          },
        },
        {
          p: {
            en: 'A **metronome** clicks the beat for you. **BPM** means beats per minute: 60 BPM is one beat per second.',
            pt: 'O **metrônomo** marca o tempo para você. **BPM** quer dizer batidas por minuto: 60 BPM é uma batida por segundo.',
          },
        },
        {
          demo: { sub: 1, bpm: 60, counts: true, tracks: { sn: 'xxxx|xxxx' } },
          caption: {
            en: 'Quarter notes at 60 BPM: one note per click.',
            pt: 'Semínimas a 60 BPM: uma nota por clique.',
          },
        },
        {
          tip: {
            en: 'Count out loud: "1, 2, 3, 4". Your voice helps your hands stay in time.',
            pt: 'Conte em voz alta: "1, 2, 3, 4". Sua voz ajuda as mãos a ficarem no tempo.',
          },
        },
      ],
      exercises: [
        {
          id: 'quarters-60',
          title: { en: 'Quarters at 60', pt: 'Semínimas a 60' },
          info: {
            en: 'One snare note on every click. Try to land exactly on it.',
            pt: 'Uma nota na Caixa a cada clique. Tente cair exatamente nele.',
          },
          sub: 1,
          bpm: 60,
          input: 'one',
          counts: true,
          tracks: { sn: 'xxxx|xxxx' },
        },
        {
          id: 'quarters-70',
          title: { en: 'Quarters at 70', pt: 'Semínimas a 70' },
          info: {
            en: 'A little faster now. Keep every note the same volume.',
            pt: 'Um pouco mais rápido. Mantenha todas as notas com o mesmo volume.',
          },
          sub: 1,
          bpm: 70,
          input: 'one',
          counts: true,
          tracks: { sn: 'xxxx|xxxx' },
        },
        {
          id: 'quarters-80',
          title: { en: 'Quarters at 80', pt: 'Semínimas a 80' },
          info: {
            en: 'Stay relaxed as the tempo goes up. Do not rush ahead of the click.',
            pt: 'Fique relaxado com o andamento mais alto. Não corra na frente do clique.',
          },
          sub: 1,
          bpm: 80,
          input: 'one',
          counts: true,
          tracks: { sn: 'xxxx|xxxx' },
        },
        {
          id: 'alternate-hands',
          title: { en: 'Alternating hands', pt: 'Mãos alternadas' },
          info: {
            en: 'Right, left, right, left. Both hands should sound the same.',
            pt: 'Direita, esquerda, direita, esquerda. As duas mãos devem soar iguais.',
          },
          sub: 1,
          bpm: 70,
          counts: true,
          tracks: { sn: 'xxxx|xxxx' },
          stick: 'RLRL|RLRL',
        },
        {
          id: 'floor-tom-right',
          title: { en: 'Floor tom pulse', pt: 'Pulso no Surdo' },
          info: {
            en: 'Play the floor tom with your right hand on every beat. Let it ring.',
            pt: 'Toque o Surdo com a mão direita em todos os tempos. Deixe soar.',
          },
          sub: 1,
          bpm: 70,
          counts: true,
          tracks: { ft: 'xxxx|xxxx' },
          stick: 'RRRR|RRRR',
        },
      ],
    },
    {
      id: 'quarter-rests',
      icon: 'note',
      title: { en: 'Quarter notes and rests', pt: 'Semínimas e pausas' },
      summary: {
        en: 'Read quarter notes and silent beats.',
        pt: 'Leia semínimas e tempos em silêncio.',
      },
      body: [
        {
          p: {
            en: 'A **quarter note** lasts one beat. A **quarter rest** also lasts one beat, but you stay silent.',
            pt: 'A **semínima** dura um tempo. A **pausa** de semínima também dura um tempo, mas você fica em silêncio.',
          },
        },
        { widget: 'values' },
        {
          demo: { sub: 1, bpm: 70, counts: true, tracks: { sn: 'x.x.|xx.x' } },
          caption: {
            en: 'Notes and rests together. Keep counting through the rests.',
            pt: 'Notas e pausas juntas. Continue contando nas pausas.',
          },
        },
        {
          tip: {
            en: 'A rest is still part of the music. Count it just as clearly as a note.',
            pt: 'A pausa também é música. Conte-a tão claramente quanto uma nota.',
          },
        },
      ],
      exercises: [
        {
          id: 'rest-on-4',
          title: { en: 'Rest on 4', pt: 'Pausa no 4' },
          info: {
            en: 'Play beats 1, 2 and 3. Stay silent on 4, but keep counting.',
            pt: 'Toque os tempos 1, 2 e 3. Fique em silêncio no 4, mas continue contando.',
          },
          sub: 1,
          bpm: 70,
          input: 'one',
          counts: true,
          tracks: { sn: 'xxx.' },
        },
        {
          id: 'rest-on-2',
          title: { en: 'Rest on 2', pt: 'Pausa no 2' },
          info: {
            en: 'Play 1, rest on 2, then play 3 and 4.',
            pt: 'Toque o 1, pausa no 2, depois toque o 3 e o 4.',
          },
          sub: 1,
          bpm: 70,
          input: 'one',
          counts: true,
          tracks: { sn: 'x.xx' },
        },
        {
          id: 'every-other-beat',
          title: { en: 'Every other beat', pt: 'Um tempo sim, outro não' },
          info: {
            en: 'Play on 1 and 3 in the first bar. Play on 2 and 4 in the second bar.',
            pt: 'Toque no 1 e no 3 no primeiro compasso. Toque no 2 e no 4 no segundo.',
          },
          sub: 1,
          bpm: 70,
          input: 'one',
          counts: true,
          tracks: { sn: 'x.x.|.x.x' },
        },
        {
          id: 'start-with-rest',
          title: { en: 'Start with a rest', pt: 'Começando com pausa' },
          info: {
            en: 'The first bar begins with silence. Feel beat 1 even when you do not play it.',
            pt: 'O primeiro compasso começa em silêncio. Sinta o tempo 1 mesmo sem tocar.',
          },
          sub: 1,
          bpm: 70,
          input: 'one',
          counts: true,
          tracks: { sn: '.xxx|x.x.' },
        },
        {
          id: 'two-bar-reading',
          title: { en: 'Two-bar reading', pt: 'Leitura de dois compassos' },
          info: {
            en: 'Read each beat as it comes. Rests on different beats in each bar.',
            pt: 'Leia cada tempo na hora. Pausas em tempos diferentes em cada compasso.',
          },
          sub: 1,
          bpm: 75,
          input: 'one',
          counts: true,
          tracks: { sn: 'xx.x|.x.x' },
        },
        {
          id: 'long-silence',
          title: { en: 'Long silence', pt: 'Silêncio longo' },
          info: {
            en: 'Three rests in a row. Count them all and come back in on time.',
            pt: 'Três pausas seguidas. Conte todas e volte a tocar no tempo certo.',
          },
          sub: 1,
          bpm: 75,
          input: 'one',
          counts: true,
          tracks: { sn: 'x...|xx.x' },
        },
      ],
      quiz: 'ear',
    },
    {
      id: 'eighth-notes',
      icon: 'note',
      title: { en: 'Eighth notes', pt: 'Colcheias' },
      summary: {
        en: 'Two notes per beat: count "1 & 2 &".',
        pt: 'Duas notas por tempo: conte "1 e 2 e".',
      },
      body: [
        {
          p: {
            en: 'An **eighth note** is half a beat. Two eighths fit in one beat, so they are twice as fast as quarters.',
            pt: 'A **colcheia** vale meio tempo. Duas colcheias cabem em um tempo, então são duas vezes mais rápidas que a semínima.',
          },
        },
        {
          p: {
            en: 'Count the beat number, then "&" in between: "1 & 2 & 3 & 4 &".',
            pt: 'Conte o número do tempo e "e" no meio: "1 e 2 e 3 e 4 e".',
          },
        },
        { widget: 'counting' },
        {
          demo: { sub: 2, bpm: 70, counts: true, tracks: { sn: 'xx xx xx xx' } },
          caption: {
            en: 'Eight even notes per bar.',
            pt: 'Oito notas iguais por compasso.',
          },
        },
        {
          tip: {
            en: 'The "&" is called the **upbeat**. Feel it exactly halfway between two clicks.',
            pt: 'O "e" é o **contratempo**. Sinta-o exatamente no meio entre dois cliques.',
          },
        },
      ],
      exercises: [
        {
          id: 'snare-eighths',
          title: { en: 'Straight eighths', pt: 'Colcheias retas' },
          info: {
            en: 'Two even notes per click. Count "1 & 2 &" out loud.',
            pt: 'Duas notas iguais por clique. Conte "1 e 2 e" em voz alta.',
          },
          sub: 2,
          bpm: 70,
          input: 'one',
          counts: true,
          tracks: { sn: 'xx xx xx xx' },
        },
        {
          id: 'eighths-alternating',
          title: { en: 'Eighths, hand to hand', pt: 'Colcheias alternadas' },
          info: {
            en: 'Right hand on the numbers, left hand on the "&".',
            pt: 'Mão direita nos números, mão esquerda no "e".',
          },
          sub: 2,
          bpm: 70,
          counts: true,
          tracks: { sn: 'xx xx xx xx' },
          stick: 'RL RL RL RL',
        },
        {
          id: 'quarters-and-eighths',
          title: { en: 'Quarters and eighths', pt: 'Semínimas e colcheias' },
          info: {
            en: 'Mix long and short notes. Keep counting the "&" even when you do not play it.',
            pt: 'Misture notas longas e curtas. Conte o "e" mesmo quando não tocar.',
          },
          sub: 2,
          bpm: 70,
          input: 'one',
          counts: true,
          tracks: { sn: 'x. xx x. xx|xx x. xx x.' },
        },
        {
          id: 'upbeats-only',
          title: { en: 'Only the "&"', pt: 'Só o "e"' },
          info: {
            en: 'Rest on the numbers and play only the "&". This is tricky, so go slowly.',
            pt: 'Pausa nos números e toque só o "e". É difícil, então vá devagar.',
          },
          sub: 2,
          bpm: 65,
          input: 'one',
          counts: true,
          tracks: { sn: '.x .x .x .x' },
        },
        {
          id: 'eighths-reading',
          title: { en: 'Two-bar reading', pt: 'Leitura de dois compassos' },
          info: {
            en: 'Eighths, quarters and eighth rests mixed together. Read one beat at a time.',
            pt: 'Colcheias, semínimas e pausas de colcheia misturadas. Leia um tempo de cada vez.',
          },
          sub: 2,
          bpm: 70,
          input: 'one',
          counts: true,
          tracks: { sn: 'xx .x x. xx|.x xx x. x.' },
        },
      ],
    },
    {
      id: 'single-strokes',
      icon: 'sticks',
      title: { en: 'Single strokes', pt: 'Toques simples' },
      summary: {
        en: 'Alternate your hands for an even, flowing sound.',
        pt: 'Alterne as mãos para um som uniforme e fluido.',
      },
      body: [
        {
          p: {
            en: 'The **single stroke roll** is the first **rudiment**: right, left, right, left.',
            pt: 'O **toque simples** é o primeiro **rudimento**: direita, esquerda, direita, esquerda.',
          },
        },
        {
          p: {
            en: 'Practise leading with either hand. Your goal is that nobody can hear which hand plays.',
            pt: 'Pratique começando com qualquer mão. O objetivo é que ninguém perceba qual mão está tocando.',
          },
        },
        {
          demo: { sub: 4, bpm: 60, counts: true, tracks: { sn: 'xxxx xxxx xxxx xxxx' }, stick: 'RLRL RLRL RLRL RLRL' },
          caption: {
            en: 'Sixteen even singles in one bar.',
            pt: 'Dezesseis toques simples iguais em um compasso.',
          },
        },
        {
          tip: {
            en: 'Keep both sticks at the same height. Same height means same volume.',
            pt: 'Mantenha as duas baquetas na mesma altura. Mesma altura, mesmo volume.',
          },
        },
      ],
      exercises: [
        {
          id: 'eighths-right-lead',
          title: { en: 'Eighths, right lead', pt: 'Colcheias, começando com a direita' },
          info: {
            en: 'Start every beat with your right hand.',
            pt: 'Comece cada tempo com a mão direita.',
          },
          sub: 2,
          bpm: 80,
          counts: true,
          tracks: { sn: 'xx xx xx xx' },
          stick: 'RL RL RL RL',
        },
        {
          id: 'eighths-left-lead',
          title: { en: 'Eighths, left lead', pt: 'Colcheias, começando com a esquerda' },
          info: {
            en: 'Now start every beat with your left hand. It may feel strange at first.',
            pt: 'Agora comece cada tempo com a mão esquerda. Pode parecer estranho no início.',
          },
          sub: 2,
          bpm: 80,
          counts: true,
          tracks: { sn: 'xx xx xx xx' },
          stick: 'LR LR LR LR',
        },
        {
          id: 'sixteenth-singles-slow',
          title: { en: 'Slow sixteenths', pt: 'Semicolcheias lentas' },
          info: {
            en: 'Four notes per beat, hand to hand. Stay loose and let the sticks bounce.',
            pt: 'Quatro notas por tempo, mão a mão. Fique solto e deixe as baquetas quicarem.',
          },
          sub: 4,
          bpm: 60,
          counts: true,
          tracks: { sn: 'xxxx xxxx xxxx xxxx' },
          stick: 'RLRL RLRL RLRL RLRL',
        },
        {
          id: 'snare-to-floor-tom',
          title: { en: 'Snare to floor tom', pt: 'Da Caixa para o Surdo' },
          info: {
            en: 'One beat on the snare, one beat on the floor tom. Move both hands together.',
            pt: 'Um tempo na Caixa, um tempo no Surdo. Mova as duas mãos juntas.',
          },
          sub: 4,
          bpm: 60,
          tracks: { sn: 'xxxx .... xxxx ....', ft: '.... xxxx .... xxxx' },
          stick: 'RLRL RLRL RLRL RLRL',
        },
        {
          id: 'even-singles',
          title: { en: 'Even singles', pt: 'Toques simples iguais' },
          info: {
            en: 'Two bars of sixteenths with no accents. Listen for a smooth, even sound.',
            pt: 'Dois compassos de semicolcheias sem acentos. Busque um som liso e uniforme.',
          },
          sub: 4,
          bpm: 70,
          goal: 90,
          tracks: { sn: 'xxxx xxxx xxxx xxxx|xxxx xxxx xxxx xxxx' },
          stick: 'RLRL RLRL RLRL RLRL|RLRL RLRL RLRL RLRL',
        },
      ],
    },
  ],
};
