/**
 * Camera stops of the landing. A section marks itself with `data-station="name"`; while it
 * is on screen the camera rests there, and between sections it travels from one to the next.
 * `shift` moves the whole picture sideways or up (fraction of the viewport,
 * right and down are positive) to leave room for text.
 */
export type Station = {
  eye: [number, number, number];
  look: [number, number, number];
  shift: [number, number];
  /** Same, for portrait screens */
  shiftPortrait: [number, number];
  /** 1 shows the worlds at full light, lower values push them back behind the text */
  light: number;
  /** Size of the worlds. They grow when seen from outside, so they stay readable. */
  zoom?: number;
  /** 0 clears Agro and Tambo out of a close-up */
  satellites?: number;
  /** 1 steps the camera back on narrow screens so the whole subject fits */
  fit?: number;
};

export const STATIONS = {
  outside: {
    eye: [0, 5, 29],
    look: [0, 0, 0],
    shift: [0.23, 0.03],
    shiftPortrait: [0, -0.2],
    light: 1,
    zoom: 1.6,
    fit: 1,
  },
  inside: {
    eye: [0, 2.5, 8.6],
    look: [0, -0.15, 0],
    shift: [0.15, 0.02],
    shiftPortrait: [0, -0.1],
    light: 1,
    fit: 1,
  },
  demos: {
    eye: [-4, 17, 9],
    look: [-4, 19, -10],
    shift: [0, 0],
    shiftPortrait: [0, 0],
    light: 0.8,
  },
  vision: {
    eye: [6, 3, 6],
    look: [-6, 5.5, -4],
    shift: [0, 0],
    shiftPortrait: [0, 0.4],
    light: 0.8,
  },
  services: {
    eye: [5, 1.2, 8.5],
    look: [-2, 0.4, 0],
    shift: [0, 0],
    shiftPortrait: [0, 0],
    light: 0.55,
  },
  case: {
    eye: [-0.9, 0.7, 4.1],
    look: [0, 0, 0],
    shift: [0.3, -0.12],
    shiftPortrait: [0.6, 0.5],
    light: 0.9,
    satellites: 0,
  },
  process: {
    eye: [0, -1.9, 8.2],
    look: [0, -2.5, 0],
    shift: [0.27, 0.2],
    shiftPortrait: [0.5, -0.05],
    light: 0.85,
    fit: 1,
  },
  lab: {
    eye: [-4, 3, 6],
    look: [6, 5.6, -5],
    shift: [0, 0],
    shiftPortrait: [0, 0.5],
    light: 0.8,
  },
  about: {
    eye: [1, 4.5, 6],
    look: [-3, 7, -6],
    shift: [0, 0],
    shiftPortrait: [0, 0.45],
    light: 0.8,
  },
  contact: {
    eye: [0, 4, 31],
    look: [0, 0, 0],
    shift: [0.2, 0],
    shiftPortrait: [0, -0.2],
    light: 1,
    zoom: 1.6,
    fit: 1,
  },
} as const satisfies Record<string, Station>;

export type StationName = keyof typeof STATIONS;
