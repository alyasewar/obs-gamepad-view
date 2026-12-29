#pragma once

#include <vector>

#include "input_state.h"

// "Only presses": the row of buttons that are held now or were let go a moment
// ago. Kept free of OBS so it can be tested on its own. web/keys.js has the
// same timing for the browser source.

constexpr float kPressTile = 120.0f;  // size of one icon
constexpr float kPressStep = 128.0f;  // distance between icons
constexpr float kPressRowW = 900.0f;
constexpr float kPressRowH = 140.0f;

enum IvAlign { IV_ALIGN_LEFT = 0, IV_ALIGN_CENTRE, IV_ALIGN_RIGHT };

struct IvPress {
  int id = 0;           // an IvPart, or IV_PART_COUNT for the left stick, + 1 for the right
  bool held = true;
  float quiet = 0.0f;   // seconds since it was let go
  float on = 0.0f;      // 0..1 fade
  float pop = 0.0f;     // 1 right after being pressed again
  float x = -1.0f;      // centre, eased towards its place
  float fill = 1.0f;    // how far a trigger is pulled
  float ax = 0.0f, ay = 0.0f;  // stick, y down
  bool pointing = false;
  bool click = false;

  bool is_stick() const { return id >= IV_PART_COUNT; }
  float alpha() const { return on * (held ? 1.0f : 0.82f); }
  float scale() const;
};

// Moves the row on by `dt` seconds.
void iv_presses_step(std::vector<IvPress> &row, const IvInputState &state,
                     IvAlign align, float dt);
