import { CARE } from './benefits';
import { solve } from './rig';

/** The five illnesses, in the order the syllabus lists them. */
export const ILLS = { O: 'Obesity', D: 'Diabetes', A: 'Asthma', H: 'Hypertension', B: 'Back pain' };

/* Seats and stances many poses begin from */
const HANG = { armN: [-86, -90], armF: [-94, -90] };
const STAND = { sp: [90, 90], legN: [-90, -90, 0], legF: [-90, -90, 0], ...HANG };
const FRONT = { view: 'front', even: true, turn: 0, ws: 1, wh: 1 };
const FACING = { ...FRONT, sp: [90, 90], legN: [-91, -90, [-85, 0.45]], legF: [-89, -90, [-95, 0.45]], armN: [-80, -86], armF: [-100, -94] };
const APART = { ...FACING, legN: [-72, -80, [-60, 0.5]], legF: [-108, -100, [-120, 0.5]] };
const PRONE = { sp: [0, 0], nk: 0, legN: [180, 180, 180], legF: [180, 180, 180], armN: [180, 180], armF: [180, 180] };
const SUPINE = { sp: [180, 180], nk: 180, legN: [0, 0, 70], legF: [0, 0, 70], armN: [0, 0], armF: [0, 0] };
const VAJRA = { sp: [90, 90], legN: [-4, 184, 180], legF: [-4, 184, 180], armN: { on: 'knN', x: -14, y: 10, bend: -1 }, armF: { on: 'knN', x: -10, y: 10, bend: -1 } };
const LOTUS = { sp: [90, 90], legN: [[2, 0.86], [172, 0.72], 170], legF: [[-6, 0.94], [184, 0.8], 180], armN: { on: 'knN', x: -8, y: 9, bend: -1 }, armF: { on: 'knF', x: -8, y: 9, bend: -1 } };
const DANDA = { sp: [90, 90], legN: [0, 0, 82], legF: [0, 0, 82], armN: { on: 'hip', x: -14, y: -8, bend: 1 }, armF: { on: 'hip', x: -12, y: -8, bend: 1 } };

const n = 'normal';
const f = (base, breath, say, more = {}) => ({ ...base, ...more, breath, say });

/**
 * z: size on screen. at: [joint that stays put, where]. show: the frame that names the pose. tip: [frame, joint, words, dx, dy].
 * Steps and numbers follow the chapter file.
 */
