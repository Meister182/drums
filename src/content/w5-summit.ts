import type { World } from './types';

export const W5: World = {
  id: 'w5',
  level: { en: 'Intermediate', pt: 'Intermediário' },
  title: { en: 'Summit', pt: 'Cume' },
  blurb: {
    en: 'Advanced rudiments, linear grooves, fills and your boss-level song.',
    pt: 'Rudimentos avançados, levadas lineares, viradas e a música do chefão.',
  },
  color: '#d4a24c',
  sprite: 'trophy',
  lessons: [
    {
      id: 'rudiment-workout',
      icon: 'sticks',
      title: { en: 'Rudiment workout', pt: 'Treino de rudimentos' },
      summary: {
        en: 'Double paradiddle, paradiddle-diddle, six-stroke and five-stroke rolls.',
        pt: 'Paradiddle duplo, paradiddle-diddle, rufos de seis e de cinco toques.',
      },
      body: [
        {
          p: {
            en: 'These **rudiments** mix singles and doubles in new ways. They become great fills and grooves.',
            pt: 'Estes **rudimentos** misturam simples e duplos de jeitos novos. Viram ótimas viradas e levadas.',
          },
        },
        {
          list: [
            { en: '**Double paradiddle**: RLRLRR LRLRLL', pt: '**Paradiddle duplo**: RLRLRR LRLRLL' },
            { en: '**Paradiddle-diddle**: RLRRLL', pt: '**Paradiddle-diddle**: RLRRLL' },
            { en: '**Six-stroke roll**: R LL RR L', pt: '**Rufo de seis toques**: R LL RR L' },
            { en: '**Five-stroke roll**: RRLL R', pt: '**Rufo de cinco toques**: RRLL R' },
          ],
        },
        {
          demo: { sig: '2/4', sub: 6, bpm: 50, tracks: { sn: 'XxxxxX XxxxxX' }, stick: 'RLLRRL RLLRRL' },
          caption: {
            en: 'The six-stroke roll: accents on the single strokes.',
            pt: 'O rufo de seis toques: acentos nos toques simples.',
          },
        },
        {
          tip: {
            en: 'Learn each sticking slowly first. Speed comes from relaxed, correct motions.',
            pt: 'Aprenda cada baqueamento devagar primeiro. A velocidade vem de movimentos relaxados e corretos.',
          },
        },
      ],
      exercises: [
        {
          id: 'double-paradiddle',
          title: { en: 'Double paradiddle', pt: 'Paradiddle duplo' },
          info: {
            en: 'Six notes per group in triplets. Accent the first note of each group.',
            pt: 'Seis notas por grupo em tercinas. Acentue a primeira nota de cada grupo.',
          },
          sub: 3,
          bpm: 60,
          goal: 90,
          tracks: { sn: 'Xxx xxx Xxx xxx' },
          stick: 'RLR LRR LRL RLL',
        },
        {
          id: 'paradiddle-diddle',
          title: { en: 'Paradiddle-diddle', pt: 'Paradiddle-diddle' },
          info: {
            en: 'RLRRLL in sextuplets, one group per beat. It always leads with the same hand.',
            pt: 'RLRRLL em sextinas, um grupo por tempo. Sempre começa com a mesma mão.',
          },
          sub: 6,
          bpm: 50,
          goal: 75,
          tracks: { sn: 'Xxxxxx Xxxxxx Xxxxxx Xxxxxx' },
          stick: 'RLRRLL RLRRLL RLRRLL RLRRLL',
        },
        {
          id: 'six-stroke-roll',
          title: { en: 'Six-stroke roll', pt: 'Rufo de seis toques' },
          info: {
            en: 'Accent the singles at both ends. The doubles in the middle stay soft.',
            pt: 'Acentue os simples nas pontas. Os duplos do meio ficam suaves.',
          },
          sub: 6,
          bpm: 50,
          goal: 75,
          tracks: { sn: 'XxxxxX XxxxxX XxxxxX XxxxxX' },
          stick: 'RLLRRL RLLRRL RLLRRL RLLRRL',
        },
        {
          id: 'five-stroke-roll',
          title: { en: 'Five-stroke roll', pt: 'Rufo de cinco toques' },
          info: {
            en: 'Two doubles and an accented single on the beat. Then switch hands.',
            pt: 'Dois duplos e um simples acentuado no tempo. Depois troque de mão.',
          },
          sub: 4,
          bpm: 60,
          goal: 90,
          tracks: { sn: 'xxxx X... xxxx X...' },
          stick: 'RRLL R... LLRR L...',
        },
      ],
    },
    {
      id: 'linear-grooves',
      icon: 'drum',
      title: { en: 'Linear grooves', pt: 'Levadas lineares' },
      summary: {
        en: 'No two limbs play at the same time.',
        pt: 'Nunca dois membros tocam ao mesmo tempo.',
      },
      body: [
        {
          p: {
            en: 'In a **linear** groove, only one limb plays on each step. The parts fit together like puzzle pieces.',
            pt: 'Na levada **linear**, só um membro toca em cada passo. As partes se encaixam como peças de quebra-cabeça.',
          },
        },
        {
          p: {
            en: 'Linear ideas sound smooth and busy. They also make great fills.',
            pt: 'Ideias lineares soam fluidas e cheias. Também viram ótimas viradas.',
          },
        },
        {
          demo: {
            sub: 3,
            bpm: 60,
            tracks: { sn: 'xx. xx. xx. xx.', bd: '..x ..x ..x ..x' },
          },
          caption: {
            en: 'Right, left, kick in triplets.',
            pt: 'Direita, esquerda, Bumbo em tercinas.',
          },
        },
        {
          tip: {
            en: 'Practise each limb alone first, then put them together very slowly.',
            pt: 'Pratique cada membro sozinho primeiro, depois junte tudo bem devagar.',
          },
        },
      ],
      exercises: [
        {
          id: 'linear-sixteenths',
          title: { en: 'Linear sixteenth groove', pt: 'Levada linear em semicolcheias' },
          info: {
            en: 'Hi-hat, snare and kick share the sixteenths. Nothing lands together.',
            pt: 'Chimbal, Caixa e Bumbo dividem as semicolcheias. Nada cai junto.',
          },
          sub: 4,
          bpm: 70,
          goal: 90,
          tracks: {
            hh: '.xx. .xx. x.xx .x.x',
            sn: '.... x... .... x...',
            bd: 'x..x ...x .x.. ..x.',
          },
        },
        {
          id: 'linear-triplet-fill',
          title: { en: 'Linear triplet fill', pt: 'Virada linear em tercinas' },
          info: {
            en: 'Right, left, kick on each beat, moving from snare down the toms.',
            pt: 'Direita, esquerda, Bumbo em cada tempo, descendo da Caixa pelos tons.',
          },
          sub: 3,
          bpm: 60,
          goal: 90,
          tracks: {
            t1: '... xx. ... ...',
            sn: 'xx. ... ... ...',
            t2: '... ... xx. ...',
            ft: '... ... ... xx.',
            bd: '..x ..x ..x ..x',
          },
        },
        {
          id: 'linear-phrase',
          title: { en: 'Two-bar linear phrase', pt: 'Frase linear de dois compassos' },
          info: {
            en: 'One bar of linear groove, then a linear fill on beats 3 and 4.',
            pt: 'Um compasso de levada linear, depois uma virada linear nos tempos 3 e 4.',
          },
          sub: 4,
          bpm: 70,
          goal: 90,
          tracks: {
            hh: '.xx. .xx. x.xx .x.x|.xx. .xx. .... ....',
            t1: '.... .... .... ....|.... .... ...x x...',
            sn: '.... x... .... x...|.... x... xx.. ....',
            ft: '.... .... .... ....|.... .... .... ..xx',
            bd: 'x..x ...x .x.. ..x.|x..x ...x ..x. .x..',
          },
        },
        {
          id: 'four-limbs',
          title: { en: 'Four limbs together', pt: 'Os quatro membros juntos' },
          info: {
            en: 'Ride with the right hand, snare on 2 and 4, kick on 1 and 3, and the hi-hat foot on every "&". Not linear: this one trains all four limbs at once.',
            pt: 'Condução com a mão direita, Caixa no 2 e no 4, Bumbo no 1 e no 3 e o pé do Chimbal em cada "e". Não é linear: este treina os quatro membros ao mesmo tempo.',
          },
          sub: 2,
          bpm: 70,
          goal: 100,
          tracks: {
            rd: 'x. x. x. x.',
            sn: '.. x. .. x.',
            bd: 'x. .. x. ..',
            hf: '.x .x .x .x',
          },
        },
      ],
    },
    {
      id: 'displacement',
      icon: 'kick',
      title: { en: 'Displacement', pt: 'Deslocamento' },
      summary: {
        en: 'Shift accents and beats to surprising places.',
        pt: 'Desloque acentos e tempos para lugares surpreendentes.',
      },
      body: [
        {
          p: {
            en: '**Displacement** moves a pattern to a new spot in the bar. The notes stay the same, the feel changes.',
            pt: '**Deslocamento** muda um desenho de lugar no compasso. As notas são as mesmas, a sensação muda.',
          },
        },
        {
          p: {
            en: 'Groups of three over a 4/4 pulse create tension. The pattern only lines up again after a few bars.',
            pt: 'Grupos de três sobre um pulso em 4/4 criam tensão. O desenho só se alinha de novo depois de alguns compassos.',
          },
        },
        {
          demo: {
            sub: 2,
            bpm: 80,
            tracks: { hh: 'xx xx xx xx', sn: '.. x. .. x.', bd: 'x. .x .. x.' },
          },
          caption: {
            en: 'The 3+3+2 kick, also called the **tresillo**.',
            pt: 'O Bumbo em 3+3+2, também chamado de **tresillo**.',
          },
        },
        {
          tip: {
            en: 'Keep counting the real beat. Do not let the pattern pull you off the pulse.',
            pt: 'Continue contando o tempo real. Não deixe o desenho tirar você do pulso.',
          },
        },
      ],
      exercises: [
        {
          id: 'three-over-four',
          title: { en: '3 over 4', pt: '3 sobre 4' },
          info: {
            en: 'Accent every third sixteenth. After three bars the accent is back on beat 1.',
            pt: 'Acentue a cada três semicolcheias. Depois de três compassos o acento volta ao tempo 1.',
          },
          sub: 4,
          bpm: 70,
          goal: 95,
          tracks: { sn: 'XxxX xxXx xXxx XxxX|xxXx xXxx XxxX xxXx|xXxx XxxX xxXx xXxx' },
          stick: 'RLRL RLRL RLRL RLRL|RLRL RLRL RLRL RLRL|RLRL RLRL RLRL RLRL',
        },
        {
          id: 'tresillo-kick',
          title: { en: 'Tresillo kick', pt: 'Bumbo em tresillo' },
          info: {
            en: 'Kick on 1, the "&" of 2 and beat 4. Snare stays on 2 and 4.',
            pt: 'Bumbo no 1, no "e" do 2 e no tempo 4. A Caixa fica no 2 e no 4.',
          },
          sub: 2,
          bpm: 80,
          goal: 105,
          counts: true,
          tracks: { hh: 'xx xx xx xx', sn: '.. x. .. x.', bd: 'x. .x .. x.' },
        },
        {
          id: 'displaced-backbeat',
          title: { en: 'Displaced backbeat', pt: 'Backbeat deslocado' },
          info: {
            en: 'The second snare moves from 4 to the "&" of 3. It sounds like a stumble on purpose.',
            pt: 'A segunda Caixa sai do 4 e vai para o "e" do 3. Soa como um tropeço proposital.',
          },
          sub: 2,
          bpm: 80,
          goal: 105,
          counts: true,
          tracks: { hh: 'xx xx xx xx', sn: '.. x. .x ..', bd: 'x. .. x. ..' },
        },
        {
          id: 'groove-from-the-and',
          title: { en: 'Groove from the "&"', pt: 'Levada a partir do "e"' },
          info: {
            en: 'The whole rock beat shifts one eighth later. Kick and snare now land on the "&".',
            pt: 'A levada de rock inteira anda uma colcheia. Bumbo e Caixa agora caem no "e".',
          },
          sub: 2,
          bpm: 75,
          goal: 100,
          counts: true,
          tracks: { hh: 'xx xx xx xx', sn: '.. .x .. .x', bd: '.x .. .x ..' },
        },
      ],
    },
    {
      id: 'fill-workshop',
      icon: 'tom',
      title: { en: 'Fill workshop', pt: 'Oficina de viradas' },
      summary: {
        en: 'Groove, fill and land on the crash.',
        pt: 'Levada, virada e caia no Prato de ataque.',
      },
      body: [
        {
          p: {
            en: 'A good **fill** grows out of the groove and lands cleanly on beat 1. The **crash** marks the landing.',
            pt: 'Uma boa **virada** nasce da levada e cai limpa no tempo 1. O **Prato de ataque** marca a chegada.',
          },
        },
        {
          list: [
            { en: 'Short fills: just beats 3 and 4.', pt: 'Viradas curtas: só os tempos 3 e 4.' },
            { en: 'Full-bar fills: the whole bar.', pt: 'Viradas de um compasso: o compasso inteiro.' },
            { en: 'Accents on the toms add melody.', pt: 'Acentos nos tons dão melodia.' },
          ],
        },
        {
          demo: {
            sub: 4,
            bpm: 80,
            tracks: {
              t1: 'X..X .... .... ....',
              sn: '.xx. xx.x .xx. xx.x',
              t2: '.... ..X. X... ....',
              ft: '.... .... ...X ..X.',
            },
          },
          caption: {
            en: 'Snare taps with accents moving across the toms.',
            pt: 'Toques fracos na Caixa com acentos passando pelos tons.',
          },
        },
        {
          tip: {
            en: 'Each phrase loops, so the crash at the start is where your fill lands.',
            pt: 'Cada frase se repete, então o Prato de ataque no início é onde sua virada cai.',
          },
        },
      ],
      exercises: [
        {
          id: 'sixteenth-tom-fill',
          title: { en: 'Sixteenths around the toms', pt: 'Semicolcheias pelos tons' },
          info: {
            en: 'One bar of groove, then one beat on each drum from snare to floor tom.',
            pt: 'Um compasso de levada, depois um tempo em cada tambor, da Caixa ao Surdo.',
          },
          sub: 4,
          bpm: 80,
          goal: 100,
          tracks: {
            cr: 'x... .... .... ....|.... .... .... ....',
            hh: '..x. x.x. x.x. x.x.|.... .... .... ....',
            t1: '.... .... .... ....|.... xxxx .... ....',
            sn: '.... x... .... x...|xxxx .... .... ....',
            t2: '.... .... .... ....|.... .... xxxx ....',
            ft: '.... .... .... ....|.... .... .... xxxx',
            bd: 'x... .... x... ....|.... .... .... ....',
          },
        },
        {
          id: 'half-bar-fill',
          title: { en: 'Half-bar fill', pt: 'Virada de meio compasso' },
          info: {
            en: 'Keep the groove until beat 3, then fill on beats 3 and 4.',
            pt: 'Mantenha a levada até o tempo 3, depois faça a virada nos tempos 3 e 4.',
          },
          sub: 4,
          bpm: 85,
          goal: 105,
          tracks: {
            cr: 'x... .... .... ....|.... .... .... ....',
            hh: '..x. x.x. x.x. x.x.|x.x. x.x. .... ....',
            sn: '.... x... .... x...|.... x... xx.. ....',
            t2: '.... .... .... ....|.... .... ..xx ....',
            ft: '.... .... .... ....|.... .... .... xxxx',
            bd: 'x... ..x. x... ....|x... ..x. .... ....',
          },
        },
        {
          id: 'triplet-fill',
          title: { en: 'Triplet fill', pt: 'Virada em tercinas' },
          info: {
            en: 'A bar of groove, then accented triplets from snare to floor tom.',
            pt: 'Um compasso de levada, depois tercinas acentuadas da Caixa ao Surdo.',
          },
          sub: 3,
          bpm: 75,
          goal: 95,
          tracks: {
            cr: 'x.. ... ... ...|... ... ... ...',
            hh: '... x.. x.. x..|... ... ... ...',
            t1: '... ... ... ...|... Xxx ... ...',
            sn: '... x.. ... x..|Xxx ... ... ...',
            ft: '... ... ... ...|... ... Xxx Xxx',
            bd: 'x.. ... x.. ...|... ... ... ...',
          },
        },
        {
          id: 'accent-tom-fill',
          title: { en: 'Accents across the toms', pt: 'Acentos pelos tons' },
          info: {
            en: 'Alternating sixteenths. Accents go to the toms in a 3-3-2 shape, taps stay on the snare.',
            pt: 'Semicolcheias alternadas. Os acentos vão para os tons em 3-3-2, os fracos ficam na Caixa.',
          },
          sub: 4,
          bpm: 75,
          goal: 95,
          tracks: {
            cr: 'x... .... .... ....|.... .... .... ....',
            hh: '..x. x.x. x.x. x.x.|.... .... .... ....',
            t1: '.... .... .... ....|X..X .... .... ....',
            sn: '.... x... .... x...|.xx. xx.x .xx. xx.x',
            t2: '.... .... .... ....|.... ..X. X... ....',
            ft: '.... .... .... ....|.... .... ...X ..X.',
            bd: 'x... ..x. x... ....|.... .... .... ....',
          },
        },
        {
          id: 'four-bar-phrase',
          title: { en: 'Four-bar phrase', pt: 'Frase de quatro compassos' },
          info: {
            en: 'Three and a half bars of groove, then a short fill. Count the bars as you go.',
            pt: 'Três compassos e meio de levada, depois uma virada curta. Conte os compassos.',
          },
          sub: 4,
          bpm: 85,
          goal: 105,
          tracks: {
            cr: 'x... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ....',
            hh: '..x. x.x. x.x. x.x.|x.x. x.x. x.x. x.x.|x.x. x.x. x.x. x.x.|x.x. x.x. .... ....',
            t1: '.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... xx..',
            sn: '.... x... .... x...|.... x... .... x...|.... x... .... x...|.... x... xxxx ....',
            ft: '.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ..xx',
            bd: 'x... ..x. x... ....|x... ..x. x... ....|x... ..x. x... ....|x... ..x. .... ....',
          },
        },
      ],
      quiz: 'ear',
    },
    {
      id: 'speed-builder',
      icon: 'metronome',
      title: { en: 'Speed builder', pt: 'Construtor de velocidade' },
      summary: {
        en: 'Climb the tempo ladder, one small step at a time.',
        pt: 'Suba a escada de andamento, um degrau por vez.',
      },
      body: [
        {
          p: {
            en: 'Speed is built slowly. Start where it feels easy and raise the tempo a little at a time.',
            pt: 'A velocidade se constrói devagar. Comece onde está fácil e suba o andamento aos poucos.',
          },
        },
        {
          list: [
            {
              en: 'Play clean at the starting tempo first.',
              pt: 'Primeiro toque limpo no andamento inicial.',
            },
            {
              en: 'Raise the tempo by about 5 BPM when it feels easy.',
              pt: 'Suba uns 5 BPM quando ficar fácil.',
            },
            {
              en: 'If you tense up, go back down and shake out your hands.',
              pt: 'Se ficar tenso, volte o andamento e solte as mãos.',
            },
            {
              en: 'Each exercise has a **goal tempo**. Reach it for full stars.',
              pt: 'Cada exercício tem um **andamento alvo**. Alcance-o para ganhar todas as estrelas.',
            },
          ],
        },
        {
          tip: {
            en: 'A few minutes every day beats one long session a week.',
            pt: 'Alguns minutos por dia valem mais que uma sessão longa por semana.',
          },
        },
      ],
      exercises: [
        {
          id: 'singles-ladder',
          title: { en: 'Single strokes', pt: 'Toques simples' },
          info: {
            en: 'Sixteenth singles. Start at 80 and climb toward 120.',
            pt: 'Semicolcheias alternadas. Comece em 80 e suba até 120.',
          },
          sub: 4,
          bpm: 80,
          goal: 120,
          tracks: { sn: 'xxxx xxxx xxxx xxxx' },
          stick: 'RLRL RLRL RLRL RLRL',
        },
        {
          id: 'doubles-ladder',
          title: { en: 'Double strokes', pt: 'Toques duplos' },
          info: {
            en: 'Sixteenth doubles. Let the rebound do the work as you speed up.',
            pt: 'Duplos em semicolcheias. Deixe o rebote trabalhar quando acelerar.',
          },
          sub: 4,
          bpm: 80,
          goal: 110,
          tracks: { sn: 'xxxx xxxx xxxx xxxx' },
          stick: 'RRLL RRLL RRLL RRLL',
        },
        {
          id: 'paradiddles-ladder',
          title: { en: 'Paradiddles', pt: 'Paradiddles' },
          info: {
            en: 'Accented paradiddles. Keep the accents clear at every tempo.',
            pt: 'Paradiddles acentuados. Mantenha os acentos claros em qualquer andamento.',
          },
          sub: 4,
          bpm: 80,
          goal: 110,
          tracks: { sn: 'Xxxx Xxxx Xxxx Xxxx' },
          stick: 'RLRR LRLL RLRR LRLL',
        },
        {
          id: 'triplets-ladder',
          title: { en: 'Triplet singles', pt: 'Tercinas alternadas' },
          info: {
            en: 'Alternating triplets. Start at 90 and aim for 140.',
            pt: 'Tercinas alternadas. Comece em 90 e mire em 140.',
          },
          sub: 3,
          bpm: 90,
          goal: 140,
          tracks: { sn: 'xxx xxx xxx xxx' },
          stick: 'RLR LRL RLR LRL',
        },
      ],
    },
    {
      id: 'final-song',
      icon: 'trophy',
      title: { en: 'Boss level: the songs', pt: 'Chefão: as músicas' },
      summary: {
        en: 'Put it all together in full song charts.',
        pt: 'Junte tudo em partituras de músicas completas.',
      },
      body: [
        {
          p: {
            en: 'You made it to the top! These **charts** use grooves, fills, open hats and crashes together.',
            pt: 'Você chegou ao topo! Estas **partituras** juntam levadas, viradas, Chimbal aberto e pratos.',
          },
        },
        {
          p: {
            en: 'Read them section by section. Count the bars, so you always know where the fill comes.',
            pt: 'Leia parte por parte. Conte os compassos, assim você sempre sabe onde vem a virada.',
          },
        },
        {
          tip: {
            en: 'Mistakes happen in real songs too. Keep going and land on the next beat 1.',
            pt: 'Erros acontecem em músicas de verdade também. Siga em frente e caia no próximo tempo 1.',
          },
        },
      ],
      exercises: [
        {
          id: 'rock-song',
          title: { en: 'Rock song', pt: 'Música de rock' },
          info: {
            en: 'Verse: crash, three bars of groove and a fill. Chorus: open-hat groove and a big tom fill.',
            pt: 'Verso: Prato de ataque, três compassos de levada e uma virada. Refrão: levada com Chimbal aberto e uma virada grande nos tons.',
          },
          sub: 4,
          bpm: 80,
          goal: 100,
          tracks: {
            cr: 'x... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ....|x... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ....',
            hho: '.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ..x.|.... .... .... ..x.|.... .... .... ..x.|.... .... .... ....',
            hh: '..x. x.x. x.x. x.x.|x.x. x.x. x.x. x.x.|x.x. x.x. x.x. x.x.|x.x. x.x. .... ....|..x. x.x. x.x. x...|x.x. x.x. x.x. x...|x.x. x.x. x.x. x...|.... .... .... ....',
            t1: '.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... xx..|.... .... .... ....|.... .... .... ....|.... .... .... ....|.... xxxx .... ....',
            sn: '.... x... .... x...|.... x... .... x...|.... x... .... x...|.... x... xxxx ....|.... x... .... x...|.... x... .... x...|.... x... .... x...|xxxx .... .... ....',
            t2: '.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... xxxx ....',
            ft: '.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ..xx|.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... xxxx',
            bd: 'x... ..x. x... ....|x... ..x. x... ....|x... ..x. x... ....|x... ..x. .... ....|x... ..x. x... ....|x... ..x. x... ....|x... ..x. x... ....|x... .... .... ....',
          },
        },
        {
          id: 'shuffle-song',
          title: { en: '12/8 blues song', pt: 'Blues em 12/8' },
          info: {
            en: 'Three bars of slow blues and a triplet fill down the toms.',
            pt: 'Três compassos de blues lento e uma virada de tercinas descendo pelos tons.',
          },
          sig: '12/8',
          sub: 3,
          bpm: 50,
          goal: 65,
          tracks: {
            cr: 'x.. ... ... ...|... ... ... ...|... ... ... ...|... ... ... ...',
            hh: '.xx xxx xxx xxx|xxx xxx xxx xxx|xxx xxx xxx xxx|xxx xxx ... ...',
            t1: '... ... ... ...|... ... ... ...|... ... ... ...|... ... ... x..',
            sn: '... x.. ... x..|... x.. ... x..|... x.. ... x..|... x.. xxx ...',
            t2: '... ... ... ...|... ... ... ...|... ... ... ...|... ... ... .x.',
            ft: '... ... ... ...|... ... ... ...|... ... ... ...|... ... ... ..x',
            bd: 'x.. ... x.. ...|x.. ... x.. ...|x.. ... x.. ...|x.. ... ... ...',
          },
        },
        {
          id: 'funk-finale',
          title: { en: 'Funk finale', pt: 'Final funk' },
          info: {
            en: 'Two bars of ghost-note funk, one linear bar and an accented fill. Show what you learned!',
            pt: 'Dois compassos de funk com notas fantasma, um compasso linear e uma virada acentuada. Mostre o que aprendeu!',
          },
          sub: 4,
          bpm: 80,
          goal: 95,
          tracks: {
            cr: 'x... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ....',
            hh: '..x. x.x. x.x. x.x.|x.x. x.x. x.x. x.x.|.xx. .xx. x.xx .x.x|x.x. x.x. .... ....',
            t1: '.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... Xx..',
            sn: '...g X..g .g.. X..g|...g X..g .g.. X..g|.... x... .... x...|...g X... Xxxx ....',
            ft: '.... .... .... ....|.... .... .... ....|.... .... .... ....|.... .... .... ..xX',
            bd: 'x... ..x. ..x. ....|x..x ..x. ..x. ....|x..x ...x .x.. ..x.|x... ..x. .... ....',
          },
        },
      ],
    },
  ],
};
