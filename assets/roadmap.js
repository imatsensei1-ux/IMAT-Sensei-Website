/* IMAT Sensei roadmap: the data and the planner for the free map. Used by roadmap/ and by the plan inside the student login (mock-bank/plan.js).
   Question counts: the 240 questions of the Ministry papers 2023 to 2026, sorted by chapter for the 2027 books.
   Hours per chapter are our own planning estimate for a student who starts from zero. */
var RM = (function () {
  var SUB = {
    bio: { n: 'Biology', q: 23, of: 92, share: 40 },
    chem: { n: 'Chemistry', q: 15, of: 60, share: 27 },
    phys: { n: 'Physics', q: 6, of: 24, share: 11 },
    math: { n: 'Maths', q: 7, of: 28, share: 13 },
    logic: { n: 'Logic and reading', q: 9, of: 36, share: 9 }
  };
  var ORDER = ['bio', 'chem', 'phys', 'math', 'logic'];
  /* [chapter, what to master, [2023,2024,2025,2026], hours, priority 3 top / 2 high / 1 medium / 0 lower, [[video id, title, minutes]]] */
  var CH = {
    bio: [
      ['The chemistry of life', 'Water and hydrogen bonds, carbohydrates, lipids, the four levels of protein structure, nucleotides', [0, 3, 1, 1], 7, 2, [['aoGibs3CbYM', 'Carbohydrates', 49], ['2VmxxAx_hcg', 'Lipids and proteins', 43], ['c_DR01XM_VY', 'Nucleic acids', 16]]],
      ['Cell structure', 'Every organelle and its job, prokaryotic against eukaryotic cells, animal against plant cells, the cytoskeleton', [3, 5, 2, 0], 9, 3, [['lgwNKE6Mu4w', 'Cell structure and organelles', 52], ['vt91Iz0c4P4', 'Organelles with one and two membranes', 65]]],
      ['Prokaryotes and viruses', 'The bacterial cell and its wall, plasmids, how a virus copies itself', [1, 0, 0, 2], 4, 2, []],
      ['Membranes and transport', 'The fluid mosaic model, diffusion, osmosis and tonicity, active transport, endocytosis and exocytosis', [0, 2, 1, 2], 6, 2, [['GvOy3tdy75Q', 'Cell membrane and transport', 67]]],
      ['Enzymes and energy', 'Activation energy, the active site, competitive and non-competitive inhibition, ATP, NAD and FAD', [2, 2, 4, 2], 8, 3, [['uvKrz7C5740', 'Enzymes', 63]]],
      ['Cellular respiration', 'Glycolysis, the Krebs cycle, the electron transport chain, fermentation: where each step happens and what goes in and out', [3, 2, 7, 1], 13, 3, [['tI3WcCiTcMg', 'Cellular respiration', 97]]],
      ['Photosynthesis', 'The light reactions, the Calvin cycle, where the oxygen comes from', [1, 0, 0, 1], 6, 1, [['zneGcKb4-5w', 'Photosynthesis', 62]]],
      ['DNA and its replication', 'The double helix, base pairing, helicase, primase, polymerase and ligase, leading and lagging strand', [3, 2, 0, 2], 8, 3, [['3qNornx_fAI', 'DNA, RNA and the central dogma', 29], ['UDxaTm4ISg8', 'DNA replication', 39]]],
      ['From gene to protein', 'Transcription, RNA processing, the genetic code, translation, how genes are switched on and off', [1, 4, 0, 1], 10, 3, [['LUWl8S1H3UU', 'Transcription', 38]]],
      ['Cell division', 'The cell cycle, mitosis step by step, meiosis, crossing over, counting chromosomes', [0, 0, 0, 1], 8, 2, [['990-2GCx1KI', 'Cell cycle, mitosis and meiosis', 58]]],
      ['Inheritance', 'Mendel, Punnett squares, codominance, blood groups, X-linked traits, reading a pedigree', [3, 2, 0, 2], 12, 3, [['73cjloj6E88', 'Mendel, dominance and pedigrees', 60], ['dJdakDeZ-Js', 'Blood groups, linkage and sex-linked genes', 47]]],
      ['Mutation, evolution and biotechnology', 'Point and chromosome mutations, natural selection, PCR, restriction enzymes, cloning', [2, 1, 0, 2], 8, 2, []],
      ['Tissues and homeostasis', 'The four tissue types, negative feedback, control of temperature', [1, 0, 1, 1], 4, 1, []],
      ['Bones and muscles', 'Osteoblasts and osteoclasts, the sarcomere, how a muscle contracts', [1, 0, 4, 0], 7, 1, [['1pJdMxd0lps', 'Bones, joints and muscles', 81]]],
      ['Circulation and gas exchange', 'The path of the blood through the heart, blood cells, haemoglobin, the alveoli', [0, 0, 1, 2], 8, 1, [['Ynxb_BafXAY', 'Heart and circulation', 67], ['0ExISMd8a1U', 'Gas exchange', 73]]],
      ['Nerves', 'The neuron, the action potential, the synapse', [0, 0, 0, 0], 5, 0, []],
      ['Hormones', 'Which gland makes which hormone, insulin and glucagon, the pituitary', [2, 0, 1, 1], 5, 1, []],
      ['Digestion and the liver', 'Which enzyme works where, absorption in the small intestine, bile, the jobs of the liver', [0, 0, 1, 2], 5, 1, [['zAQssJkdIiQ', 'Digestive system', 76]]],
      ['Kidneys', 'The nephron, filtration and reabsorption, ADH', [0, 0, 0, 0], 4, 0, []],
      ['Immunity', 'Innate and adaptive immunity, B and T cells, antibodies, vaccines', [0, 0, 0, 0], 5, 0, []],
      ['Reproduction and life cycles', 'Gametes, the hormones of the menstrual cycle, fertilisation', [0, 0, 0, 0], 5, 0, []]
    ],
    chem: [
      ['Matter', 'States of matter, changes of state, mixtures and how to separate them', [1, 0, 0, 0], 2, 1, []],
      ['The atom', 'Protons, neutrons, electrons, isotopes, ions, electron configurations', [1, 0, 1, 2], 6, 3, []],
      ['The periodic table', 'Groups and periods, atomic radius, ionisation energy, electronegativity', [1, 0, 1, 0], 4, 1, []],
      ['Chemical bonds', 'Ionic, covalent and metallic bonds, polarity, Lewis structures', [0, 0, 2, 0], 6, 1, []],
      ['Shapes and forces between molecules', 'VSEPR shapes, sp, sp² and sp³, hydrogen bonds, boiling points', [3, 0, 0, 1], 5, 2, []],
      ['Names and families of compounds', 'Oxides, acids, bases and salts: from name to formula and back', [0, 1, 1, 1], 6, 2, []],
      ['The mole and chemical equations', 'Moles, molar mass, balancing, limiting reagent. You need it in five other chapters', [1, 3, 0, 0], 10, 2, []],
      ['Gases', 'PV = nRT, the laws of Boyle, Charles and Gay-Lussac, partial pressure', [1, 3, 1, 1], 6, 3, []],
      ['Solutions', 'Molarity, dilution, percentages, solubility', [0, 2, 0, 0], 6, 1, []],
      ['Energy and speed of reactions', 'Exothermic and endothermic, activation energy, catalysts, what changes the rate', [0, 0, 1, 2], 6, 2, []],
      ['Chemical equilibrium', 'The constant K, Le Chatelier', [1, 0, 1, 0], 6, 1, []],
      ['Acids and bases', 'Arrhenius, Brønsted and Lewis, pH, strong and weak, buffers, salts in water', [3, 3, 2, 2], 10, 3, []],
      ['Oxidation and reduction', 'Oxidation numbers, who loses and who gains, balancing redox equations', [1, 1, 2, 3], 9, 3, []],
      ['Carbon and hydrocarbons', 'Alkanes, alkenes, alkynes, benzene, isomers, naming', [1, 1, 1, 1], 7, 2, []],
      ['Functional groups', 'Alcohols, aldehydes, ketones, acids, esters, amines, amides', [1, 1, 0, 2], 8, 2, []],
      ['The molecules of life', 'Sugars, amino acids and fats, seen as chemistry', [0, 0, 2, 0], 4, 1, []]
    ],
    phys: [
      ['Units and vectors', 'SI units, prefixes, powers of ten, scalars and vectors', [0, 0, 0, 0], 2, 1, []],
      ['Motion in a straight line', 'Speed and velocity, acceleration, graphs of motion, free fall', [1, 0, 1, 2], 5, 3, []],
      ["Forces and Newton's laws", 'The three laws, weight, friction, drawing the forces', [0, 0, 1, 0], 5, 2, []],
      ['Curved motion and gravity', 'Two-dimensional motion, centripetal force, the law of gravitation', [0, 0, 1, 0], 4, 1, []],
      ['Work, energy and power', 'Kinetic and potential energy, conservation, power', [0, 1, 0, 2], 5, 3, []],
      ['Momentum and collisions', 'Impulse, conservation of momentum, elastic and inelastic', [1, 0, 0, 0], 3, 1, []],
      ['Moments and balance', 'Levers, torque, the centre of mass', [0, 0, 0, 0], 3, 1, []],
      ['Oscillations and waves', 'Period, frequency, wavelength, speed of a wave', [0, 2, 0, 1], 5, 2, []],
      ['Fluids', 'Density, pressure, Pascal, Archimedes, flow', [0, 0, 1, 1], 5, 2, []],
      ['Temperature and heat', 'Kelvin, specific heat, latent heat, how heat travels', [1, 0, 0, 0], 3, 1, []],
      ['Gases and thermodynamics', 'Gas laws, work and heat, the first and the second law', [1, 1, 0, 0], 5, 2, []],
      ['Electric charge and field', "Coulomb's law, the electric field, potential, capacitors", [1, 0, 0, 1], 5, 3, []],
      ['Current and circuits', "Ohm's law, resistors in series and in parallel, power", [0, 1, 2, 0], 6, 3, []],
      ['Magnetism and induction', 'Force on a moving charge and on a wire, induced current', [0, 1, 0, 0], 4, 1, []]
    ],
    math: [
      ['Numbers and sets', 'Sets of numbers, order of operations, factors, union and intersection', [0, 0, 1, 0], 3, 1, []],
      ['Percentages and ratios', 'Percentage change, averages, turning words into an equation', [1, 0, 1, 0], 4, 2, []],
      ['Powers and roots', 'Laws of powers, scientific notation, simplifying roots', [1, 1, 0, 0], 3, 2, []],
      ['Logarithms', 'The definition, the three laws, simple log equations', [0, 1, 0, 1], 4, 2, []],
      ['Polynomials and algebraic fractions', 'Factoring, special products, cancelling correctly', [0, 0, 1, 0], 4, 1, []],
      ['Equations and systems', 'Linear, quadratic, systems, when there is no solution', [0, 0, 2, 0], 5, 2, []],
      ['Inequalities', 'Sign charts, quadratics, fractions, roots. The only maths topic that came in all four papers', [2, 1, 1, 2], 6, 3, []],
      ['Functions and graphs', 'Domain and range, shifts, exponential and log graphs', [1, 0, 0, 0], 5, 1, []],
      ['Trigonometry', 'The unit circle, sine and cosine of the main angles, basic identities', [1, 1, 1, 0], 6, 3, []],
      ['Triangles and polygons', 'Pythagoras, similar triangles, areas, angles', [0, 0, 0, 0], 3, 1, []],
      ['The circle', 'Arc, sector, tangent, angles in a circle', [0, 1, 0, 0], 2, 1, []],
      ['Solids', 'Volume and surface of prism, cylinder, cone and sphere', [0, 1, 0, 0], 3, 1, []],
      ['Coordinates and conics', 'Slope, distance, line equations, circle and parabola', [1, 0, 0, 2], 6, 3, []],
      ['Counting and probability', 'Permutations, combinations, dice and balls, independent events', [1, 1, 0, 1], 6, 3, []],
      ['Statistics', 'Mean, median, mode, reading a graph', [0, 0, 0, 0], 2, 1, []]
    ],
    logic: [
      ['Reading a text', 'Main idea, what the text says and what it does not say', [1, 1, 4, 3], 7, 3, []],
      ['Sentences with "if"', 'The contrapositive, the opposite of "all" and of "at least one"', [0, 1, 2, 1], 4, 3, []],
      ['Numbers in words', 'Percentages, ratios and sequences hidden in a short story', [0, 2, 0, 2], 4, 3, []],
      ['Step-by-step puzzles', 'Who sits where, clocks, cubes, arrangements', [2, 0, 3, 1], 5, 3, []],
      ['Sentences with "all" and "some"', 'Draw the circles, then answer', [0, 0, 0, 1], 2, 2, []],
      ['Tables and graphs', 'Finding the one number you need', [1, 1, 0, 0], 2, 2, []],
      ['Institutions and economy', 'The EU, the UN, how a state works, basic economic terms', [1, 0, 0, 1], 3, 1, []],
      ['History and literature', 'The world wars, main dates of the twentieth century, famous novels', [2, 2, 0, 0], 3, 1, []],
      ['Arguments', 'Conclusion, assumption, flaw', [2, 0, 0, 0], 1, 1, []],
      ['Grammar and shapes', 'Small grammar points, folding and turning shapes', [0, 2, 0, 0], 1, 1, []],
      ['Other general knowledge', 'Art, music, science, countries. Only if you have time', [0, 0, 0, 0], 2, 0, []]
    ]
  };
  /* id: [name, city for the title, non-EU 2025, non-EU 2026, EU 2026 third round]. Same figures as the cut-offs guide. */
  var UNI = {
    milan: ['Milan (Statale)', 'Milan', 72.9, 80.6, 74.2], bologna: ['Bologna', 'Bologna', 71.1, 77.9, 70.4], sapienza: ['Rome La Sapienza', 'Rome', 65.8, 75.7, 72.6],
    pavia: ['Pavia', 'Pavia', 71.9, 75.3, 70.0], bicocca: ['Milano-Bicocca', 'Bergamo', 65.1, 75.2, 71.9], federico: ['Naples Federico II', 'Naples', 63.1, 74.5, 68.8],
    turin: ['Turin', 'Turin', 67.1, 73.8, 70.0], medtech: ['Padova MedTech', 'Padova', null, 73.7, 68.0], marche: ['Marche (Ancona)', 'Ancona', 58.2, 73.0, 67.4],
    padova: ['Padova', 'Padova', 65.4, 72.9, 68.0], parma: ['Parma', 'Parma', 67.6, 71.5, 67.7], messina: ['Messina', 'Messina', 57.8, 70.8, 65.0],
    torvergata: ['Rome Tor Vergata', 'Rome', 69.1, 70.7, 67.7], vanvitelli: ['Naples Vanvitelli', 'Naples', 66.2, 70.4, 66.6], bari: ['Bari', 'Bari', 50.9, 69.9, 65.8],
    catania: ['Catania', 'Catania', 61.6, 69.6, 65.1], cagliari: ['Cagliari', 'Cagliari', 54.7, 61.5, 64.7], florence: ['Florence (EU only)', 'Florence', null, null, 68.0]
  };
  /* Visa pre-enrolment deadlines of the 2026 cycle, where we found them in the university's own notice or in two sources */
  var PRE = { sapienza: '30 June', messina: '20 July', catania: '31 July, and it stopped accepting earlier because the limit was reached', pavia: '31 August', turin: '11 September' };
  /* Scholarship application deadlines of the 2026 cycle */
  var DSU = { sapienza: ['Lazio', '22 July'], torvergata: ['Lazio', '22 July'], bologna: ['Emilia-Romagna', '24 August'], parma: ['Emilia-Romagna', '24 August'], turin: ['Piedmont', '4 September'], pavia: ['Pavia', '15 September'] };

  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DAY = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  function day(y, m, d) { return new Date(y, m, d, 12); }
  function add(d, n) { return day(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function diff(a, b) { return Math.round((b - a) / 864e5); }
  function monday(d) { var x = day(d.getFullYear(), d.getMonth(), d.getDate()), w = (x.getDay() + 6) % 7; return w ? add(x, 7 - w) : x; }
  function readyFor(y) { var d = day(y, 8, 13); return add(d, -d.getDay()); }            /* last Sunday up to 13 September */
  function examYear(start) { var y = start.getFullYear(); return diff(start, readyFor(y)) < 20 ? y + 1 : y; }
  function fmt(d, y) { return d.getDate() + ' ' + MON[d.getMonth()] + (y ? ' ' + d.getFullYear() : ''); }
  function sum(a, f) { return a.reduce(function (s, x) { return s + (f ? f(x) : x); }, 0); }
  function join(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1].replace(/^([A-Z])(?=[a-z])/, function (x) { return x.toLowerCase(); }); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function tot(c) { return sum(c[2]); }

  var WEAK = [1.25, 1, .65], LEVEL = [1, .6, .28];
  var DAYS = { 6: [0, 2, 4, 5], 10: [0, 1, 3, 4, 5] }, PER = { 6: 2, 10: 2, 15: 2, 20: 3, 25: 3, 35: 4 };

  function build(a) {
    var start = a.start, year = examYear(start), ready = readyFor(year), W = Math.round((diff(start, ready) + 1) / 7);
    var days = DAYS[a.hr] || [0, 1, 2, 3, 4, 5], per = PER[a.hr] || 2, mins = Math.round(a.hr * 60 / (days.length * per) / 5) * 5;
    var wk = [], i;
    for (i = 0; i < W; i++) {
      var f = add(start, 7 * i), mid = add(f, 3), light = a.busy.indexOf(mid.getMonth()) >= 0;
      wk.push({ i: i, from: f, to: add(f, 6), light: light, h: light ? a.hr / 2 : a.hr });
    }
    var fin = W >= 8 ? 2 : 1, avail = W - fin;
    var ch = {}, need = 0;
    ORDER.forEach(function (k) {
      ch[k] = CH[k].map(function (c, j) { return { k: k, j: j, n: c[0], what: c[1], q: c[2], tot: tot(c), pri: c[4], v: c[5], h: c[3] * .8 * WEAK[a.st[k]] * LEVEL[a.lv] }; });
      need += sum(ch[k], function (c) { return c.h; });
    });
    var M = clamp(Math.round(avail * [.24, .28, .4][a.lv]), 1, a.lv === 2 ? 12 : 8);
    var lo = Math.max(1, Math.round(avail * [.42, .3, .12][a.lv])), hi = Math.max(1, Math.round(avail * [.64, .5, .25][a.lv])), L = 0, cap = 0;
    while (L < hi && (L < lo || cap * .85 < need)) cap += wk[L++].h;
    if (L + M > avail) L = Math.max(1, avail - M);
    cap = sum(wk.slice(0, L), function (w) { return w.h; }) * .85;
    var P = avail - L - M, ratio = cap / need, hoursAll = Math.round(sum(wk, function (w) { return w.h; }));
    var pace = ratio >= .9 ? 'calm' : ratio >= .6 ? 'steady' : ratio >= .38 ? 'tight' : 'short';
    if (pace === 'tight' || pace === 'short') ORDER.forEach(function (k) { ch[k].forEach(function (c) { if (c.pri === 0 || (pace === 'short' && c.pri === 1)) { c.brief = true; c.h *= .35; } }); });
    /* hours a week that would make the learning part calm */
    var better = null; [10, 15, 20, 25, 35].some(function (h) { if (h > a.hr && need / .85 / (hi - .5 * wk.slice(0, hi).filter(function (w) { return w.light; }).length) <= h * 1.02) { better = h <= a.hr + 10 ? h : null; return true; } });

    /* the weeks themselves (chapters, days) are filled in inside the student login: mock-bank/plan.js */
    for (i = 0; i < W; i++) { wk[i].type = i < L ? 'learn' : i < L + P ? 'drill' : i < avail ? 'paper' : 'last'; if (i >= avail) { wk[i].light = false; wk[i].final = i === W - 1; } }
    var papers = []; if (P) papers.push({ w: L + P - 1, n: 'Ministry paper 2023', real: 1 });
    /* Full papers */
    var two = a.hr >= 20, slots = [];
    for (i = L + P; i < avail; i++) { if (two && i >= avail - 3 && !wk[i].light) slots.push([i, 2]); slots.push([i, days[days.length - 1]]); }
    if (!P) { slots[0].name = 'Ministry paper 2023'; }
    var free = slots.filter(function (s) { return !s.name; });
    if (free.length) free[0].name = 'Ministry paper 2024'; if (free.length > 2) free[Math.floor(free.length / 2)].name = 'Ministry paper 2025'; else if (free.length === 2) free[1].name = 'Ministry paper 2025';
    var num = 0; slots.forEach(function (s) { var real = !!s.name; if (!real) s.name = 'Full mock ' + (++num); papers.push({ w: s[0], d: s[1], n: s.name, real: real }); });
    papers.push({ w: W - fin, n: 'Ministry paper 2026', real: 1, last: 1 });
    var stages = [], half = L >= 6 ? Math.ceil(L / 2) : 0;
    function st(key, t, goal, done, f, n) { if (n > 0) stages.push({ key: key, t: t, goal: goal, done: done, f: f, n: n, h: Math.round(sum(wk.slice(f, f + n), function (w) { return w.h; })) }); }
    if (a.lv === 2) st('gaps', 'Find the gaps', 'Test yourself on every chapter first. Study only the ones that fail the test.', 'every chapter has had at least 15 questions, and you know which ones are below 60%.', 0, L);
    else if (half) {
      st('base', 'Build the base', a.lv ? 'Go back over the first half of the syllabus in the right order, and close what you skipped the first time.' : 'Learn the first half of the syllabus in the right order. Cells and energy first, because everything else in Biology stands on them.', 'you get 60% or more in 20 mixed questions from the chapters you finished.', 0, half);
      st('finish', 'Finish the syllabus', 'The second half: genes, the human body, reactions, electricity. The old chapters come back every week, so you do not lose them.', 'every chapter is ticked and your checkpoint is at 60% or more.', half, L - half);
    } else st('base', 'Learn what counts most', 'One pass through the syllabus. The chapters that gave the most questions get the most hours.', 'you get 60% or more in 20 mixed questions from the chapters you finished.', 0, L);
    st('drill', 'Turn knowledge into marks', 'No new chapters. You answer timed sets, and the chapters that gave the most questions come first.', 'your timed sets are at 70% in Biology and Chemistry.', L, P);
    st('paper', 'Sit full papers', 'One full paper a week under exam conditions' + (two ? ', two in the last weeks' : '') + '. The days between the papers repair what the last one showed.', 'your average over the last three papers is at your target score.', L + P, M);
    st('last', fin === 2 ? 'The last two weeks' : 'The last week', 'Less every day. You repeat what you know and arrive rested.', 'the exam is in front of you.', avail, fin);

    var goal = target(a.uni, a.ap);
    return { a: a, W: W, year: year, start: start, ready: ready, hours: hoursAll, need: Math.round(need), ratio: ratio, pace: pace, better: better, wk: wk, stages: stages, papers: papers, goal: goal, need2: rights(goal.T, a.st), mins: mins, per: per, days: days, ch: ch, L: L, P: P, M: M, avail: avail, slots: slots };
  }

  /* Target score: the higher of the last two cut-offs plus 3 points, as in the cut-offs guide */
  function target(u, ap) {
    var x = UNI[u];
    if (x && ap === 'eu' && x[4]) return { T: Math.round(x[4] + 3), cut: x[4], uni: x[0], city: x[1] };
    if (x && ap !== 'eu' && x[3]) return { T: Math.round(Math.max(x[2] || 0, x[3]) + 3), cut: x[3], cut25: x[2], uni: x[0], city: x[1] };
    var T = ap === 'eu' ? 72 : 76, col = ap === 'eu' ? 4 : 3, all = Object.keys(UNI).filter(function (k) { return UNI[k][col]; });
    return { T: T, open: all.filter(function (k) { return UNI[k][col] <= T; }).length, all: all.length };
  }
  function rights(T, st) {
    var W = 4, R; for (; W >= 0; W--) { R = Math.ceil((T + .4 * W) / 1.5 - 1e-9); if (R + W <= 60) break; } W = Math.max(0, W); R = Math.min(60, R);
    var miss = 60 - R, q = { bio: 23, chem: 15, pm: 13, logic: 9 }, w = { bio: 23 * .85 * WEAK[st.bio], chem: 15 * WEAK[st.chem], pm: 13 * 1.35 * (WEAK[st.phys] + WEAK[st.math]) / 2, logic: 9 * 1.3 * WEAK[st.logic] }, m = { bio: 0, chem: 0, pm: 0, logic: 0 };
    var s = w.bio + w.chem + w.pm + w.logic;
    for (var i = 0; i < miss; i++) { var b = Object.keys(q).reduce(function (a, k) { return w[k] / s * miss - m[k] > w[a] / s * miss - m[a] ? k : a; }); m[b]++; }
    return { R: R, W: W, B: 60 - R - W, by: { bio: 23 - m.bio, chem: 15 - m.chem, pm: 13 - m.pm, logic: 9 - m.logic } };
  }

  /* Papers and applications. [from month, short date, station name, title, text, guide, ics date] */
  function admin(p) {
    var y = p.year, a = p.a, u = a.uni, eu = a.ap === 'eu', dsu = DSU[u], out = [];
    function s(o) { if (o.end && a.start > o.end) { o.m = 'Now, if you have not done it'; o.md = 'now'; o.d = a.start; } out.push(o); }
    if (!eu) {
      s({ m: 'Now to February', md: 'now', map: 'Diploma, passport', t: 'Check two things that can stop everything', x: 'You need a school diploma after at least 12 years of schooling, and a passport that will still be valid next autumn. If your school system has 11 years, write to the university now and ask what they accept.', d: day(y, 0, 20), end: day(y, 2, 1) });
      s({ m: 'February to April', md: 'Feb to Apr', map: 'English certificate', t: 'Book an English test, level B2', x: 'Several universities ask for a B2 certificate during pre-enrolment or enrolment. Read which tests your university accepts before you pay for one.', d: day(y, 1, 15), end: day(y, 4, 1) });
      s({ m: 'March to June', md: 'Mar to Jun', map: 'Translated papers', t: 'Prepare the diploma and the income papers', x: 'Diploma: Italian translation, plus a CIMEA statement or a Declaration of Value, whichever your university wants. Income: last year\'s family income papers, legalised and translated, for the scholarship. They often take two to four months, so start early.', g: ['isee-parificato', 'How the income papers work'], d: day(y, 2, 1), end: day(y, 6, 1) });
      s({ m: 'From May', md: 'from May', map: 'Pre-enrol at one university', key: 1, t: 'Pre-enrol on Universitaly, as early as you can', x: 'You can choose only one university. Since 2026 a university may approve only as many pre-enrolments as its places for foreign students plus 20%, and then the portal closes. Late applicants can lose their place in the queue before the exam. ' + (PRE[u] ? 'In 2026 the deadline at ' + UNI[u][0] + ' was ' + PRE[u] + '.' : 'In 2026 the deadlines ran from 30 June (La Sapienza) to 11 September (Turin). ' + (UNI[u] ? 'Ask ' + UNI[u][0] + ' for its 2027 date in May.' : 'Check the date of your university in May.')), g: ['imat-universities-compared', 'Compare the universities'], d: day(y, 4, 3) });
    } else {
      s({ m: 'January to March', md: 'Jan to Mar', map: 'Look at universities', t: 'Make your list of universities', x: 'EU candidates rank several universities in order of preference, so you do not have to bet on one. Put them in the order you really want. A safe choice at the end costs you nothing.', g: ['imat-universities-compared', 'Compare the universities'], d: day(y, 0, 20), end: day(y, 2, 1) });
      s({ m: 'March to June', md: 'Mar to Jun', map: 'Income papers (ISEE)', t: 'Prepare the income papers', x: 'The scholarship depends on your ISEE. If your family earns outside Italy you need the ISEE parificato, with translated papers, and that often takes two to four months.', g: ['isee-parificato', 'How the income papers work'], d: day(y, 2, 1), end: day(y, 6, 1) });
    }
    s({ m: 'June to September', md: 'Jun to Sep', map: 'Scholarship', key: 1, t: 'Apply for the regional scholarship (DSU)', x: 'Most regions close the application before the exam results are out, and many before the exam. ' + (dsu ? 'In 2026 the region of ' + dsu[0] + ' closed on ' + dsu[1] + '.' : 'In 2026 the deadlines ran from 22 July (Lazio) to 30 September.') + ' Look for the new call in June' + (eu ? '.' : ' and check whether you can apply before you are enrolled.'), g: ['scholarship-agencies-by-city', 'Which agency belongs to which city'], d: day(y, 5, 10) });
    s({ m: 'Early August', t: 'Read the Ministry\'s decree', x: 'It fixes the exam date, the places and the rules for ' + y + '. In 2026 it came out on 6 August. When it is out, move the last two weeks of your plan so that they end on the exam day.', d: day(y, 7, 6) });
    s({ m: 'Late August to early September', md: 'late Aug', map: 'Register for the IMAT', key: 1, t: 'Register for the IMAT on Universitaly', x: 'The window is short: in 2026 it was 26 August to 9 September, 15:00 Italian time. Pay the fee the same day and save the receipt.' + (eu ? ' Your list of universities is fixed when the window closes.' : ''), d: day(y, 7, 26) });
    s({ m: 'September', map: '', exam: 1, t: 'Sit the IMAT', x: '60 questions in 100 minutes. The date for ' + y + ' is not official yet. The last three were 17 September 2024, 17 September 2025 and 29 September 2026.', g: ['imat-scoring-strategy', 'When to guess and when to leave blank'], d: day(y, 8, 14) });
    if (!eu) {
      s({ m: 'October', t: 'Results and enrolment', x: 'Each university publishes its own list for non-EU candidates. The time to enrol can be less than a week: Milano-Bicocca gave six days in 2026. Look at the page every day.', g: ['non-eu-application-timeline', 'The full non-EU timeline'], d: day(y, 9, 8) });
      s({ m: y === 2027 ? 'By 31 October 2027' : 'October to November', key: 1, t: 'Apply for the study visa', x: y === 2027 ? 'The Ministry has already set the last day for visa applications for this intake: 31 October 2027, one month earlier than in 2026. The 2026 lists came out only at the end of October, so your papers must be ready before the results. A separate notice for Medicine may change the details.' : 'Have every paper ready before the results, because the time between the list and the visa deadline is very short.', d: day(y, 9, 1) });
      s({ m: 'After you arrive', t: 'Ask for your residence permit', x: 'You have 8 working days after you enter Italy. You start at a post office, and the receipt counts as your permit until the card is ready.', d: null });
    } else s({ m: 'October to November', t: 'Follow the national ranking', x: 'In 2026 the ranking came on 26 October and the first new round on 3 November. Places keep moving, so check every update and confirm on time. You need at least 20 points to be ranked.', g: ['eu-vs-non-eu-admissions', 'How the EU ranking works'], d: day(y, 9, 26) });
    return out;
  }

  function code(a) {
    var s = a.start; return ['rm2=' + a.ap, s.getFullYear() * 10000 + (s.getMonth() + 1) * 100 + s.getDate(), a.hr, a.lv, ORDER.map(function (k) { return a.st[k]; }).join(''), a.busy.length ? a.busy.map(function (m) { return m + 1; }).join('-') : 0, a.uni || 'x', encodeURIComponent(a.country || '')].join('.');
  }
  function decode(h, now) {
    var m = h.match(/^#?rm2=(eu|non_eu)\.(\d{8})\.(6|10|15|20|25|35)\.([012])\.([012]{5})\.([\d-]+)\.([a-z]+)\.(.*)$/), st = {}, c = '';
    function country(x) { try { return decodeURIComponent(x); } catch (e) { return ''; } }
    if (m) {
      ORDER.forEach(function (k, i) { st[k] = +m[5][i]; });
      var d = day(+m[2].slice(0, 4), +m[2].slice(4, 6) - 1, +m[2].slice(6)); if (isNaN(d)) return null;
      return { ap: m[1], start: monday(d), hr: +m[3], lv: +m[4], st: st, busy: m[6] === '0' ? [] : m[6].split('-').map(function (x) { return x - 1; }).filter(function (x) { return x >= 0 && x < 12; }), uni: UNI[m[7]] ? m[7] : '', country: country(m[8]) };
    }
    m = h.match(/^#?rm=([a-z_]+)\.(\d+)\.(\d+)\.(\d)\.([a-z]+)\.(.*)$/); if (!m) return null;           /* links from the first version */
    ORDER.forEach(function (k) { st[k] = m[5] === k || (m[5] === 'phys' && k === 'math') ? 0 : 1; });
    return { ap: m[1] === 'eu' ? 'eu' : 'non_eu', start: monday(now), hr: PER[m[3]] ? +m[3] : 15, lv: Math.min(2, +m[4]), st: st, busy: [], uni: '', country: country(m[6]) };
  }
  /* The journey from A to Z. The free page and the student login both draw it from here. to(id) gives the link of a stop, or nothing for a plain picture */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function range(a, b) { return (a.getMonth() === b.getMonth() ? a.getDate() : fmt(a)) + ' to ' + fmt(b); }
  function journey(p) {
    var eu = p.a.ap === 'eu', w = p.wk;
    return {
      study: p.stages.map(function (s, i) { return { t: s.t, d: range(w[s.f].from, w[s.f + s.n - 1].to), id: 'st' + (i + 1), n: i ? String(i + 1) : 'A' }; }),
      papers: admin(p).filter(function (x) { return x.map; }),
      end: [{ t: 'The IMAT', d: 'September ' + p.year, x: 1, id: 'papers' }, { t: eu ? 'National ranking' : 'Results', d: 'late October', id: 'papers' }, { t: eu ? 'Confirm your place' : 'Study visa', d: eu ? 'October, November' : p.year === 2027 ? 'by 31 October' : 'October, November', id: 'papers' }, { t: 'First day in ' + (p.goal.city || 'Italy'), d: 'autumn ' + p.year, n: 'Z' }]
    };
  }
  function heading(p) { var c = p.a.country, city = p.goal.city || 'Italy'; return c && !/^Other/.test(c) && c !== 'Italy' ? 'From ' + esc(c) + ' to medicine in ' + city : 'Your road to medicine in ' + city; }
  function road(p) { return 'on <b>Monday ' + p.start.getDate() + ' ' + MONTH[p.start.getMonth()] + '</b>. You are ready by <b>' + p.ready.getDate() + ' ' + MONTH[p.ready.getMonth()] + ' ' + p.ready.getFullYear() + '</b>. Between the two lie <b>' + p.W + ' weeks</b>, about <b>' + p.hours + ' hours</b> of study and ' + ['', 'one stage', 'two stages', 'three stages', 'four stages', 'five stages'][p.stages.length] + '.'; }
  function wrap(t, n) { var o = [], l = ''; t.split(' ').forEach(function (x) { if ((l + ' ' + x).trim().length > n && l) { o.push(l); l = x; } else l = (l + ' ' + x).trim(); }); o.push(l); return o; }
  function map(p, to, W) {
    W = W || 1160; to = to || function () {};
    var small = W < 1100, cw = small ? 8.3 : 9, j = journey(p), n = j.study.length, cols = n + j.end.length, g = (W - 110) / (cols - 1), x = function (i) { return 50 + g * i; }, y1 = 66, low = 0, xe = x(n), h = '', over = '';
    function open(id) { var u = id && to(id); return u ? '<a href="' + u + '" data-go="' + id + '">' : '<g>'; } function close(id) { return id && to(id) ? '</a>' : '</g>'; }
    function text(L, cx, y, cls) { return L.map(function (l, i) { return '<text class="nm' + cls + '" x="' + cx + '" y="' + (y + 20 * i) + '" text-anchor="middle">' + esc(l) + '</text>'; }).join(''); }
    j.study.concat(j.end).forEach(function (s, i) {
      var cx = x(i), big = s.n === 'Z' || s.n === 'A' || s.x, L = wrap(s.t, Math.max(11, Math.floor(g / cw)));
      over += open(s.id) + '<circle cx="' + cx + '" cy="' + y1 + '" r="' + (big ? 25 : 19) + '" fill="' + (s.x ? '#4d7cff' : '#fff') + '" stroke="' + (s.x ? '#fff' : i < n ? '#4d7cff' : '#fff') + '" stroke-width="7"/>' + (s.n ? '<text x="' + cx + '" y="' + (y1 + 7) + '" text-anchor="middle" style="fill:#0b1d3a;font:800 ' + (big ? 22 : 18) + 'px var(--hd)">' + s.n + '</text>' : s.x ? '<text x="' + cx + '" y="' + (y1 + 5) + '" text-anchor="middle" style="font:800 13px var(--hd)">IMAT</text>' : '<circle cx="' + cx + '" cy="' + y1 + '" r="6" fill="#0b1d3a"/>');
      if (s.x) over += '<text class="dt" x="' + cx + '" y="' + (y1 - 38) + '" text-anchor="middle">' + s.d + '</text>';
      else { over += text(L, cx, y1 + 52, ''); var D = small ? wrap(s.d, 16) : [s.d]; D.forEach(function (d, k) { over += '<text class="dt" x="' + cx + '" y="' + (y1 + 51 + 20 * L.length + 17 * k) + '" text-anchor="middle">' + esc(d) + '</text>'; }); if (i < n) low = Math.max(low, L.length * 20 + D.length * 17); }
      over += close(s.id);
    });
    var y2 = Math.max(214, y1 + 51 + low + 20), px = j.papers.length, g0 = 62, g1 = xe - g * .62, step = px > 1 ? (g1 - g0) / (px - 1) : 0, deep = 0;
    h += '<path d="M' + x(0) + ' ' + y1 + 'H' + xe + '" stroke="#4d7cff" stroke-width="10" fill="none"/><path d="M' + xe + ' ' + y1 + 'H' + x(cols - 1) + '" stroke="#fff" stroke-width="10" fill="none"/>';
    h += '<path d="M' + (g0 - 30) + ' ' + y2 + 'H' + (xe - 46) + 'Q' + xe + ' ' + y2 + ' ' + xe + ' ' + (y2 - 46) + 'V' + y1 + '" stroke="#d4a94e" stroke-width="10" fill="none" stroke-linecap="round"/>';
    j.papers.forEach(function (s, i) { var cx = g0 + step * i, L = wrap(s.map, Math.min(14, Math.max(11, Math.floor(step / cw)))); deep = Math.max(deep, L.length); h += open('papers') + '<circle cx="' + cx + '" cy="' + y2 + '" r="11" fill="#0b1d3a" stroke="#d4a94e" stroke-width="6"/>' + text(L, cx, y2 + 38, ' gd') + '<text class="dt" x="' + cx + '" y="' + (y2 + 37 + 20 * L.length) + '" text-anchor="middle">' + esc(s.md || s.m) + '</text>' + close('papers'); });
    return '<svg class="jmap' + (small ? ' sm' : '') + '" viewBox="0 0 ' + W + ' ' + (y2 + 44 + 20 * deep) + '" role="img" aria-label="Map of the journey from the first study week to the first day at university">' + h + over + '</svg>';
  }
  function mapList(p, to) {
    to = to || function () {};
    var j = journey(p), li = [], n = j.study.length, k = 0;
    function row(cls, id, i, b, s) { var u = id && to(id), x = '<i>' + i + '</i><b>' + esc(b) + '</b><span>' + s + '</span>'; li.push('<li class="' + cls + '">' + (u ? '<a href="' + u + '" data-go="' + id + '">' + x + '</a>' : x) + '</li>'); }
    j.study.forEach(function (s, i) { row('', s.id, s.n, s.t, s.d); var upto = Math.round((i + 1) * j.papers.length / n), q; while (k < upto) { q = j.papers[k++]; row('p', 'papers', '', q.map, q.m); } });
    j.end.forEach(function (s) { row(s.x ? 'x' : '', '', s.n || (s.x ? '!' : ''), s.t, s.d); });
    return '<ol class="jlist">' + li.join('') + '</ol>';
  }
  return { SUB: SUB, ORDER: ORDER, CH: CH, join: join, sum: sum, UNI: UNI, MON: MON, MONTH: MONTH, DAY: DAY, build: build, admin: admin, code: code, decode: decode, monday: monday, add: add, diff: diff, fmt: fmt, day: day, examYear: examYear, readyFor: readyFor, tot: tot, heading: heading, road: road, map: map, mapList: mapList };
})();
if (typeof module !== 'undefined') module.exports = RM;