const LIST = [
  {
    id: 'tadasana', name: 'Tadasana', en: 'Palm tree pose', seat: 'Standing', ills: 'OAHB', z: 0.84, show: 3, tip: [[3, 'toN', 'On your toes', 78, 22], [2, 'haN', 'Palms face up', 84, -6]],
    frames: [
      f(FACING, n, 'Stand straight, feet together or 10 cm apart.'),
      f(FACING, n, 'Interlock your fingers and turn the palms outward.', { armN: { on: 'sh', y: -34, bend: -1 }, armF: { on: 'sh', y: -34, bend: 1 } }),
      f(FACING, 'in', 'Breathe in, raise the arms overhead and lift the heels.', { armN: { on: 'sh', y: 74, bend: -1 }, armF: { on: 'sh', y: 74, bend: 1 }, legN: [-91, -90, [-88, 1]], legF: [-89, -90, [-92, 1]] }),
      f(FACING, 'hold', 'Fix your eyes on one point on the wall. Stretch the whole body up.', { armN: { on: 'sh', y: 76, bend: -1 }, armF: { on: 'sh', y: 76, bend: 1 }, legN: [-91, -90, [-88, 1.12]], legF: [-89, -90, [-92, 1.12]] }),
      f(FACING, 'out', 'Breathe out and lower the heels and arms together.'),
    ],
  },
  {
    id: 'katichakrasana', name: 'Katichakrasana', en: 'Standing waist twist', seat: 'Standing', ills: 'ODH', z: 0.94, show: 2, tip: [[2, 'haF', 'On the opposite shoulder', 66, -34], [0, 'toN', '2 to 3 feet apart', 84, 26]],
    frames: [
      f(APART, n, 'Stand with the legs 2 to 3 feet apart.'),
      f(APART, 'in', 'Breathe in and raise both arms to shoulder height.', { armN: [2, 0], armF: [178, 180] }),
      f(APART, 'out', 'Breathe out and twist. One palm lands on the opposite shoulder, the other arm wraps behind the waist.', { ws: 0.62, turn: 0.9, armF: { on: 'shN', x: 2, y: -2, bend: -1 }, armN: { on: 'mid', x: -4, y: -14, bend: -1 } }),
      f(APART, 'in', 'Breathe in and come back to the centre.', { armN: [2, 0], armF: [178, 180] }),
      f(APART, 'out', 'Breathe out and twist to the other side. Do 3 rounds.', { ws: 0.62, turn: -0.9, armN: { on: 'shF', x: -2, y: -2, bend: 1 }, armF: { on: 'mid', x: 4, y: -14, bend: 1 } }),
    ],
  },
  {
    id: 'urdhwahastottansana', name: 'Urdhwahastottansana', en: 'Upward salute, side bend', seat: 'Standing', ills: 'AB', z: 0.84, show: 2, tip: [[2, 'toF', 'Feet stay flat', -88, 22], [2, 'mid', 'Bend from the waist', -98, -14]],
    frames: [
      f(FACING, n, 'Stand straight with the feet flat on the mat.'),
      f(FACING, 'in', 'Breathe in, interlock the fingers and raise both arms.', { armN: { on: 'sh', y: 74, bend: -1 }, armF: { on: 'sh', y: 74, bend: 1 } }),
      f(FACING, 'out', 'Breathe out and bend sideways from the waist.', { sp: [76, 52], nk: 44, armN: { on: 'sh', x: 52, y: 52, bend: -1 }, armF: { on: 'sh', x: 52, y: 52, bend: 1 } }),
      f(FACING, 'in', 'Breathe in, come up, then bend to the other side.', { armN: { on: 'sh', y: 74, bend: -1 }, armF: { on: 'sh', y: 74, bend: 1 } }),
    ],
  },
  {
    id: 'ardhachakrasana', name: 'Ardha-Chakrasana', en: 'Standing half-wheel', seat: 'Standing', ills: 'B', z: 0.86, show: 2, tip: [[2, 'anN', 'Standing, not kneeling', 104, 6]],
    frames: [
      f(STAND, n, 'Stand straight with the feet together.'),
      f(STAND, 'in', 'Breathe in and raise the arms overhead.', { armN: [88, 90], armF: [90, 92] }),
      f(STAND, 'in', 'Push the hips a little forward and bend back slowly.', { sp: [104, 134], nk: 148, armN: [146, 158], armF: [148, 160], legN: [-98, -94, 0], legF: [-98, -94, 0] }),
      f(STAND, 'out', 'Breathe out and come back up without a jerk.'),
    ],
  },
  {
    id: 'bhujangasana', name: 'Bhujangasana', en: 'Cobra pose', seat: 'On the belly', ills: 'DAHB', z: 1.34, show: 2, tip: [[2, 'hip', 'Navel stays down', -30, -74], [1, 'elN', 'Elbows close to the ribs', -30, -58]],
    frames: [
      f(PRONE, n, 'Lie on your stomach, legs straight, toes together.', { armN: [174, 180], armF: [174, 180] }),
      f(PRONE, n, 'Place the palms flat beside the shoulders.', { armN: { on: 'sh', x: -4, y: -5, bend: -1 }, armF: { on: 'sh', x: 4, y: -5, bend: -1 } }),
      f(PRONE, 'in', 'Breathe in and lift the forehead, chest and thorax, only up to the navel.', { sp: [20, 66], nk: 84, armN: { on: 'sh', x: 8, y: -53, bend: -1 }, armF: { on: 'sh', x: 14, y: -53, bend: -1 } }),
      f(PRONE, 'hold', 'Look up and hold for 10 to 15 seconds.', { sp: [22, 70], nk: 108, armN: { on: 'sh', x: 8, y: -55, bend: -1 }, armF: { on: 'sh', x: 14, y: -55, bend: -1 } }),
      f(PRONE, 'out', 'Breathe out and lower the chest and forehead to the mat.', { armN: { on: 'sh', x: -4, y: -5, bend: -1 }, armF: { on: 'sh', x: 4, y: -5, bend: -1 } }),
    ],
  },
  {
    id: 'shalabhasana', name: 'Shalabhasana', en: 'Locust pose', seat: 'On the belly', ills: 'D', z: 1.34, show: 1, tip: [[1, 'knN', 'No bend at the knee', 6, -58]],
    frames: [
      f(PRONE, n, 'Lie face down with the arms along the body.'),
      f(PRONE, 'in', 'Breathe in and raise both legs. Keep the knees straight.', { legN: [150, 150, 152], legF: [153, 153, 155] }),
      f(PRONE, 'hold', 'Hold. The chest and chin stay on the mat.', { legN: [148, 148, 150], legF: [151, 151, 153] }),
      f(PRONE, 'out', 'Breathe out and lower the legs slowly.'),
    ],
  },
  {
    id: 'dhanurasana', name: 'Dhanurasana', en: 'Bow pose', seat: 'On the belly', ills: 'ODA', z: 1.4, show: 2, tip: [[2, 'hip', 'Only the abdomen rests', 14, 44], [2, 'anN', 'Hands hold the ankles', -78, -18]],
    frames: [
      f(PRONE, n, 'Lie on your stomach.'),
      f(PRONE, n, 'Bend the knees and hold both ankles from behind.', { sp: [12, 34], nk: 38, legN: [172, 48, 40], legF: [172, 50, 42], armN: { on: 'anN', bend: 1 }, armF: { on: 'anF', bend: 1 } }),
      f(PRONE, 'in', 'Breathe in and lift the chest and thighs together, like a bow.', { sp: [32, 66], nk: 82, legN: [149, 62, 62], legF: [151, 64, 64], armN: { on: 'anN', bend: 1 }, armF: { on: 'anF', bend: 1 } }),
      f(PRONE, 'out', 'Breathe out, let go of the ankles and rest.'),
    ],
  },
  {
    id: 'makarasana', name: 'Makarasana', en: 'Crocodile pose', seat: 'On the belly', ills: 'HB', z: 1.34, show: 1, tip: [[1, 'head', 'Head on folded arms', -14, -62], [1, 'anN', 'Toes out, heels in', 6, -56]],
    frames: [
      f(PRONE, n, 'Lie on your stomach with the legs apart.', { armN: [0, 0], armF: [0, 0] }),
      f(PRONE, n, 'Fold the arms and rest the head on them. Toes point outward, heels inward.', { sp: [3, 12], nk: 4, armN: { on: 'sh', x: 34, y: -13, bend: -1 }, armF: { on: 'sh', x: 30, y: -13, bend: -1 }, legN: [180, 180, 200], legF: [180, 180, 200] }),
      f(PRONE, n, 'Breathe slowly and let the whole body rest.', { sp: [5, 14], nk: 4, armN: { on: 'sh', x: 34, y: -15, bend: -1 }, armF: { on: 'sh', x: 30, y: -15, bend: -1 }, legN: [180, 180, 200], legF: [180, 180, 200] }),
    ],
  },
  {
    id: 'pavanmuktasana', name: 'Pavanmuktasana', en: 'Wind-relieving pose', seat: 'On the back', ills: 'OD', z: 1.34, show: 2, tip: [[2, 'knN', 'Knees press the abdomen', 26, -48]],
    frames: [
      f(SUPINE, n, 'Lie flat on your back.'),
      f(SUPINE, 'in', 'Breathe in and bend both knees.', { legN: [112, -14, 10], legF: [114, -12, 12], armN: { on: 'knN', x: 16, y: -4, bend: 1 }, armF: { on: 'knF', x: 16, y: -4, bend: 1 } }),
      f(SUPINE, 'out', 'Breathe out, press the knees to the chest and tuck the chin between them.', { sp: [174, 152], nk: 108, legN: [138, -8, 14], legF: [140, -6, 16], armN: { on: 'knN', x: 18, y: 2, bend: 1 }, armF: { on: 'knF', x: 18, y: 2, bend: 1 } }),
      f(SUPINE, n, 'Rock back and forth 5 to 10 times, then side to side.', { sp: [164, 142], nk: 100, legN: [130, -16, 6], legF: [132, -14, 8], armN: { on: 'knN', x: 18, y: 2, bend: 1 }, armF: { on: 'knF', x: 18, y: 2, bend: 1 } }),
    ],
  },
  {
    id: 'uttanpadasana', name: 'Uttanpadasana', en: 'Raised leg pose', seat: 'On the back', ills: 'H', z: 1.34, show: 3, arc: [30, 45, 60],
    frames: [
      f(SUPINE, n, 'Lie flat with the palms beside the body.'),
      f(SUPINE, 'in', 'Breathe in and raise both straight legs to 30°.', { legN: [30, 30, 112], legF: [30, 30, 112] }),
      f(SUPINE, 'in', 'Then 45°.', { legN: [45, 45, 126], legF: [45, 45, 126] }),
      f(SUPINE, 'hold', 'Stop at 60°. This pose never goes higher.', { legN: [60, 60, 140], legF: [60, 60, 140] }),
      f(SUPINE, 'out', 'Breathe out and lower the legs in the same stages.'),
    ],
  },
  {
    id: 'ardhahalasana', name: 'Ardha Halasana', en: 'Half plough pose', seat: 'On the back', ills: 'H', z: 1.34, show: 3, arc: [30, 60, 90],
    frames: [
      f(SUPINE, n, 'Lie flat with the palms beside the body.'),
      f(SUPINE, 'in', 'Breathe in and raise both straight legs to 30°.', { legN: [30, 30, 112], legF: [30, 30, 112] }),
      f(SUPINE, 'in', 'Then 60°.', { legN: [60, 60, 140], legF: [60, 60, 140] }),
      f(SUPINE, 'hold', 'Stop at 90°, straight up. Hold for 15 to 30 seconds.', { legN: [90, 90, 172], legF: [90, 90, 172] }),
      f(SUPINE, 'out', 'Breathe out and lower the legs slowly.'),
    ],
  },
  {
    id: 'halasana', name: 'Halasana', en: 'Plough pose', seat: 'On the back', ills: 'O', z: 1.34, show: 3, at: ['sh', 262], tip: [[3, 'toN', 'Toes behind the head', -6, -56]],
    frames: [
      f(SUPINE, n, 'Lie flat with the palms beside the body.'),
      f(SUPINE, 'in', 'Breathe in and raise the legs in stages: 30°, 60°.', { legN: [60, 60, 140], legF: [60, 60, 140] }),
      f(SUPINE, 'in', 'Then 90°.', { legN: [90, 90, 172], legF: [90, 90, 172] }),
      f(SUPINE, 'out', 'Breathe out, lift the hips and take the toes to the floor behind the head.', { sp: [264, 236], nk: 184, legN: [215, 218, 262], legF: [215, 218, 262] }),
      f(SUPINE, 'in', 'Come back the same way, slowly.'),
    ],
  },
  {
    id: 'matsyasana', name: 'Matsyasana', en: 'Fish pose', seat: 'On the back', ills: 'OA', z: 1.5, show: 2, tip: [[2, 'head', 'Crown on the floor', -10, -52], [2, 'knN', 'Legs crossed', 34, -40]],
    frames: [
      f(LOTUS, n, 'Sit in Padmasana, with the legs crossed.'),
      f(LOTUS, 'out', 'Lie back with the help of the elbows.', { sp: [180, 180], nk: 180, armN: { on: 'hip', x: 4, y: -4, bend: 1 }, armF: { on: 'hip', x: 4, y: -4, bend: 1 } }),
      f(LOTUS, 'in', 'Breathe in, lift the chest and rest the crown of the head on the floor.', { sp: [150, 197], nk: 232, armN: { on: 'anN', x: 2, y: 2, bend: 1 }, armF: { on: 'anN', x: 2, y: 0, bend: 1 } }),
      f(LOTUS, 'out', 'Breathe out and lower the back to the mat.', { sp: [180, 180], nk: 180, armN: { on: 'hip', x: 4, y: -4, bend: 1 }, armF: { on: 'hip', x: 4, y: -4, bend: 1 } }),
    ],
  },
  {
    id: 'saralamatsyasana', name: 'Sarala Matsyasana', en: 'Easy fish pose', seat: 'On the back', ills: 'H', z: 1.34, show: 1, tip: [[1, 'knN', 'Legs stay straight', 26, -46], [1, 'elN', 'Weight on the elbows', -4, -92]],
    frames: [
      f(SUPINE, n, 'Lie flat with the legs straight.'),
      f(SUPINE, 'in', 'Breathe in and lift the chest, with the weight on the elbows.', { sp: [150, 197], nk: 230, armN: { on: 'hip', x: 2, y: -2, bend: 1 }, armF: { on: 'hip', x: 2, y: -2, bend: 1 } }),
      f(SUPINE, 'hold', 'Hold for 30 seconds.', { sp: [148, 198], nk: 232, armN: { on: 'hip', x: 2, y: -2, bend: 1 }, armF: { on: 'hip', x: 2, y: -2, bend: 1 } }),
      f(SUPINE, 'out', 'Breathe out and lower the back.'),
    ],
  },
  {
    id: 'shavasana', name: 'Shavasana', en: 'Corpse pose', seat: 'On the back', ills: 'H', z: 1.34, show: 1, above: true, tip: [[1, 'haN', 'Palms up, 6 inches away', 40, -36], [1, 'toN', 'Legs 1.5 feet apart', -26, -56]],
    frames: [
      f({ ...FRONT, top: true, sp: [180, 180], legN: [0, 0, [10, 0.5]], legF: [0, 0, [-10, 0.5]], armN: [4, 0], armF: [-4, 0] }, n, 'Seen from above. Lie flat on your back.'),
      f({ ...FRONT, top: true, sp: [180, 180], legN: [11, 11, [40, 0.6]], legF: [-11, -11, [-40, 0.6]], armN: [22, 11], armF: [-22, -11] }, n, 'Legs 1.5 feet apart. Hands 6 inches from the body, palms facing up.'),
      f({ ...FRONT, top: true, sp: [180, 180], legN: [12, 12, [44, 0.6]], legF: [-12, -12, [-44, 0.6]], armN: [23, 12], armF: [-23, -12] }, n, 'Close the eyes. Relax every muscle from toe to head and breathe slowly.'),
    ],
  },
  {
    id: 'ushtrasana', name: 'Ushtrasana', en: 'Camel pose', seat: 'Kneeling', ills: 'ODAB', z: 1.16, show: 2, at: ['knN', 262], tip: [[2, 'knN', 'Thighs upright', 66, -24], [2, 'haN', 'Palms on the heels', -86, -22]],
    frames: [
      f(VAJRA, n, 'Sit in Vajrasana, on your heels.'),
      f(VAJRA, n, 'Kneel up. Thighs vertical, knees shoulder-width apart.', { legN: [-90, 180, 180], legF: [-90, 180, 180], ...HANG }),
      f(VAJRA, 'in', 'Breathe in, push the hips forward, and place both palms on the heels.', { sp: [122, 170], nk: 186, legN: [-94, 180, 180], legF: [-94, 180, 180], armN: { on: 'anN', y: 7, bend: 1 }, armF: { on: 'anF', x: 4, y: 7, bend: 1 } }),
      f(VAJRA, n, 'Drop the head back gently and breathe normally.', { sp: [124, 172], nk: 200, legN: [-95, 180, 180], legF: [-95, 180, 180], armN: { on: 'anN', y: 7, bend: 1 }, armF: { on: 'anF', x: 4, y: 7, bend: 1 } }),
      f(VAJRA, 'out', 'Breathe out, release the palms and return to Vajrasana.'),
    ],
  },
  {
    id: 'suptavajrasana', name: 'Supta-Vajrasana', en: 'Reclined thunderbolt', seat: 'Kneeling', ills: 'D', z: 1.34, show: 2, at: ['hip', 268], tip: [[2, 'knN', 'Knees folded and together', 14, -54]],
    frames: [
      f(VAJRA, n, 'Sit in Vajrasana, on your heels.'),
      f(VAJRA, 'out', 'Lean back, one elbow at a time.', { sp: [140, 148], nk: 130, armN: { on: 'hip', x: -46, y: -6, bend: 1 }, armF: { on: 'hip', x: -42, y: -6, bend: 1 } }),
      f(VAJRA, n, 'Lie flat with the hands under the shoulders. Keep the knees together.', { sp: [190, 186], nk: 180, armN: { on: 'sh', x: -6, y: -6, bend: -1 }, armF: { on: 'sh', x: -2, y: -6, bend: -1 } }),
      f(VAJRA, 'in', 'Come back up with the help of the elbows.'),
    ],
  },
  {
    id: 'mandukasana', name: 'Mandukasana', en: 'Frog pose', seat: 'Kneeling', ills: 'D', z: 1.4, show: 2, tip: [[2, 'mid', 'Fists press the navel', -58, -46]],
    frames: [
      f(VAJRA, n, 'Sit in Vajrasana, on your heels.'),
      f(VAJRA, 'in', 'Make fists and press them beside the navel. Breathe in.', { armN: { on: 'hip', x: 15, y: 24, bend: -1 }, armF: { on: 'hip', x: 18, y: 26, bend: -1 } }),
      f(VAJRA, 'out', 'Breathe out and bend forward. Keep looking straight ahead.', { sp: [44, 20], nk: 34, armN: { on: 'mid', x: 4, y: -14, bend: -1 }, armF: { on: 'mid', x: 7, y: -14, bend: -1 } }),
      f(VAJRA, 'in', 'Breathe in and rise. Repeat 3 to 4 times.', { armN: { on: 'hip', x: 15, y: 24, bend: -1 }, armF: { on: 'hip', x: 18, y: 26, bend: -1 } }),
    ],
  },
  {
    id: 'uttanmandukasana', name: 'Uttan Mandukasana', en: 'Upright frog pose', seat: 'Kneeling', ills: 'AH', z: 1.34, show: 2, tip: [[2, 'elN', 'Palms behind opposite shoulders', 24, -26], [2, 'knF', 'Knees wide', -44, -38]],
    frames: [
      f({ ...FRONT, sp: [90, 90], legN: [[-50, 0.4], [-60, 0.2], [-90, 0.2]], legF: [[-130, 0.4], [-120, 0.2], [-90, 0.2]] }, n, 'Seen from the front. Sit in Vajrasana.', { armN: { on: 'knN', x: 4, y: 8, bend: 1 }, armF: { on: 'knF', x: -4, y: 8, bend: -1 } }),
      f({ ...FRONT, sp: [90, 90], legN: [[-16, 0.92], [196, 0.7], [180, 0.4]], legF: [[196, 0.92], [-16, 0.7], [0, 0.4]] }, n, 'Move the knees wide apart. The toes touch each other.', { armN: { on: 'knN', x: -8, y: 8, bend: 1 }, armF: { on: 'knF', x: 8, y: 8, bend: -1 } }),
      f({ ...FRONT, sp: [90, 90], legN: [[-16, 0.92], [196, 0.7], [180, 0.4]], legF: [[196, 0.92], [-16, 0.7], [0, 0.4]] }, 'in', 'Raise the arms and cross the palms behind the opposite shoulders. Stay upright.', { under: true, armN: [70, 196], armF: [110, -16] }),
      f({ ...FRONT, sp: [90, 90], legN: [[-16, 0.92], [196, 0.7], [180, 0.4]], legF: [[196, 0.92], [-16, 0.7], [0, 0.4]] }, n, 'Breathe deeply and normally.', { under: true, armN: [72, 197], armF: [108, -17] }),
    ],
  },
  {
    id: 'paschimottanasana', name: 'Paschimottanasana', en: 'Seated forward bend', seat: 'Sitting', ills: 'OD', z: 1.26, show: 2, at: ['hip', 158], tip: [[2, 'head', 'Forehead to the knees', 10, -58], [2, 'haN', 'Fingers hold the toes', 26, -74]],
    frames: [
      f(DANDA, n, 'Sit with both legs straight in front.'),
      f(DANDA, 'in', 'Breathe in and raise the arms.', { armN: [86, 90], armF: [88, 92] }),
      f(DANDA, 'out', 'Breathe out, bend forward, hold the toes and touch the forehead to the knees.', { sp: [42, 4], nk: -12, armN: { on: 'toN', x: -3, y: -2, bend: -1 }, armF: { on: 'toN', x: 0, y: 0, bend: -1 } }),
      f(DANDA, 'in', 'Breathe in and rise.', { armN: [86, 90], armF: [88, 92] }),
    ],
  },
  {
    id: 'gomukhasana', name: 'Gomukhasana', en: 'Cow face pose', seat: 'Sitting', ills: 'DAHB', z: 1.3, show: 2, tip: [[2, 'haN', 'Fingers clasp behind the spine', 150, -50], [0, 'knN', 'Knees stacked', 88, -14]],
    frames: (() => {
      const seat = { ...FRONT, even: false, sp: [90, 90], legN: [[-152, 0.24], [-6, 0.98], [0, 0.6]], legF: [[-42, 0.34], [190, 1], [180, 0.6]] };
      const clasp = { armN: [56, [238, 1.2]], armF: [-104, 34] };
      const back = { ...seat, view: 'back', ...clasp };
      return [
        f(seat, n, 'Seen from the front. Stack one knee over the other, feet beside the hips.', { armN: { on: 'knN', x: 6, y: 8, bend: 1 }, armF: { on: 'knF', x: -6, y: 12, bend: -1 } }),
        f(seat, 'in', 'One elbow goes up, the other goes down, both behind the back.', { under: true, ...clasp }),
        f(back, 'out', 'Now from behind. The fingers clasp near the spine.'),
        f(back, n, 'Keep the back straight and breathe normally. Then change sides.'),
      ];
    })(),
  },
  {
    id: 'yogamudra', name: 'Yogamudra', en: 'A mudra, not an asana', seat: 'Sitting', ills: 'D', z: 1.46, show: 2, tip: [[2, 'haN', 'One hand holds the wrist', -38, -44], [2, 'head', 'Forehead on the floor', 32, -52]],
    frames: [
      f(LOTUS, n, 'Sit in Padmasana, with the legs crossed.'),
      f(LOTUS, 'in', 'Hold one wrist behind the back. Breathe in.', { armN: { on: 'hip', x: -19, y: 20, bend: 1 }, armF: { on: 'hip', x: -17, y: 16, bend: 1 } }),
      f(LOTUS, 'out', 'Breathe out, bend forward and touch the forehead to the floor.', { sp: [32, 0], nk: -14, armN: { on: 'mid', x: -26, y: 22, bend: -1 }, armF: { on: 'mid', x: -28, y: 18, bend: -1 } }),
      f(LOTUS, 'in', 'Breathe in and come up.', { armN: { on: 'hip', x: -19, y: 20, bend: 1 }, armF: { on: 'hip', x: -17, y: 16, bend: 1 } }),
    ],
  },
  {
    id: 'ardhamatsyendrasana', name: 'Ardha Matsyendrasana', en: 'Half lord of the fishes', seat: 'Sitting', ills: 'OD', z: 1.42, show: 2, tip: [[2, 'knF', 'Both legs folded', 78, 6]],
    frames: [
      f(DANDA, n, 'Sit with both legs straight in front.'),
      f(DANDA, n, 'Fold one leg flat with the heel at the perineum. Place the other foot across it.', { legN: [58, -66, 0], legF: [-3, [183, 0.92], 180], armN: { on: 'knN', x: -8, y: 4, bend: -1 }, armF: { on: 'hip', x: -22, y: -6, bend: 1 } }),
      f(DANDA, 'out', 'Breathe out and twist. Look back over the shoulder.', { ws: 0.85, turn: -0.95, legN: [58, -66, 0], legF: [-3, [183, 0.92], 180], armN: { on: 'anN', x: -4, y: 8, bend: 1 }, armF: { on: 'hip', x: -20, y: 14, bend: 1 } }),
      f(DANDA, 'in', 'Breathe in, come back to the centre and change sides.', { legN: [58, -66, 0], legF: [-3, [183, 0.92], 180], armN: { on: 'knN', x: -8, y: 4, bend: -1 }, armF: { on: 'hip', x: -22, y: -6, bend: 1 } }),
    ],
  },
  {
    id: 'vakrasana', name: 'Vakrasana', en: 'Twisted pose', seat: 'Sitting', ills: 'AHB', z: 1.26, show: 2, at: ['hip', 186], tip: [[2, 'anF', 'One leg stays straight', 8, -44], [2, 'haF', 'Palm flat on the floor', -58, -62]],
    frames: [
      f(DANDA, n, 'Sit with both legs straight in front.'),
      f(DANDA, 'in', 'Bend one knee and place that foot beside the other knee.', { legN: [58, -66, 0], armN: { on: 'knN', x: -8, y: 4, bend: -1 } }),
      f(DANDA, 'out', 'Breathe out and twist toward the bent knee. The rear palm rests on the floor.', { ws: 0.85, turn: -0.95, legN: [58, -66, 0], armN: { on: 'anN', x: -4, y: 8, bend: 1 }, armF: { on: 'hip', x: -44, y: -8, bend: 1 } }),
      f(DANDA, 'in', 'Breathe in, come back and change sides.', { legN: [58, -66, 0], armN: { on: 'knN', x: -8, y: 4, bend: -1 } }),
    ],
  },
  {
    id: 'bhadrasana', name: 'Bhadrasana', en: 'Gracious pose, the one for arthritis', seat: 'Sitting', ills: 'B', z: 1.3, show: 2, tip: [[2, 'knN', 'Knees press down', 26, -52], [2, 'toF', 'Heels at the perineum', -96, 30]],
    frames: [
      f({ ...FRONT, sp: [90, 90] }, n, 'Seen from the front. Sit straight with the knees bent.', { legN: [[42, 0.7], [-112, 0.95], [-90, 0.3]], legF: [[138, 0.7], [-68, 0.95], [-90, 0.3]], armN: { on: 'knN', x: -2, y: 8, bend: 1 }, armF: { on: 'knF', x: 2, y: 8, bend: -1 } }),
      f({ ...FRONT, sp: [90, 90] }, n, 'Join the soles and pull the heels in to the perineum.', { legN: [[14, 0.9], [205, 1], [190, 0.4]], legF: [[166, 0.9], [-25, 1], [-10, 0.4]], armN: { on: 'anN', x: 8, y: 6, bend: 1 }, armF: { on: 'anF', x: -8, y: 6, bend: -1 } }),
      f({ ...FRONT, sp: [90, 90] }, n, 'Press the knees down toward the mat. Keep the spine erect and breathe slowly.', { legN: [[-9, 1], [188, 1], [180, 0.4]], legF: [[189, 1], [-8, 1], [0, 0.4]], armN: { on: 'anN', x: 8, y: 6, bend: 1 }, armF: { on: 'anF', x: -8, y: 6, bend: -1 } }),
    ],
  },
];

