/** Name → moving picture. In the data: "live": "probe:wire" is <Probe kind="wire" />. */
import React from 'react';
import { AddForces, Corners, Coulomb, Falloff, Frame, Quantised, Rub, Spheres, TestCharge, Wave } from './charges';
import { Cubes, Dipole, Flux, Gauss, Lines, Medium, Probe, Ring, Sheets, Torque, Tracks, Uneven } from './fields';

const SCENES = {
  rub: Rub, coulomb: Coulomb, spheres: Spheres, addforces: AddForces, corners: Corners, testcharge: TestCharge,
  quantised: Quantised, frame: Frame, falloff: Falloff, wave: Wave,
  lines: Lines, dipole: Dipole, torque: Torque, flux: Flux, gauss: Gauss, cubes: Cubes, probe: Probe,
  sheets: Sheets, medium: Medium, tracks: Tracks, uneven: Uneven, ring: Ring,
};

export default function Live({ name }) {
  const [key, kind] = String(name || '').split(':');
  const S = SCENES[key];
  return S ? <S kind={kind} /> : null;
}
