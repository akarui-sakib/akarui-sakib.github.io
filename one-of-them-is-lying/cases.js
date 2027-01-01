const diamond = {
  id: '001',
  title: 'The Missing Diamond',
  level: 1,
  loc: 'Blackwood Manor',
  time: '21:14',
  lead: 'The orchestra holds its last note. Upstairs, a single lamp shines on an empty square of velvet.',
  story:
    'The North Star, on loan from the city museum, has vanished during a private auction. Five people had access. Reconstruct the minutes from 21:10 to 21:16. All recorders share the bureau clock.',
  people: [
    person(
      0,
      'Richard Vale',
      57,
      'Mansion owner',
      'Overconfident',
      'Host and guarantor of the loan',
      'I never entered the jewelry room tonight.',
      [
        'I was in the library at nine. Check the auction photographs.',
        'An empty chair where the bank manager should have been.',
        'Sophia, before the toast. She wanted a private viewing.',
        'My family has hosted the sale for thirty years.',
        'The bank called in my loan. That hardly makes me a thief.',
        'You have a number on a slip of film. Have you checked whose it is?',
        'Ask the photographer for the original contact sheet.',
      ],
      true,
    ),
    person(
      1,
      'Sophia Reed',
      31,
      'Guest',
      'Evasive',
      'Underbidder at the auction',
      'I was at the piano from 21:12 through 21:15. Daniel brought me water.',
      [
        'On the piano bench. I could hear the rain through the music.',
        'A white sleeve and a glass, just as I missed a note.',
        'Daniel. He waited until I put the glass down.',
        'I wanted the stone for my collection. My bid fell short.',
        'I asked Richard to let me see it alone before the toast. He refused.',
        'Look at my hands. I play the bass line with my left.',
        'The concert reel runs straight through the last piece.',
      ],
    ),
    person(
      2,
      'Daniel Holt',
      24,
      'Waiter',
      'Nervous',
      'Served the final toast',
      'I gave Sophia water at 21:13. At 21:14 I was still beside the piano.',
      [
        'Beside the piano. I was waiting for the empty glass.',
        'Sophia nearly knocked it over with her elbow.',
        'Sophia. I took the glass back when she finished.',
        'The steward sent me over when she started coughing.',
        'I pocketed a tip. House rules say we split them.',
        'Yes, that is me on the reel. The jacket is too big.',
        'Look just left of the piano lid when she reaches for the water.',
      ],
    ),
    person(
      3,
      'Margaret Bell',
      59,
      'Housekeeper',
      'Calm',
      'Keeper of the linen keys',
      'I was in the laundry with both hands on the press at 21:14.',
      [
        'Downstairs. The press takes two minutes per sheet.',
        'A scorch on a napkin. Someone put out a cigar on it.',
        'Nobody during that cycle. The laundry is a one-person station.',
        'I needed fresh linen for the supper tables.',
        'I kept a spare linen key after the steward asked for it back.',
        'Both levers must stay down or the rollers stop.',
        'The safety camera faces the operator, not the cloth.',
      ],
    ),
    person(
      4,
      'James Cross',
      44,
      'Security guard',
      'Aggressive',
      'Assigned to the gate',
      'I opened the front gate for a van at 21:14. I stayed there until 21:16.',
      [
        'In the gate booth. It is a long walk from the house.',
        'A blue van with a cracked headlamp.',
        'The driver. I made him sign the register.',
        'I had orders to check every delivery.',
        'I left the upstairs monitor unattended. Put that in your report.',
        'Watch the whole gate reel. You can see my face in the booth.',
        'Match the van to the driver’s signed account.',
      ],
    ),
  ],
  clues: [
    clue(
      'Pressure strip',
      'Velvet stand',
      '21:14',
      0,
      'The calibrated tray loses the exact weight of the diamond at 21:14. The intact mechanical latch can only be lifted by hand inside the room.',
    ),
    clue(
      'Concert reel',
      'Desk · reel box',
      '21:12',
      2,
      'Continuous film, 21:12–21:15. Sophia plays piano throughout. Daniel serves her water at 21:13 and stands beside her until 21:15.',
      [1, 2],
    ),
    clue(
      'Safety still',
      'Desk · photographs',
      '21:14',
      1,
      'The laundry camera shows Margaret looking up, both hands on the press levers at 21:14.',
      [3],
    ),
    clue(
      'Delivery statement',
      'Gate file',
      '21:14',
      4,
      'The driver identifies James as the guard who raised the barrier at 21:14. Attached continuous booth film shows James there until 21:16.',
      [4],
    ),
    clue(
      'Threshold trace',
      'Door frame',
      '21:13',
      6,
      'The room was empty at 21:10. The only doorway records live palm 47 entering at 21:13 and exiting at 21:15. No other crossings. Windows remain sealed.',
    ),
    clue(
      'Enrollment ledger',
      'Desk · register',
      '20:00',
      3,
      'Tonight’s verified live palm assignments, unique and non-transferable. 41 James, 44 Daniel, 47 Richard, 49 Margaret, 52 Sophia.',
      [0, 1, 2, 3, 4],
    ),
    clue(
      'Auction schedule',
      'Clock cabinet',
      '21:00',
      5,
      'A library photograph places Richard there at 21:00. A bank notice in the same envelope calls his loan due tomorrow. The library is thirty seconds from the display.',
      [0],
      true,
    ),
  ],
  proof: [4, 5],
  hints: [
    'Start with the doorway. A record of entry matters even if it has no name.',
    'Pair the live palm number with the registration ledger on the board.',
  ],
  ending:
    'Richard entered at 21:13. Live palm 47 belongs to him, so his absolute denial fails. He was the only person inside when the tray lost the stone at 21:14. Only a hand inside could open it. He took the museum diamond and left at 21:15. His earlier library appearance is real, and the loan suggests a motive. The concert film confirms both Sophia and Daniel, the press photograph confirms Margaret, and the driver and booth film confirm James.',
  epilogue: 'Inside the empty mount you find a shipping label addressed to the Blackwood archives.',
};
const stories = [diamond];
// The archive files use the bureau's evidence room to reconstruct off-site events.
const archive = {
  id: '002',
  level: 1,
  title: 'The Unsent Letter',
  loc: 'Blackwood Archives',
  time: '08:30',
  lead: 'By morning, the address on the mount has led you to a post room. The furnace is still warm.',
  story:
    'Someone burned the original shipping order. Five staff members were working. A local bell and an electric recorder disagree. Use bureau time for the incident.',
  people: [
    person(
      5,
      'Iris Dale',
      34,
      'Reporter',
      'Nervous',
      'Researching the loan',
      'I signed in just before the half-hour bell.',
      [
        'At reception. I had to borrow a pen.',
        'The clerk pointed to the visitor line.',
        'The reception clerk.',
        'I was tracing the museum’s lender.',
        'My editor wanted me to steal a copy.',
        'That flourish is mine. I always finish with a loop.',
        'Check which clock the clerk used.',
      ],
    ),
    person(
      6,
      'Peter Shaw',
      65,
      'Archivist',
      'Calm',
      'Filed the order',
      'I put the order in the red chute at 08:25 bureau time.',
      [
        'At the dispatch desk.',
        'The seal caught briefly on the rim.',
        'I worked alone at the desk.',
        'Red means confidential delivery.',
        'I made a carbon copy against instructions.',
        'Look for the wax seal in the frame.',
        'The chute is closed all the way to sorting.',
      ],
    ),
    person(
      7,
      'Leela Das',
      38,
      'Sorter',
      'Manipulative',
      'Operates the routing switch',
      'When I heard the half-hour bell, the switch was already set to delivery. I kept it there for ten minutes.',
      [
        'Beside the sorting lever.',
        'A red envelope come down the slide.',
        'No one since Peter gave me the keys at eight.',
        'Only the sorter can work that lever.',
        'The lender paid my tuition years ago.',
        'That dial is on bureau time. Are you sure the bell is too?',
        'The service card gives the offset.',
      ],
      true,
    ),
    person(
      8,
      'Kit Min',
      32,
      'Mechanic',
      'Evasive',
      'Serviced the bell',
      'I tested the bell at 08:20 bureau time and left the setting untouched.',
      [
        'In the bell loft.',
        'A stripped adjusting screw.',
        'Nobody upstairs.',
        'The bell had drawn complaints.',
        'I billed for an adjustment I could not make.',
        'My test is on the automatic chart.',
        'Read both columns, even the one in pencil.',
      ],
    ),
    person(
      4,
      'James Cross',
      44,
      'Guard',
      'Aggressive',
      'Delivered the sealed pouch',
      'I handed my pouch to Peter at 08:15. I was back outside at 08:30.',
      [
        'In the yard when I saw the smoke.',
        'A dark puff above the chimney.',
        'Peter at the intake window.',
        'The museum hired me for the morning run.',
        'I took this shift after working all night.',
        'The yard camera sees both sides of the gate.',
        'Use the bureau stamp on the receipt.',
      ],
    ),
  ],
  clues: [
    clue(
      'Ash sieve',
      'Sample tray',
      '08:30',
      0,
      'A fragment of the unique red seal sits in the furnace. The chute takes exactly five minutes from dispatch to the switch. At the switch, a letter immediately falls to delivery or fire.',
    ),
    clue(
      'Intake film',
      'Film rack',
      '08:15',
      2,
      'James passes Peter the pouch at 08:15. The yard view shows James outside at 08:30. Both stamps use bureau time.',
      [4],
    ),
    clue(
      'Dispatch still',
      'Prints',
      '08:25',
      1,
      'At bureau 08:25 Peter feeds the red-sealed original into the enclosed chute.',
      [1],
    ),
    clue(
      'Visitors book',
      'Reception file',
      '08:26',
      3,
      'Iris signs at bureau 08:26. The clerk notes that the half-hour bell rang a minute later.',
      [0],
    ),
    clue(
      'Bell calibration',
      'Service folder',
      '08:20',
      5,
      'Kit tests at bureau 08:20. The bell reads 08:23. Its clock stays three minutes fast all morning. No adjustments registered.',
      [3],
    ),
    clue(
      'Lever drum',
      'Instrument file',
      '08:29',
      6,
      'Bureau time. Delivery until 08:29, FIRE from 08:29 until 08:31, then delivery. The lever has no automatic setting. Only Leela was inside the locked sorting cage all morning.',
      [2],
    ),
    clue(
      'Carbon impression',
      'Desk blotter',
      '08:25',
      3,
      'A faint duplicate names the lender as Night Ferry Trust. Copying this order was forbidden.',
      [1],
      true,
    ),
  ],
  proof: [4, 5],
  hints: [
    'Translate the half-hour bell into bureau time.',
    'Which ten-minute promise spans the two minutes marked FIRE?',
  ],
  ending:
    'The bell rang at 08:27 bureau time. Leela claimed uninterrupted delivery until 08:37. In fact she switched to fire at 08:29, trapping Peter’s letter when it arrived at 08:30. Only she could move the lever. Iris signed just before the early bell, Kit left it fast, Peter dispatched the letter, and the yard film clears James.',
  epilogue:
    'The carbon survives. A lender called Night Ferry Trust has booked a private sailing tonight.',
};
stories.push(archive);
const cast = [
  ['Edwin Pike', 57, 'Trustee', 'Overconfident', 'The trust pays my expenses.'],
  ['Vera Snow', 31, 'Singer', 'Evasive', 'I sold my invitation to pay a debt.'],
  ['Louis Grey', 24, 'Steward', 'Nervous', 'I read a sealed guest list.'],
  ['Ruth Page', 59, 'Matron', 'Calm', 'My sister owns shares in the trust.'],
  ['Frank West', 44, 'Inspector', 'Aggressive', 'I accepted a free ticket.'],
  ['Nora Finn', 34, 'Photographer', 'Manipulative', 'I keep copies of every negative.'],
  ['Arthur Fox', 65, 'Captain', 'Calm', 'The trust owns my pension fund.'],
  ['Mina Shah', 38, 'Accountant', 'Evasive', 'I audited these books once before.'],
  ['Henry Liu', 32, 'Courier', 'Nervous', 'I was paid twice for one delivery.'],
];
function witness(face, claim, where, saw, met, why, check, lie = false) {
  let [name, age, job, mood, secret] = cast[face];
  return person(
    face,
    name,
    age,
    job,
    mood,
    why,
    claim,
    [where, saw, met, why, secret, 'I stand by my account. ' + check, check],
    lie,
  );
}
stories.push({
  id: '003',
  level: 2,
  title: 'The Night Ferry',
  loc: 'Pier Nine',
  time: '22:08',
  lead: 'A foghorn swallows the sound of breaking glass. On deck, a chain swings above black water.',
  story:
    'A brass cashbox went overboard when someone pulled the release inside the wheelhouse. Reconstruct the crossing. All times are synchronized. Distinguish passing a door from going through it.',
  people: [
    witness(
      6,
      'I passed the wheelhouse door at 22:07. I never went in.',
      'On the outer walk.',
      'The red light over the hatch.',
      'Nora was behind the rail.',
      'I had to inspect the moorings.',
      'Follow my cap along the outer rail.',
    ),
    witness(
      5,
      'I photographed Arthur on the outer walk at 22:07.',
      'At the rail.',
      'His cap blew sideways.',
      'Arthur passed in front of me.',
      'I was covering the launch.',
      'The uncropped frame has a reflection.',
    ),
    witness(
      8,
      'I delivered the cashbox at 22:04 and left by the bow ramp at 22:06.',
      'On shore after the delivery.',
      'The ramp beginning to rise.',
      'Frank signed for the box.',
      'I carried the sealed accounts.',
      'Read both sides of the dock ticket.',
    ),
    witness(
      4,
      'I locked the box to the release chain at 22:05. At 22:08 I was below deck.',
      'In the engine bay.',
      'A loose rivet in the hull.',
      'Henry gave me the box.',
      'I checked the chain for insurance.',
      'The inspection film continues below deck.',
    ),
    witness(
      1,
      'I sang the whole first verse on stage, until 22:09.',
      'At the microphone.',
      'The conductor nearly dropped his baton.',
      'The conductor gave me my cue.',
      'I was hired for the crossing.',
      'The stage reel shows my face.',
    ),
    witness(
      2,
      'I left the wheelhouse before the first verse began. I did not go back.',
      'I went to the galley after leaving.',
      'The wheelhouse latch sticking.',
      'I spoke to the captain before sailing.',
      'I had to bring up the departure list.',
      'You need the first note, not the applause.',
      true,
    ),
  ],
  clues: [
    clue(
      'Chain fracture',
      'Chain sample',
      '22:08',
      0,
      'A clean release. No fracture. The wheelhouse lever was pulled manually at 22:08.',
    ),
    clue(
      'Outer walk',
      'Contact sheet',
      '22:07',
      1,
      'Nora’s authenticated photo catches Arthur passing outside and her own reflection in the rail. Continuous deck film keeps both outside until 22:10.',
      [0, 1],
    ),
    clue(
      'Dock ticket',
      'Receipt file',
      '22:04',
      3,
      'Frank signs for Henry’s box at 22:04. The reverse has a bow exit print identifying Henry at 22:06.',
      [2, 3],
    ),
    clue(
      'Inspection film',
      'Reel cabinet',
      '22:05',
      2,
      'Frank locks the box at 22:05 and appears in the engine bay from 22:07 to 22:10.',
      [3],
    ),
    clue(
      'Stage master',
      'Sound booth',
      '22:06',
      2,
      'The first verse starts at 22:06 and ends at 22:09. Vera is visible singing throughout.',
      [4],
    ),
    clue(
      'Hatch counter',
      'Wheelhouse',
      '22:04',
      6,
      'The single entrance registers one person entering the empty wheelhouse at 22:04. Only one exit, exactly two minutes after the release. Nobody else enters.',
    ),
    clue(
      'Departure list',
      'Bridge file',
      '22:04',
      4,
      'A dock officer watched Louis carry the list into the wheelhouse at 22:04 and close the door behind him.',
      [5],
    ),
    clue(
      'Recovery slip',
      'Salvage bag',
      '22:19',
      3,
      'Divers found a brass box in shallow water. It holds six empty deposit sleeves and a cinema ticket.',
      [],
      true,
    ),
  ],
  proof: [4, 5, 6],
  hints: [
    'Find the first note, the only entry, and the only exit.',
    'The exit was at 22:10. Compare that with the beginning of the verse.',
  ],
  ending:
    'Louis went in at 22:04. With only one exit at 22:10, he was still there when Vera began at 22:06 and when the lever moved at 22:08. He dropped the cashbox and lied about leaving early. Arthur merely passed outside, as Nora’s photograph and the film confirm. Henry had gone ashore, Frank was below and Vera was singing.',
  epilogue: 'The recovered ticket is for a private screening. The film is titled The Guarantor.',
});
stories.push({
  id: '004',
  level: 3,
  title: 'The Last Projection',
  loc: 'Orpheum Cinema',
  time: '23:40',
  lead: 'On the screen, a banker signs a confession. One frame later, the film burns white.',
  story:
    'The confession negative was cut out by hand in one of three sealed booths. Each held one operator throughout the screening. Identify the booth, then reconstruct which reel was in it. Three filed items open the technical archive. Six unseal the lab results.',
  people: [
    witness(
      3,
      'I sealed all three booths at 23:30.',
      'At the booth doors.',
      'The operators already inside.',
      'All three operators through the glass.',
      'I supervised the seals.',
      'Look at the wax impressions.',
    ),
    witness(
      7,
      'I ran the middle booth. The confession never passed through my projector.',
      'At the middle machine.',
      'The film curling near a splice.',
      'Ruth through the window.',
      'I was checking financial footage.',
      'Read the reels in running order.',
      true,
    ),
    witness(
      0,
      'I ran the west booth. I began with reel C.',
      'Beside the west lamp.',
      'A scratch across the leader.',
      'Ruth as she sealed the door.',
      'I was screening the trust reports.',
      'The opening chart shows my first reel.',
    ),
    witness(
      5,
      'I operated the east booth from the opening to the blackout.',
      'At the east lens.',
      'White light across the screen.',
      'Ruth outside the glass.',
      'I was checking the exposure.',
      'Use the seal sheet.',
    ),
    witness(
      2,
      'I loaded reel A into the middle feed before the doors were sealed.',
      'At the feed rack before 23:30.',
      'The A label upside down.',
      'Mina was at her post.',
      'I loaded the three leaders.',
      'The feed chart records loading.',
    ),
    witness(
      8,
      'I delivered all three reels intact at 23:20.',
      'At the stage door.',
      'The porter checking the tins.',
      'The porter signed my slip.',
      'I delivered film from the vault.',
      'Compare the seals with the intake scan.',
    ),
    witness(
      1,
      'I was in the auditorium during both changes.',
      'In the front row.',
      'Two flashes before the film burned.',
      'I sat beside the conductor.',
      'I introduced the film.',
      'Check the audience camera.',
    ),
  ],
  clues: [
    clue(
      'Seal sheet',
      'Operations',
      '23:30',
      3,
      'Ruth seals Edwin in west, Mina in middle and Nora in east at 23:30. No seal breaks before 23:45. No other occupants.',
      [0, 1, 2, 3],
    ),
    clue(
      'Opening chart',
      'Feed rack',
      '23:29',
      1,
      'Louis finishes loading at 23:29. At opening, west holds C, middle A, east B.',
      [2, 4],
    ),
    clue(
      'Intake scan',
      'Stage door',
      '23:20',
      6,
      'Henry delivers three intact originals to the porter. Seal numbers agree.',
      [5],
    ),
    clue(
      'Audience reel',
      'Reel shelf',
      '23:35',
      2,
      'Vera remains in the front row from 23:30 to 23:45, including both flashes.',
      [6],
    ),
    {
      ...clue(
        'Transfer diagram',
        'Tech archive',
        '23:31',
        3,
        'Each flash moves every reel one step. West feeds middle, middle feeds east, east feeds west. Transfers occur automatically through sealed pipes.',
      ),
      stage: 3,
    },
    {
      ...clue(
        'Flash register',
        'Tech archive',
        '23:39',
        5,
        'Two transfers completed, at 23:35 and 23:39. No other transfers before the 23:40 cut.',
      ),
      stage: 3,
    },
    {
      ...clue(
        'Splice report',
        'Lab',
        '23:40',
        0,
        'The confession exists only on reel B. Its intact frames passed the inlet scanner at 23:40 and were cut by hand inside the receiving projector before reaching its outlet. The operator could read the illuminated reel ID.',
      ),
      stage: 6,
    },
    clue(
      'Loan contract',
      'Bank file',
      '23:00',
      3,
      'The lender promised its accountant a share of any insurance payment if the museum lost the North Star.',
      [1],
      true,
    ),
  ],
  proof: [0, 1, 4, 5, 6],
  hints: ['Write W, M, E above C, A, B. Shift each letter right twice, wrapping at the edge.'],
  ending:
    'The order went from C A B to B C A, then A B C. At 23:40 the confession on B was in the middle booth. Mina was sealed there alone and could see the reel ID. She cut the frames and denied handling them. The seals confirm Ruth, Edwin and Nora. The opening chart confirms Louis, intake clears Henry and the audience film confirms Vera.',
  epilogue:
    'An inlet scan preserves the confession. The trust financed the theft for the insurance payment. Dawn finds the North Star in Richard’s deposit box. Blackwood’s doors close at last.',
});
// Claims are compared with a reconstructed location, never a randomly marked suspect.
function verify(c, actual, claimed) {
  const conflicts = actual.map((v, i) => v !== claimed[i]);
  if (
    conflicts.filter(Boolean).length !== 1 ||
    new Set(actual).size !== actual.length ||
    !c.people.every((p, i) => p.lie === conflicts[i]) ||
    !c.proof.every((k) => c.clues[k])
  )
    throw Error('Inconsistent case');
  return c;
}
function generate(seed, level = 1, id = String(seed)) {
  let state = seed >>> 0;
  function pick(n) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * n);
  }
  function mix(values) {
    let a = [...values];
    for (let j = a.length - 1; j > 0; j--) {
      let k = pick(j + 1);
      [a[j], a[k]] = [a[k], a[j]];
    }
    return a;
  }
  const n = [3, 5, 6, 8][level],
    faces = mix(cast.map((_, i) => i)).slice(0, n);
  const [title, loc, item, verb] = [
    ['Silent Bid', 'Hawthorn Exchange', 'the winning bid', 'shredded'],
    ['The Empty Tin', 'Kingsway Studio', 'the master tape', 'erased'],
    ['Lost Dispatch', 'Meridian Station', 'a signed telegram', 'burned'],
    ['A Blot of Ink', 'Crown Hall', 'the only ballot', 'defaced'],
    ['The Crimson Seal', 'Claremont Hotel', 'a witness seal', 'broken'],
    ['The Cold Plate', 'Orion Observatory', 'the glass negative', 'smashed'],
  ][pick(6)];
  const names = faces.map((f) => cast[f][0]),
    rooms = mix(['Amber', 'Ash', 'Birch', 'Cobalt', 'Dawn', 'Elm', 'Flint', 'Gold', 'Holly']).slice(
      0,
      n + 1,
    );
  const actual = mix(rooms.slice(0, n)),
    target = rooms[pick(n)],
    codes = mix(Array.from({ length: n }, (_, i) => i + 11 + pick(3) * 10));
  const mapped = mix(rooms),
    offset = level < 2 ? 0 : 1 + pick(n),
    time = '2' + pick(4) + ':' + (10 + pick(45));
  const claimed = actual.map((v) => (v === target ? rooms[n] : v));
  const encoded = actual.map((v) => ((mapped.indexOf(v) + offset) % (n + 1)) + 1);
  const people = faces.map((f, i) =>
    witness(
      f,
      'At ' + time + ' I was in ' + claimed[i] + '.',
      'In ' + claimed[i] + ', on my own.',
      'The indicator turned red at ' + time + '.',
      'Nobody inside. The doors were on automatic locks.',
      'I was assigned to the private review at ' + loc + '.',
      'My wrist number was ' + codes[i] + '. Check the reader.',
      actual[i] !== claimed[i],
    ),
  );
  const enumerate = (fn) =>
    mix(names.map((_, i) => i))
      .map(fn)
      .join(' · ');
  const clues = [
    clue(
      'Scene report',
      'Exhibit tray',
      time,
      0,
      'Someone inside ' +
        target +
        ' manually ' +
        verb +
        ' ' +
        item +
        ' at ' +
        time +
        '. The synchronized alert lit every room red. All doors remained locked for the full minute.',
    ),
    clue(
      'Live readers',
      'Reader console',
      time,
      6,
      enumerate((i) => 'Wrist ' + codes[i] + ' → ' + (level ? 'station ' + encoded[i] : actual[i])) +
        '. One occupant per listed station. All other rooms empty.',
    ),
    clue(
      'Wrist registry',
      'Admissions',
      '19:00',
      3,
      enumerate((i) => names[i] + ' · ' + codes[i]) +
        '. Bands are sealed, unique and checked against live prints.',
      names.map((_, i) => i),
    ),
    clue(
      'Review invitation',
      'Post tray',
      '18:00',
      3,
      'All attendees were invited for a private review of ' +
        item +
        ' at ' +
        loc +
        '. The invitation requires individual rooms.',
      [],
      true,
    ),
  ];
  let proof = [1, 2];
  if (level) {
    clues.push({
      ...clue(
        'Station key',
        'Wall chart',
        '19:05',
        1,
        mapped.map((v, i) => i + 1 + ' ' + v).join(' · ') +
          (offset
            ? '. This is the base chart. Apply the service correction.'
            : '. These are the live station numbers.'),
      ),
      stage: level === 3 ? 2 : 0,
    });
    proof.push(4);
  }
  if (offset) {
    clues.push({
      ...clue(
        'Service correction',
        'Service archive',
        '19:15',
        5,
        'Readers display ' +
          offset +
          ' more than the base number. After ' +
          (n + 1) +
          ' comes 1. Subtract ' +
          offset +
          ' from the displayed number and wrap back if necessary.',
      ),
      stage: level === 3 ? 4 : 0,
    });
    proof.push(5);
  }
  const guilty = actual.indexOf(target);
  return verify(
    {
      id,
      level,
      title,
      loc,
      time,
      people,
      clues,
      proof,
      lead: 'At ' + time + ', every door at ' + loc + ' glows red.',
      story:
        'Someone has ' +
        verb +
        ' ' +
        item +
        '. Each reviewer was sealed in a separate room. Match the live readings to the claims. Files are laid out at the bureau.' +
        (level === 3 ? ' Collect two records for the chart and four for the correction.' : ''),
      hints: [
        'Match wrist numbers with live readings.' +
          (offset ? ' Correct the numbers before looking up rooms.' : ''),
        'Check the room named in the scene report against the occupied rooms.',
        'The claimed room with no occupant is the false alibi.',
      ],
      ending:
        names[guilty] +
        ' claimed ' +
        claimed[guilty] +
        ' but wore band ' +
        codes[guilty] +
        '. ' +
        (level
          ? 'Station ' +
            encoded[guilty] +
            (offset ? ' corrects to ' + (mapped.indexOf(target) + 1) : '') +
            ' identifies ' +
            target +
            '. '
          : '') +
        'Only the occupant of ' +
        target +
        ' could have ' +
        verb +
        ' ' +
        item +
        '. Verified positions — ' +
        names.map((v, i) => v + ' in ' + actual[i]).join(', ') +
        '.',
    },
    actual,
    claimed,
  );
}
// Community cases use mutually exclusive alibis. Imported files contain text only.
function community(d) {
  const clean = (v, max = 100) => {
    if (typeof v !== 'string' || !v.trim() || v.length > max)
      throw Error('Complete every field within its length limit.');
    return v.trim();
  };
  const title = clean(d.title),
    loc = clean(d.loc),
    story = clean(d.story, 800),
    time = clean(d.time),
    lead = clean(d.lead, 200);
  if (
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
    !Array.isArray(d.rows) ||
    d.rows.length < 3 ||
    d.rows.length > 8
  )
    throw Error('Use 24-hour time and 3–8 suspects.');
  let actual = [],
    claimed = [],
    clues = [],
    names = [];
  const people = d.rows.map((row, i) => {
    let [name, job, room, alibi, source, secret] = [
      'name',
      'job',
      'room',
      'alibi',
      'source',
      'secret',
    ].map((k) => clean(row[k]));
    let age = Number(row.age),
      face = Number(row.face);
    if (
      !Number.isInteger(age) ||
      age < 18 ||
      age > 100 ||
      !Number.isInteger(face) ||
      face < 0 ||
      face > 8
    )
      throw Error('Check ages and portraits.');
    names.push(name.toLowerCase());
    actual.push(room.toLowerCase());
    claimed.push(alibi.toLowerCase());
    clues.push(
      clue(
        source,
        'File ' + (i + 1),
        time,
        i % 7,
        'Verified at ' + time + ' · ' + name + ' was in ' + room + '.',
        [i],
      ),
    );
    return person(
      face,
      name,
      age,
      job,
      cast[face][3],
      'Assigned to ' + loc,
      'At ' + time + ' I was in ' + alibi + '.',
      [
        'In ' + alibi + ' at ' + time + '.',
        'I was watching the clock at ' + loc + '.',
        'I was alone at ' + time + '.',
        'I was on duty as the ' + job + '.',
        secret,
        'The record you want is ' + source + '.',
        'Check the time on ' + source + '.',
      ],
      room.toLowerCase() !== alibi.toLowerCase(),
    );
  });
  const liars = people.filter((p) => p.lie);
  if (
    liars.length !== 1 ||
    new Set(names).size !== names.length ||
    new Set(actual).size !== people.length ||
    new Set(people.map((p) => p.face)).size !== people.length
  )
    throw Error('Use distinct names, portraits and actual rooms. Exactly one claimed room must differ.');
  const k = people.indexOf(liars[0]);
  return verify(
    {
      title,
      loc,
      story,
      time,
      lead,
      id: 'Custom',
      level: people.length <= 3 ? 0 : people.length <= 5 ? 1 : 2,
      people,
      clues,
      proof: [k],
      hints: [
        'Compare each statement with its verified location.',
        'Pin the conflicting record on the board.',
      ],
      ending:
        liars[0].name +
        ' lied. ' +
        liars[0].claim +
        ' The record instead shows ' +
        d.rows[k].room +
        '. ' +
        clean(d.ending, 800),
    },
    actual,
    claimed,
  );
}
// Required exhibit sets for verifiable claims, in witness order.
// A corroborated statement may still omit a motive or an earlier meeting.
diamond.tests = [[4, 5], [1], [1], [2], [3]];
archive.tests = [[3, 4], [2], [4, 5], [4], [1]];
stories[2].tests = [[1], [1], [2], [2, 3], [4], [4, 5, 6]];
stories[3].tests = [[0], [0, 1, 4, 5, 6], [0, 1], [0], [1], [2], [3]];

