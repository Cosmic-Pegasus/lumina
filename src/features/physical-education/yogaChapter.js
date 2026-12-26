/** Unit 3, Yoga as Preventive Measure for Lifestyle Disease: the order of teaching, and what the chapter file leaves unsaid. */

export const YOGA = {
  lede: 'Move through every pose with the breath, and learn which illness it is for.',
  promises: {
    weak: 'The five illnesses, every pose moving step by step, and the four breathing methods. One idea at a time.',
    moderate: 'Write full answers heading by heading: poses, procedure, benefits and who must avoid them.',
    topper: 'Look-alike poses, picture questions and the exact numbers that decide the last marks.',
  },
  wordsBy: 'plain_meaning',
  skipWords: ['KW02'], // its meaning contains its own name
  forExample: 'In the exam',
  clues: {
    'L1-C01': 'slows metabolism, arrests catabolism, sedentary habits', 'L1-C02': 'excess body fat, inactivity, overeating', 'L1-C03': 'high blood sugar, insulin, pancreas, Type 1 and Type 2', 'L1-C04': 'airway inflammation, wheezing, breathing difficulty',
    'L1-C05': 'arterial blood pressure, silent killer', 'L1-C06': 'joint inflammation, stiffness, prevents arthritis', 'L1-C07': 'prone, up to the navel, inhale, exhale', 'L1-C08': 'interlock fingers, balance on the toes, fixed gaze',
    'L1-C09': 'right nostril, forceful exhalation, alternate nostril, rolled tongue', 'L1-C10': 'pregnancy, hernia, slip disc',
  },
  learn: [
    { id: 'slow', stage: 'Why yoga helps', title: 'Yoga slows the body, exercise speeds it up', sub: 'Switch between the two and watch three things change.', cards: 'C01', scene: 'slow', ask: 'slow' },
    { id: 'illness', stage: 'Why yoga helps', title: 'Five lifestyle illnesses', sub: 'Look inside the body at what goes wrong in each one.', scene: 'illnesses', formulas: 'F01', table: 'VIS21', ask: 'illness' },
    { id: 'picks', stage: 'Why yoga helps', title: 'Six poses that cover all five', sub: 'Learn these six and you can always name four.', cards: 'C02-C06', scene: 'picks', hack: 'H01', ask: 'picks' },
    { id: 'cobra', stage: 'The poses', title: 'Bhujangasana, the cobra', sub: 'One pose, four illnesses. Learn this one best.', cards: 'C07', scene: 'pose', pose: 'bhujangasana', template: 'T02', ask: 'cobra' },
    { id: 'palm', stage: 'The poses', title: 'Tadasana, the palm tree', sub: 'It covers obesity, the one illness the cobra does not.', cards: 'C08', scene: 'pose', pose: 'tadasana', template: 'T03', ask: 'palm' },
    { id: 'standing', stage: 'The poses', title: 'Standing poses', sub: 'A twist, a side bend and a back bend.', scene: 'poses', poses: ['katichakrasana', 'urdhwahastottansana', 'ardhachakrasana'], ask: 'poses' },
    { id: 'belly', stage: 'The poses', title: 'Lying on the belly', sub: 'Look at what leaves the floor: legs, or everything but the abdomen.', scene: 'poses', poses: ['shalabhasana', 'dhanurasana', 'makarasana'], ask: 'poses' },
    { id: 'angles', stage: 'The poses', title: 'On the back: watch the angle', sub: '60°, 90°, or right over the head. The angle is the name.', scene: 'poses', poses: ['uttanpadasana', 'ardhahalasana', 'halasana'], ask: 'poses' },
    { id: 'back', stage: 'The poses', title: 'On the back: four more', sub: 'Knees hugged, two fishes, and complete rest.', scene: 'poses', poses: ['pavanmuktasana', 'matsyasana', 'saralamatsyasana', 'shavasana'], ask: 'poses' },
    { id: 'kneeling', stage: 'The poses', title: 'Kneeling poses', sub: 'All of them begin from Vajrasana.', scene: 'poses', poses: ['ushtrasana', 'suptavajrasana', 'mandukasana', 'uttanmandukasana'], hack: 'H02', ask: 'poses' },
    { id: 'sitting', stage: 'The poses', title: 'Sitting poses', sub: 'Two folds and a clasp behind the back.', scene: 'poses', poses: ['paschimottanasana', 'gomukhasana', 'yogamudra'], ask: 'poses' },
    { id: 'twists', stage: 'The poses', title: 'Two twists, and the arthritis pose', sub: 'Check the lower leg first. It tells the twists apart.', scene: 'poses', poses: ['ardhamatsyendrasana', 'vakrasana', 'bhadrasana'], hack: 'H03', ask: 'poses' },
    { id: 'names', stage: 'The poses', title: 'The name tells you the shape', sub: 'Learn ten Sanskrit words and you can read any pose.', scene: 'names', ask: 'names' },
    { id: 'breathing', stage: 'Breathing', title: 'Four ways to breathe', sub: 'Follow the air: which side it enters, and where it leaves.', cards: 'C09', scene: 'breathing', hack: 'H04', ask: 'breathing' },
    { id: 'safety', stage: 'Full marks', title: 'Who should not do which pose', sub: 'Contraindications are often a heading of their own.', cards: 'C10', scene: 'avoid', visual: 'VIS20', hack: 'H05', ask: 'inout' },
    { id: 'sketch', stage: 'Full marks', title: 'Draw the stick figure', sub: 'Five strokes and two labels. Copy it on paper as it draws.', scene: 'sketch', template: 'T01' },
  ],
  sorts: {
    slow: [['Yoga', 'Exercise'], [['Slows metabolism', 'Yoga'], ['Promotes catabolism', 'Exercise'], ['Arrests catabolism', 'Yoga'], ['Speeds up breathing', 'Exercise'], ['Raises body heat', 'Exercise'], ['Cools the body', 'Yoga']]],
    inout: [['Breathe in', 'Breathe out'], [['Lifting the chest in Bhujangasana', 'Breathe in'], ['Bending forward in Paschimottanasana', 'Breathe out'], ['Twisting the waist in Katichakrasana', 'Breathe out'], ['Arching back in Ushtrasana', 'Breathe in'], ['Raising the arms in Tadasana', 'Breathe in'], ['Folding down in Yogamudra', 'Breathe out']]],
  },
  // [question, answer, wrong options, why]
  quiz: {
    illness: [
      ['Which organ makes insulin?', 'Pancreas', ['Liver', 'Pituitary gland'], 'Insulin moves sugar out of the blood and into the cells.'],
      ['In Type 2 diabetes, what goes wrong?', 'The body cannot use its insulin properly', ['The lungs become narrow', 'The body makes no insulin at all'], 'Making little or no insulin is Type 1. Type 2 is the more common one.'],
      ['A person has a BMI of 32. Which group is that?', 'Obesity', ['Normal weight', 'Overweight'], '30 or more is obesity. 25 to 29.9 is overweight.'],
      ['Which illness is called the silent killer?', 'Hypertension', ['Asthma', 'Obesity'], 'It means blood pressure in the arteries stays high.'],
      ['Wheezing and inflamed airways point to which illness?', 'Bronchial asthma', ['Hypertension', 'Diabetes mellitus'], 'The airways narrow, so breathing becomes difficult.'],
    ],
    picks: [
      ['Which of the six is not listed for obesity?', 'Bhujangasana', ['Tadasana', 'Dhanurasana', 'Ushtrasana'], 'The cobra covers the other four illnesses, but not obesity.'],
      ['Which of the six is not listed for diabetes?', 'Tadasana', ['Ushtrasana', 'Gomukhasana', 'Dhanurasana'], 'Tadasana covers the other four illnesses.'],
      ['Which four can you write for asthma?', 'Tadasana, Bhujangasana, Ushtrasana, Gomukhasana', ['Tadasana, Vajrasana, Chakrasana, Sukhasana', 'Katichakrasana, Halasana, Shavasana, Bhadrasana'], 'All four are on the list for asthma. The dropped poses earn nothing.'],
    ],
    cobra: [
      ['How far does the body rise in Bhujangasana?', 'Up to the navel', ['Up to the knees', 'Only the head'], 'The navel and legs stay on the floor.'],
      ['When do you breathe in?', 'While lifting the chest', ['While lowering the chest', 'Only at the end'], 'Inhale when lifting or arching back.'],
      ['For which illness can you not use it?', 'Obesity', ['Diabetes', 'Back pain', 'Asthma'], 'Use Ushtrasana or Tadasana there.'],
    ],
    palm: [
      ['Where is the body weight at the top of Tadasana?', 'On the toes', ['On the heels', 'On one foot'], 'The heels lift as the arms stretch up.'],
      ['What do the eyes do?', 'Fix on one point on the wall', ['Stay closed', 'Look at the floor'], 'A fixed gaze helps you balance.'],
      ['For which illness can you not use it?', 'Diabetes', ['Obesity', 'Hypertension', 'Back pain'], 'Bhujangasana covers diabetes.'],
    ],
    names: [
      ['Ushtra means?', 'Camel', ['Cobra', 'Crocodile'], 'Ushtrasana is the kneeling back bend, curved like a camel’s hump.', 'ushtrasana'],
      ['Dhanura means?', 'Bow', ['Plough', 'Fish'], 'The arms are the string and the body is the bow.', 'dhanurasana'],
      ['Hala means?', 'Plough', ['Bow', 'Palm tree'], 'The legs reach over like the blade of a plough.', 'halasana'],
      ['Makar means?', 'Crocodile', ['Frog', 'Corpse'], 'It rests on its belly.', 'makarasana'],
      ['Matsya means?', 'Fish', ['Camel', 'Frog'], 'Do not mix it up with Matsyendra, the seated twist.', 'matsyasana'],
      ['Kati means?', 'Waist', ['Knee', 'Neck'], 'Katichakrasana turns the waist like a wheel.', 'katichakrasana'],
    ],
    breathing: [
      ['Which pranayama is listed for obesity?', 'Surya Bhedhana', ['Kapalbhati', 'Sheetali'], 'Many students pick Kapalbhati. That one is for diabetes and asthma.'],
      ['In Surya Bhedhana, air goes in through the …', 'Right nostril', ['Left nostril', 'Mouth'], 'Surya is the sun, the right side. It always enters from the right.'],
      ['Which one uses a rolled tongue?', 'Sheetali', ['Anulom-Vilom', 'Kapalbhati'], 'Cool air passes over the tongue. It is for hypertension.'],
      ['Breathe in for 5 counts. How long do you breathe out in Anulom-Vilom?', '10 counts', ['5 counts', '15 counts'], 'The ratio is 5 to 10.'],
    ],
  },
  // which poses to look at, and four facts to send to the right one
  twins: {
    CK01: { poses: ['mandukasana', 'uttanmandukasana'], items: [['Fists beside the navel', 0], ['Body stays upright', 1], ['Bends forward', 0], ['Palms behind opposite shoulders', 1], ['For diabetes', 0], ['For asthma and hypertension', 1]] },
    CK02: { poses: ['ardhamatsyendrasana', 'vakrasana'], items: [['Both legs folded', 0], ['One leg straight', 1], ['Heel at the perineum', 0], ['For obesity and diabetes', 0], ['For asthma, hypertension and back pain', 1]] },
    CK03: { poses: ['halasana', 'ardhahalasana', 'uttanpadasana'], items: [['Stops at 60°', 2], ['Toes behind the head', 0], ['Stops at 90°', 1], ['Listed for obesity', 0]] },
    CK04: { poses: ['matsyasana', 'saralamatsyasana'], items: [['Legs crossed in Padmasana', 0], ['Legs straight', 1], ['For hypertension', 1], ['For obesity and asthma', 0]] },
    CK05: { poses: ['makarasana', 'shavasana'], items: [['Lies on the belly', 0], ['Lies on the back', 1], ['Named after the crocodile', 0], ['Palms face up', 1], ['Also listed for back pain', 0]] },
    CK06: { breaths: ['surya', 'sheetali'], bins: ['Surya Bhedhana', 'Sheetali'], items: [['Heats the body', 0], ['Rolled tongue', 1], ['Right nostril in', 0], ['For hypertension', 1], ['For obesity', 0], ['Cools the body', 1]] },
    CK07: { breaths: ['anulom'], bins: ['Anulom-Vilom', 'Nadi-Shodhana'], items: [['Write this for asthma', 0], ['Write this for hypertension', 1], ['Write this for back pain', 1]] },
    CK08: { bins: ['Yoga', 'Exercise'], items: [['Slows metabolism', 0], ['Heats the body', 1], ['Arrests catabolism', 0], ['Promotes catabolism', 1]] },
  },
  titles: {
    RP01: 'Name any four asanas for an illness', RP02: 'Four benefits of Pavanmuktasana', RP03: 'Asanas for obesity, and explain one', RP04: 'One asana for back pain', RP05: 'Bhujangasana and Shavasana for hypertension', RP06: 'The full 5-mark answer: hypertension', RP07: 'Asthma defined, and an arthritis asana', RP08: 'Diabetes, its types and Gomukhasana',
    CS01: 'Raman’s morning routine', CS02: 'A wellness camp at the office', CS03: 'The health clinic',
  },
  pictures: { RP01: ['picks'], RP02: ['pose', 'pavanmuktasana'], RP03: ['pose', 'ushtrasana'], RP04: ['pose', 'bhujangasana'], RP05: ['poses', ['bhujangasana', 'shavasana']], RP06: ['sketch'], RP07: ['pose', 'bhadrasana'], RP08: ['sketch', 'gomukhasana'], CS01: ['twins', ['dhanurasana', 'ushtrasana']], CS02: ['twins', ['shavasana', 'uttanmandukasana']], CS03: ['twins', ['bhujangasana', 'yogamudra', 'bhadrasana']] },
  caseLabel: 'the cards in the case',
  spot: { title: 'Name the pose', ask: 'Which pose is this?' },
  // a table worth a place on the summary page too
  notesTable: 'VIS21',
  spotPose: { PID07: 'vakrasana', PID09: 'urdhwahastottansana', PID10: 'ardhahalasana' },
  recapHeads: [[3, 'What to write'], [2, 'Breathing and arthritis'], [5, 'Look-alikes'], [2, 'For long answers']],
  // a trap in the file is often a note to the teacher; here it is the question itself
  asks: {
    LM01: 'Which pranayama is listed for reducing obesity?', LM02: 'Which of these can you write for obesity?', LM03: 'Which posture is Yogamudra?', LM04: 'Which illness goes with which frog?', LM05: 'At what angle does each pose stop?',
    LM06: 'High blood pressure is one of the cautions of Tadasana itself. Which three are safest to explain for hypertension?', LM07: 'Which pose should follow Halasana for the most benefit?', LM08: 'Assertion (A): Yogasana increases metabolic rate and promotes catabolism, like vigorous exercise. True or false?',
    LM09: 'Which asana removes fatigue and rests the mind?', LM10: 'What is the body position in Paschimottanasana?', LM11: 'Which side does the air enter first?', LM12: 'Match the gland and the nickname.',
  },
  wrong: {
    LM01: ['Kapalbhati', 'Sheetali Pranayama', 'Anulom-Vilom'], LM02: ['Vajrasana', 'Chakrasana', 'Parvatasana'],
    LM03: ['Sit in Vajrasana, raise the wrists overhead and bend forward', 'Sit in Padmasana with the hands on the knees and look up'],
    LM04: ['Mandukasana: asthma. Uttan Mandukasana: diabetes', 'Both are for diabetes only'], LM05: ['Uttanpadasana 90°, Ardha Halasana 60°', 'Both stop at 90°'],
    LM06: ['Supta-Vajrasana, Dhanurasana, Shalabhasana', 'Halasana, Matsyasana, Mandukasana'], LM07: ['Paschimottanasana', 'Pavanmuktasana', 'Tadasana'], LM08: ['True. Both raise the metabolic rate', 'True, but only in advanced asanas'],
    LM09: ['Makarasana', 'Tadasana', 'Halasana'], LM10: ['Standing and bending forward', 'Kneeling and bending backward', 'Lying on the back with the legs raised'],
    LM11: ['Surya Bhedhana left, Anulom-Vilom right', 'Both begin from the right'], LM12: ['Pituitary makes insulin. Asthma is the silent killer', 'Pancreas makes insulin. Diabetes is the silent killer'],
    PID01: ['Shalabhasana', 'Makarasana'], PID02: ['Bhujangasana', 'Shalabhasana'], PID03: ['Ardha-Chakrasana', 'Supta-Vajrasana'], PID04: ['Uttan Mandukasana', 'Yogamudra'], PID05: ['Mandukasana', 'Gomukhasana'],
    PID06: ['Yogamudra', 'Halasana'], PID07: ['Ardha Matsyendrasana', 'Gomukhasana'], PID08: ['Halasana', 'Uttanpadasana'], PID09: ['Katichakrasana', 'Ardha-Chakrasana'], PID10: ['Uttanpadasana', 'Halasana'],
    'CS01-i': ['Bhujangasana', 'Shalabhasana'], 'CS01-ii': ['Ardha-Chakrasana', 'Supta-Vajrasana'], 'CS01-iii': ['Kapalbhati', 'Sheetali Pranayama'], 'CS01-iv': ['10 counts inhale : 5 counts exhale', '5 counts inhale : 5 counts exhale'],
    'CS02-i': ['Makarasana', 'Halasana'], 'CS02-ii': ['Mandukasana', 'Gomukhasana'], 'CS02-iii': ['Surya Bhedhana', 'Kapalbhati'], 'CS02-iv': ['Halasana and Pavanmuktasana', 'Dhanurasana and Shalabhasana'],
    'CS03-i': ['Liver', 'Pituitary'], 'CS03-ii': ['Mandukasana', 'Paschimottanasana'], 'CS03-iii': ['Vakrasana', 'Gomukhasana'], 'CS03-iv': ['Halasana and Pavanmuktasana', 'Tadasana and Katichakrasana'],
  },
  right: {
    'CS01-ii': 'Ushtrasana', 'CS02-i': 'Shavasana', 'CS02-ii': 'Uttan Mandukasana', 'CS03-iii': 'Bhadrasana',
    LM02: 'Paschimottanasana', LM03: 'Sit in Padmasana, hold the wrists behind the back, touch the forehead to the floor', LM04: 'Mandukasana: diabetes. Uttan Mandukasana: asthma and hypertension', LM05: 'Uttanpadasana 60°, Ardha Halasana 90°',
    LM06: 'Shavasana, Bhujangasana, Gomukhasana', LM07: 'Bhujangasana', LM08: 'False. Yoga slows metabolism and arrests catabolism', LM09: 'Shavasana', LM10: 'Sitting, legs straight, bent forward to the knees', LM11: 'Surya Bhedhana right, Anulom-Vilom left', LM12: 'Pancreas makes insulin. Hypertension is the silent killer',
    PID07: 'Vakrasana', PID09: 'Urdhwahastottansana', PID10: 'Ardha Halasana', 'CS02-iv': 'Bhujangasana and Makarasana', 'CS03-iv': 'Bhujangasana and Shalabhasana', 'CS01-iv': '5 counts inhale : 10 counts exhale',
  },
};
