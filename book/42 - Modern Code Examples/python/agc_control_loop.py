"""Educational models of the AGC Digital Autopilot (DAP) and TVC feedback loops.

EPISTEMIC NOTICE (`explanatory-model`):
This module provides Python 3.9+ stdlib-only educational simulations of:
1. A single-axis Reaction Control System (RCS) phase-plane deadband controller
   with rate damping and hysteresis, illustrating the core switching logic
   documented in `TJET_LAW.agc` and `P-AXIS_RCS_AUTOPILOT.agc`.
2. A Descent Propulsion System (DPS) thrust-vector gimbal & throttle feedback
   loop demonstrating closed-loop attitude/velocity tracking.

This is a simplified continuous-time/sampled-data pedagogical model; the flight
LM DAP in `Luminary099` executes at 100 ms / 50 ms cycles with Kalman rate
estimation, minimum impulse timing via `TIME6` (`T6RUPT`), and coupled U/V/P axes.
"""

from __future__ import annotations

from dataclasses import dataclass
import math
from typing import List


@dataclass
class PhasePlaneStep:
    time_s: float
    angle_rad: float
    rate_rad_s: float
    jet_cmd: int  # -1, 0, +1


def simulate_rcs_phase_plane(
    initial_angle_rad: float,
    initial_rate_rad_s: float,
    duration_s: float,
    dt_s: float = 0.05,
    deadband_rad: float = 0.01745,  # ~1.0 deg
    rate_deadband_rad_s: float = 0.0035,  # ~0.2 deg/s
    jet_accel_rad_s2: float = 0.08,
    slope_k: float = 2.0,
    hysteresis_rad: float = 0.0015,
) -> List[PhasePlaneStep]:
    """Simulate single-axis RCS attitude control on the (theta, theta_dot) phase plane.

    Switching function: e = theta + (1 / slope_k) * theta_dot (plus quadratic
    coast boundary approximation). Fires +1 or -1 thrusters outside the deadband
    and coasts inside the deadband, naturally forming a fuel-saving limit cycle.
    """
    if dt_s <= 0.0 or duration_s <= 0.0:
        raise ValueError("dt_s and duration_s must be positive")
    steps = int(round(duration_s / dt_s))
    theta = initial_angle_rad
    omega = initial_rate_rad_s
    prev_cmd = 0
    history: List[PhasePlaneStep] = []

    for i in range(steps):
        t = i * dt_s
        # Phase-plane switching error combining attitude error and rate error
        switch_err = theta + omega / slope_k
        active_db = deadband_rad - hysteresis_rad if prev_cmd != 0 else deadband_rad

        if switch_err > active_db or (
            abs(theta) <= deadband_rad and omega > rate_deadband_rad_s and switch_err > 0.5 * deadband_rad
        ):
            cmd = -1
        elif switch_err < -active_db or (
            abs(theta) <= deadband_rad and omega < -rate_deadband_rad_s and switch_err < -0.5 * deadband_rad
        ):
            cmd = 1
        else:
            cmd = 0

        history.append(PhasePlaneStep(time_s=t, angle_rad=theta, rate_rad_s=omega, jet_cmd=cmd))
        alpha = cmd * jet_accel_rad_s2
        # Semi-implicit Euler integration of rigid-body spacecraft axis
        omega = omega + alpha * dt_s
        theta = theta + omega * dt_s
        prev_cmd = cmd

    return history


@dataclass
class DpsTvcStep:
    time_s: float
    attitude_rad: float
    gimbal_rad: float
    vertical_vel_m_s: float
    throttle_frac: float


def simulate_dps_tvc_loop(
    target_vel_m_s: float,
    initial_vel_m_s: float,
    initial_attitude_rad: float,
    duration_s: float,
    dt_s: float = 0.1,
    moon_gravity_m_s2: float = 1.62,
    max_thrust_accel_m_s2: float = 4.2,
) -> List[DpsTvcStep]:
    """Simulate closed-loop DPS throttle and gimbal TVC feedback during descent."""
    steps = int(round(duration_s / dt_s))
    vel = initial_vel_m_s
    att = initial_attitude_rad
    rate = 0.0
    gimbal = 0.0
    history: List[DpsTvcStep] = []

    for i in range(steps):
        t = i * dt_s
        # Vertical velocity proportional-integral-like throttle command
        vel_err = target_vel_m_s - vel  # positive means we need upward acceleration
        desired_accel = moon_gravity_m_s2 + 0.8 * vel_err
        throttle = max(0.10, min(1.0, desired_accel / max_thrust_accel_m_s2))

        # Attitude TVC PD loop commanding DPS trim gimbal
        desired_gimbal = max(-0.105, min(0.105, -2.5 * att - 1.8 * rate))
        # First-order gimbal actuator lag (tau = 0.15 s)
        gimbal += (desired_gimbal - gimbal) * min(1.0, dt_s / 0.15)

        history.append(
            DpsTvcStep(
                time_s=t,
                attitude_rad=att,
                gimbal_rad=gimbal,
                vertical_vel_m_s=vel,
                throttle_frac=throttle,
            )
        )

        # Update rigid-body pitch/attitude and vertical velocity
        thrust_accel = throttle * max_thrust_accel_m_s2
        angular_accel = 3.2 * thrust_accel * gimbal
        rate += angular_accel * dt_s
        att += rate * dt_s
        vertical_accel = thrust_accel * math.cos(att) - moon_gravity_m_s2
        vel += vertical_accel * dt_s

    return history
