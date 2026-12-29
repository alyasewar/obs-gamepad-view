#include "presses.h"

#include <algorithm>
#include <cmath>

namespace {
constexpr float kHold = 0.62f, kFadeIn = 0.07f, kFadeOut = 0.26f, kStickDead = 0.28f;
}

float IvPress::scale() const {
  const float inv = 1.0f - on, eased = 1.0f - inv * inv * inv;
  const float size = held || quiet < kHold ? 0.7f + 0.3f * eased : 0.92f + 0.08f * eased;
  return size * (1.0f - 0.14f * pop);
}

void iv_presses_step(std::vector<IvPress> &row, const IvInputState &state,
                     IvAlign align, float dt) {
  dt = std::min(dt, 0.1f);
  std::vector<IvPress> now;
  for (int i = 0; i < IV_PART_COUNT; i++) {
    const float pull = i == IV_TRIGGER_L ? state.lt : i == IV_TRIGGER_R ? state.rt : state.part[i] ? 1.0f : 0.0f;
    if (pull <= 0.06f) continue;
    IvPress press;
    press.id = i;
    press.fill = pull;
    now.push_back(press);
  }
  for (int side = 0; side < 2; side++) {
    IvPress press;
    press.id = IV_PART_COUNT + side;
    press.ax = side ? state.rx : state.lx;
    press.ay = -(side ? state.ry : state.ly);
    press.pointing = std::hypot(press.ax, press.ay) > kStickDead;
    press.click = side ? state.r3 : state.l3;
    if (press.pointing || press.click) now.push_back(press);
  }

  for (IvPress &old : row) {
    const auto it = std::find_if(now.begin(), now.end(), [&](const IvPress &p) { return p.id == old.id; });
    if (it == now.end()) {
      old.held = false;
      old.quiet += dt;
      old.fill = std::max(0.0f, old.fill - dt / 0.22f);
      continue;
    }
    if (!old.held) old.pop = 1.0f;
    old.held = true;
    old.quiet = 0.0f;
    old.fill = it->fill;
    old.ax = it->ax;
    old.ay = it->ay;
    old.pointing = it->pointing;
    old.click = it->click;
    now.erase(it);
  }
  // New presses always join on the right.
  row.insert(row.end(), now.begin(), now.end());

  for (IvPress &p : row) {
    p.on = p.quiet > kHold ? std::max(0.0f, p.on - dt / kFadeOut) : std::min(1.0f, p.on + dt / kFadeIn);
    p.pop = std::max(0.0f, p.pop - dt / 0.14f);
  }
  row.erase(std::remove_if(row.begin(), row.end(), [](const IvPress &p) { return p.quiet > kHold && p.on <= 0.0f; }), row.end());

  const float wide = row.size() * kPressStep;
  const float start = align == IV_ALIGN_RIGHT ? kPressRowW - wide : align == IV_ALIGN_CENTRE ? (kPressRowW - wide) * 0.5f : 0.0f;
  for (size_t i = 0; i < row.size(); i++) {
    const float to = start + (i + 0.5f) * kPressStep;
    row[i].x = row[i].x < 0.0f ? to : row[i].x + (to - row[i].x) * std::min(1.0f, dt / kFadeIn);
  }
}