export const POSES = Object.fromEntries(LIST.map((p) => [p.id, { ...p, ...CARE[p.id], solved: solve(p.frames) }]));

const squash = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
const NAMES = LIST.map((p) => [squash(p.name), p.id]).sort((a, b) => b[0].length - a[0].length);
/** Every pose a sentence names, longest names first so "Ardha Halasana" is not also "Halasana". */
export function posesIn(text) {
  let left = squash(text);
  const hit = [];
  NAMES.forEach(([name, id]) => {
    if (left.includes(name)) {
      hit.push(id);
      left = left.split(name).join('|');
    }
  });
  return hit;
}

/** For the two pictures that are not poses in the syllabus: sitting still, and one stride of a run. */
export const SEATED = solve([LOTUS])[0];
export const STRIDE = solve([
  { sp: [80, 76], nk: 80, legN: [-52, -96, -20], legF: [-128, -168, 210], armN: [-140, -44], armF: [-40, 52] },
  { sp: [80, 76], nk: 80, legN: [-88, -128, -60], legF: [-84, -160, 220], armN: [-96, 6], armF: [-84, 14] },
  { sp: [80, 76], nk: 80, legN: [-128, -168, -150], legF: [-52, -96, -20], armN: [-40, 52], armF: [-140, -44] },
  { sp: [80, 76], nk: 80, legN: [-84, -160, -140], legF: [-88, -128, -60], armN: [-84, 14], armF: [-96, 6] },
]);
export const UPRIGHT = solve([{ ...FACING, armN: [-68, -80], armF: [-112, -100] }])[0];