// The four independent challenge files ship with both offline editions.
// Keep the original creator format so the same validation runs on every load.
const challengeFiles = [
  {
    title: 'The Ninth Booth',
    loc: 'The Orpheus Wireless Theatre',
    time: '23:59',
    lead: 'A dead singer’s voice comes over the radio. “The person who forged my will is—” Then, for the first time in twelve years, the whole country hears silence.',
    story:
      'Someone hit ERASE inside a sealed booth, destroying the only confession. Eight people rode nine booths. One booth was empty. The fixed floor bays read 1–3, 4–6, 7–9 in rows from top left. Everyone saw their final bay. Only the saboteur lied, claiming the empty bay.\n\nHARD ROUTE • Skip the files. Ask all eight “Are you hiding something?” Their answers are verified clues to the START at 23:56. Beside means sharing an edge. Diagonals can span two steps.\n\n23:57 • Shift the top row one place right, wrapping the end to the start. Then shift the new left column one place down, also wrapping.\n23:58 • Rotate the entire grid a quarter turn clockwise. Floor numbers stay fixed.\n23:59 • ERASE. Compare the final bays with the statements.',
    rows: [
      {
        name: 'Ada Price',
        age: 31,
        face: 1,
        job: 'Soloist',
        secret: 'Dorian and I shared a column, but our booths did not touch.',
        room: 'Bay 4',
        alibi: 'Bay 5',
        source: 'Emergency occupancy print A',
      },
      {
        name: 'Basil Kerr',
        age: 57,
        face: 0,
        job: 'Producer',
        secret: 'I was beside Dorian. Felix was in my column.',
        room: 'Bay 2',
        alibi: 'Bay 2',
        source: 'Emergency occupancy print B',
      },
      {
        name: 'Cora Finch',
        age: 34,
        face: 5,
        job: 'Press agent',
        secret: 'I was somewhere to the left of Hugo in his row.',
        room: 'Bay 1',
        alibi: 'Bay 1',
        source: 'Emergency occupancy print C',
      },
      {
        name: 'Dorian Ash',
        age: 32,
        face: 8,
        job: 'Sound engineer',
        secret: 'Hugo was diagonally below me. I could see his booth light.',
        room: 'Bay 9',
        alibi: 'Bay 9',
        source: 'Emergency occupancy print D',
      },
      {
        name: 'Elsie Ward',
        age: 59,
        face: 3,
        job: 'Archivist',
        secret: 'I was beside Cora and on the same diagonal as Basil.',
        room: 'Bay 3',
        alibi: 'Bay 3',
        source: 'Emergency occupancy print E',
      },
      {
        name: 'Felix Lowe',
        age: 24,
        face: 2,
        job: 'Stagehand',
        secret: 'I was immediately to the right of Ada in her row.',
        room: 'Bay 7',
        alibi: 'Bay 7',
        source: 'Emergency occupancy print F',
      },
      {
        name: 'Grace Noor',
        age: 38,
        face: 7,
        job: 'Auditor',
        secret: 'I was beside Cora and somewhere above Elsie in her column.',
        room: 'Bay 6',
        alibi: 'Bay 6',
        source: 'Emergency occupancy print G',
      },
      {
        name: 'Hugo Bell',
        age: 44,
        face: 4,
        job: 'Floor manager',
        secret: 'I was beside Felix. I was not beside Ada.',
        room: 'Bay 8',
        alibi: 'Bay 8',
        source: 'Emergency occupancy print H',
      },
    ],
    ending:
      'Read each row from left to right. A dash marks the empty booth. At 23:56 the initials were G D B / C – H / E A F. After the two shifts they were E G D / B – H / C A F. The clockwise turn gives C B E / A – G / F H D. Nobody stood in Bay 5. Only Ada Price claimed it. The switch in Bay 4 was depressed by hand. The singer’s solicitor later found the same person listed as sole beneficiary of the forged will.',
  },
  {
    title: 'The Last Sleeper',
    loc: 'Northbound Night Mail',
    time: '00:12',
    lead: 'At midnight a judge receives his own death certificate. Twelve minutes later the court’s only pardon vanishes into a cabin furnace.',
    story:
      'Eight passengers boarded singly every two minutes from 23:50 through 00:04. Number these slots 1–8. Nobody changed cabins. The person who burned the pardon claimed the empty cabin.\n\nFor a blind solve, ask everyone “Are you hiding something?” Those ticket facts are verified. Rebuild the boarding order.\n\nThe clerk laid keys 1–9 in a clockwise ring. A passenger’s first initial sets the count (A=1 through H=8). For the first passenger, count key 1 as one. Count clockwise, wrapping as needed. Take the key you land on. The next passenger starts at the next remaining key clockwise, counting that key as one. Skip removed keys. Each key opens its matching cabin. Compare the draw with the alibis.',
    ending:
      'Boarding order was B → E → F → D → A → G → H → C. The corresponding keys were 2, 7, 5, 1, 3, 8, 4, 6. Key 9 never left the ring. The porter had been paid to keep the execution on schedule. The pardon’s wax seal survived in the grate, and a carbon copy reached the prison just before dawn.',
    rows: [
      {
        name: 'Anya Roy',
        job: 'Violinist',
        age: 32,
        face: 1,
        room: 'Cabin 3',
        alibi: 'Cabin 3',
        secret: 'My ticket is exactly three boarding slots after Elin’s.',
        source: 'Corridor negative 1',
      },
      {
        name: 'Bruno Fisk',
        job: 'Rail director',
        age: 57,
        face: 0,
        room: 'Cabin 2',
        alibi: 'Cabin 2',
        secret: 'Four people boarded between Gideon and me. I won’t say who got on first.',
        source: 'Corridor negative 2',
      },
      {
        name: 'Clara Mott',
        job: 'Telegraphist',
        age: 34,
        face: 5,
        room: 'Cabin 6',
        alibi: 'Cabin 6',
        secret: 'The clerk circled our slot numbers. Mine plus Dale’s makes twelve.',
        source: 'Corridor negative 3',
      },
      {
        name: 'Dale Frost',
        job: 'Porter',
        age: 23,
        face: 2,
        room: 'Cabin 1',
        alibi: 'Cabin 9',
        secret: 'I boarded after Farid but before Hana. We all used the same gate.',
        source: 'Corridor negative 4',
      },
      {
        name: 'Elin Boyd',
        job: 'Nurse',
        age: 59,
        face: 3,
        room: 'Cabin 7',
        alibi: 'Cabin 7',
        secret: 'The punch marks on my ticket and Gideon’s add up to eight. Each mark means one slot.',
        source: 'Corridor negative 5',
      },
      {
        name: 'Farid Noor',
        job: 'Inspector',
        age: 44,
        face: 4,
        room: 'Cabin 5',
        alibi: 'Cabin 5',
        secret: 'Exactly one passenger boarded between Anya and me.',
        source: 'Corridor negative 6',
      },
      {
        name: 'Gideon Ross',
        job: 'Judge',
        age: 65,
        face: 6,
        room: 'Cabin 8',
        alibi: 'Cabin 8',
        secret: 'I boarded later than Bruno but earlier than Clara.',
        source: 'Corridor negative 7',
      },
      {
        name: 'Hana Sen',
        job: 'Barrister',
        age: 38,
        face: 7,
        room: 'Cabin 4',
        alibi: 'Cabin 4',
        secret: 'My stamp is exactly twelve minutes after Bruno’s. His ticket was still damp.',
        source: 'Corridor negative 8',
      },
    ],
  },
  {
    title: 'The Gold and Silver Will',
    loc: 'Vesper Probate Bank',
    time: '18:06',
    lead: 'A widow opens a safe and finds eight identical wills. In each, a different stranger inherits the estate. Somewhere below her feet, the original is turning to ash.',
    story:
      'Nine private vaults, eight people. One vault was sealed empty. The forger claimed that vault to hide where the real will burned.\n\nLeave the files shut. Ask all eight “Are you hiding something?” Each has a verified slip from the same master lock. Its code is four DIFFERENT digits drawn from 1–8. Gold counts correct digits in the correct positions. Silver counts other correct digits in wrong positions. No digit counts twice. The order of the lights means nothing.\n\nFor code ABCD, calculate A + 2×B + 3×C + 4×D. Subtract 9 repeatedly until you get a vault number from 1 to 9. That vault was sealed empty. Compare the claims.',
    ending:
      'Only 6381 fits every slip. As a check, 8145 earns 0 gold and 2 silver. The weighted sum is 40, which reduces to 4. That vault could never have held a witness. The newspaper had paid for an exclusive on the inheritance scandal. The reporter manufactured one. The widow had kept a certified copy sewn into her coat.',
    rows: [
      {
        name: 'Abel York',
        job: 'Locksmith',
        age: 57,
        face: 0,
        room: 'Vault 7',
        alibi: 'Vault 7',
        secret: 'My rejected entry was 8145. The slip shows 0 gold and 2 silver.',
        source: 'Inner latch scan 1',
      },
      {
        name: 'Bea Hunt',
        job: 'Auctioneer',
        age: 31,
        face: 1,
        room: 'Vault 9',
        alibi: 'Vault 9',
        secret: 'My rejected entry was 7162. The slip shows 0 gold and 2 silver.',
        source: 'Inner latch scan 2',
      },
      {
        name: 'Cyrus Lowe',
        job: 'Treasurer',
        age: 44,
        face: 4,
        room: 'Vault 2',
        alibi: 'Vault 2',
        secret: 'My rejected entry was 7821. The slip shows 1 gold and 1 silver.',
        source: 'Inner latch scan 3',
      },
      {
        name: 'Dina Moss',
        job: 'Curator',
        age: 38,
        face: 7,
        room: 'Vault 5',
        alibi: 'Vault 5',
        secret: 'My rejected entry was 8451. The slip shows 1 gold and 1 silver.',
        source: 'Inner latch scan 4',
      },
      {
        name: 'Ezra Vale',
        job: 'Page',
        age: 24,
        face: 2,
        room: 'Vault 1',
        alibi: 'Vault 1',
        secret: 'My rejected entry was 8723. The slip shows 0 gold and 2 silver.',
        source: 'Inner latch scan 5',
      },
      {
        name: 'Faye West',
        job: 'Appraiser',
        age: 59,
        face: 3,
        room: 'Vault 8',
        alibi: 'Vault 8',
        secret: 'My rejected entry was 3267. The slip shows 0 gold and 2 silver.',
        source: 'Inner latch scan 6',
      },
      {
        name: 'Greta Shaw',
        job: 'Reporter',
        age: 34,
        face: 5,
        room: 'Vault 6',
        alibi: 'Vault 4',
        secret: 'My rejected entry was 2563. The slip shows 0 gold and 2 silver.',
        source: 'Inner latch scan 7',
      },
      {
        name: 'Henry Lim',
        job: 'Restorer',
        age: 32,
        face: 8,
        room: 'Vault 3',
        alibi: 'Vault 3',
        secret: 'My rejected entry was 5162. The slip shows 0 gold and 2 silver.',
        source: 'Inner latch scan 8',
      },
    ],
  },
  {
    title: 'When the Beacon Went Black',
    loc: 'Saint Orra Lighthouse',
    time: '02:17',
    lead: 'Fog closes over a hospital ship. Eight keepers swear they tried to guide her in. The log shows that somebody deliberately put out the light.',
    story:
      'Ask each keeper “Are you hiding something?” The verified plates tell you what each personal circuit CAN do. Solve without opening files.\n\nAll eight indicator lamps started dark. Each keeper had one turn to press their own button once or skip. A press flips EVERY lamp on its plate. Lit becomes dark and dark becomes lit. No faults. At 02:17 only lamps 1, 2, 6, 8 were lit. Which buttons were pressed?\n\nTurns ran earliest to latest in this order: F H A D B G C E. The last actual press used a deliberate blackout override, revealed by a broken seal. Only its owner lied about their room. Letters are first initials. Nobody could press for anyone else.',
    ending:
      'The buttons pressed in time order were H → A → D → G → C. The lamp counts for 1 through 8 are 3, 1, 2, 2, 2, 1, 2, 3. Only odd counts leave a lamp lit. The last active keeper broke the override seal and invented a different post. A forged distress call on the radio was meant to divert the ship onto the reef. The ship’s doctor fired a flare in time.',
    rows: [
      {
        name: 'Alice Grey',
        job: 'Mapmaker',
        age: 34,
        face: 5,
        room: 'the Lens Loft',
        alibi: 'the Lens Loft',
        secret: 'My circuit is A. Its brass plate lists lamps 1, 2, 3, 6. I copied the entire list.',
        source: 'Station entry print 1',
      },
      {
        name: 'Bram Cole',
        job: 'Captain',
        age: 65,
        face: 6,
        room: 'the Fog Gallery',
        alibi: 'the Fog Gallery',
        secret: 'My circuit is B. Its brass plate lists lamps 1, 2, 6, 7. I copied the entire list.',
        source: 'Station entry print 2',
      },
      {
        name: 'Cal Reed',
        job: 'Radio officer',
        age: 32,
        face: 8,
        room: 'the Chart Room',
        alibi: 'the Pilot House',
        secret: 'My circuit is C. Its brass plate lists lamps 1, 7, 8. I copied the entire list.',
        source: 'Station entry print 3',
      },
      {
        name: 'Della North',
        job: 'Island warden',
        age: 59,
        face: 3,
        room: 'the Engine Hall',
        alibi: 'the Engine Hall',
        secret: 'My circuit is D. Its brass plate lists lamps 5, 7, 8. I copied the entire list.',
        source: 'Station entry print 4',
      },
      {
        name: 'Eli Parks',
        job: 'Apprentice',
        age: 24,
        face: 2,
        room: 'the Cable Store',
        alibi: 'the Cable Store',
        secret: 'My circuit is E. Its brass plate lists lamps 3, 7, 8. I copied the entire list.',
        source: 'Station entry print 5',
      },
      {
        name: 'Flora Quinn',
        job: 'Salvage agent',
        age: 31,
        face: 1,
        room: 'the East Watch',
        alibi: 'the East Watch',
        secret: 'My circuit is F. Its brass plate lists lamps 2, 3, 5, 7. I copied the entire list.',
        source: 'Station entry print 6',
      },
      {
        name: 'George Bell',
        job: 'Harbourmaster',
        age: 57,
        face: 0,
        room: 'the Oil Cellar',
        alibi: 'the Oil Cellar',
        secret: 'My circuit is G. Its brass plate lists lamps 3, 4, 5. I copied the entire list.',
        source: 'Station entry print 7',
      },
      {
        name: 'Hazel Khan',
        job: 'Engineer',
        age: 38,
        face: 7,
        room: 'the Tide Office',
        alibi: 'the Tide Office',
        secret: 'My circuit is H. Its brass plate lists lamps 1, 4, 8. I copied the entire list.',
        source: 'Station entry print 8',
      },
    ],
  },
];
challengeFiles.forEach((file, index) => {
  const c = community(file);
  c.id = String(5 + index).padStart(3, '0');
  c.tests = c.people.map((_, i) => [i]);
  stories.push(c);
});

// Preserve previously imported originals for editing and exporting.
// Even a small player edit keeps a case in the regular community list.
function isOriginalCopy(data) {
  return challengeFiles.some((file) => JSON.stringify(file) === JSON.stringify(data));
}
