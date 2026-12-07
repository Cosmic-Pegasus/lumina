import React from "react";
import LuminaPhysicsRevisionEngine from "./LuminaPhysicsRevisionEngine";
import { LuminaCh02Shell } from "../LuminaCh02Shell";

/**
 * Lumina Class 12 Physics Chapter Revision Engine Router
 * - Routes Chapter 2 (CH_02: Electrostatic Potential & Capacitance) with adaptive_progression_engine
 *   to the connected 4-module LuminaCh02Shell.
 * - Routes Chapter 1 (CH_01: Electric Charges & Fields) to LuminaPhysicsRevisionEngine.
 */
export default function PhysicsRenderer({ topics = [] }) {
  const firstBatch = Array.isArray(topics) ? topics[0] : topics;
  const isChapter2Adaptive =
    firstBatch?.chapter_meta?.chapter_id === "CH_02" ||
    Boolean(firstBatch?.chapter_gameplan?.adaptive_progression_engine);

  if (isChapter2Adaptive) {
    return <LuminaCh02Shell />;
  }

  return <LuminaPhysicsRevisionEngine batches={topics} />;
}
