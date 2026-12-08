"""Educational orbital mechanics and Lambert/conic rendezvous targeting models.

EPISTEMIC NOTICE (`explanatory-model`):
This module implements modern Python 3.9+ stdlib-only educational models of
two-body Keplerian propagation (analytic universal/Lagrange f & g solver vs. RK4)
and conic Lambert rendezvous targeting. In `Luminary099` and `Comanche055`,
`CONIC_SUBROUTINES.agc` and `LAMBERT_AIMPOINT_GUIDANCE.agc` perform these
computations using 28-bit double-precision Interpretive instructions and
universal-variable iteration (`TIME-THETA` / `LAMBERT`) tuned for fixed-point
scaling. Here, standard IEEE-754 floats are used to illuminate the astrodynamics.
"""

from __future__ import annotations

from dataclasses import dataclass
import math
from typing import Tuple

from agc_navigation import (
    MU_MOON,
    Vec3,
    integrate_state_rk4,
    vec_add,
    vec_dot,
    vec_norm,
    vec_scale,
    vec_sub,
)


def specific_orbital_energy(r: Vec3, v: Vec3, mu: float = MU_MOON) -> float:
    """Specific mechanical energy epsilon = v^2 / 2 - mu / |r|."""
    rmag = vec_norm(r)
    vmag2 = vec_dot(v, v)
    return 0.5 * vmag2 - mu / rmag


def angular_momentum(r: Vec3, v: Vec3) -> Vec3:
    """Specific angular momentum vector h = r x v."""
    return (
        r[1] * v[2] - r[2] * v[1],
        r[2] * v[0] - r[0] * v[2],
        r[0] * v[1] - r[1] * v[0],
    )


def stumpff_c(z: float) -> float:
    """Stumpff function C(z) for universal variable Kepler/Lambert solvers."""
    if z > 1e-6:
        sz = math.sqrt(z)
        return (1.0 - math.cos(sz)) / z
    if z < -1e-6:
        sz = math.sqrt(-z)
        return (math.cosh(sz) - 1.0) / (-z)
    return 0.5 - z / 24.0 + (z * z) / 720.0


def stumpff_s(z: float) -> float:
    """Stumpff function S(z) for universal variable Kepler/Lambert solvers."""
    if z > 1e-6:
        sz = math.sqrt(z)
        return (sz - math.sin(sz)) / (sz ** 3)
    if z < -1e-6:
        sz = math.sqrt(-z)
        return (math.sinh(sz) - sz) / (sz ** 3)
    return 1.0 / 6.0 - z / 120.0 + (z * z) / 5040.0


def propagate_kepler_fg(
    r0: Vec3,
    v0: Vec3,
    dt: float,
    mu: float = MU_MOON,
    tol: float = 1e-11,
    max_iter: int = 60,
) -> Tuple[Vec3, Vec3]:
    """Propagate an elliptical/hyperbolic two-body orbit analytically using universal f & g."""
    if dt == 0.0:
        return r0, v0
    r0_mag = vec_norm(r0)
    v0_sq = vec_dot(v0, v0)
    vr0 = vec_dot(r0, v0) / r0_mag
    alpha = 2.0 / r0_mag - v0_sq / mu  # 1 / a

    # Initial guess for universal anomaly chi (Bate, Mueller & White / Vallado)
    sqrt_mu = math.sqrt(mu)
    if alpha > 1e-12:
        chi = sqrt_mu * alpha * dt
    elif alpha < -1e-12:
        a = 1.0 / alpha  # negative semi-major axis
        sign_dt = 1.0 if dt >= 0.0 else -1.0
        denom = vec_dot(r0, v0) + sign_dt * math.sqrt(-mu * a) * (1.0 - r0_mag * alpha)
        ratio = max(1e-12, (-2.0 * mu * alpha * dt) / denom) if abs(denom) > 1e-12 else 1.0
        chi = sign_dt * math.sqrt(-a) * math.log(ratio)
    else:
        chi = sqrt_mu * dt / r0_mag

    for _ in range(max_iter):
        z = alpha * chi * chi
        c_z = stumpff_c(z)
        s_z = stumpff_s(z)
        f_chi = (
            (r0_mag * vr0 / sqrt_mu) * chi * chi * c_z
            + (1.0 - alpha * r0_mag) * (chi ** 3) * s_z
            + r0_mag * chi
            - sqrt_mu * dt
        )
        df_chi = (
            (r0_mag * vr0 / sqrt_mu) * chi * (1.0 - alpha * chi * chi * s_z)
            + (1.0 - alpha * r0_mag) * chi * chi * c_z
            + r0_mag
        )
        delta = f_chi / df_chi
        chi -= delta
        if abs(delta) < tol:
            break

    z = alpha * chi * chi
    c_z = stumpff_c(z)
    s_z = stumpff_s(z)
    f = 1.0 - (chi * chi / r0_mag) * c_z
    g = dt - (1.0 / sqrt_mu) * (chi ** 3) * s_z
    r = vec_add(vec_scale(f, r0), vec_scale(g, v0))
    rmag = vec_norm(r)
    fdot = (sqrt_mu / (rmag * r0_mag)) * (alpha * (chi ** 3) * s_z - chi)
    gdot = 1.0 - (chi * chi / rmag) * c_z
    v = vec_add(vec_scale(fdot, r0), vec_scale(gdot, v0))
    return r, v


@dataclass(frozen=True)
class LambertSolution:
    """Result of solving the two-body Lambert boundary value problem."""

    v1: Vec3
    v2: Vec3
    iterations: int


def solve_lambert_universal(
    r1: Vec3,
    r2: Vec3,
    tof: float,
    mu: float = MU_MOON,
    prograde: bool = True,
    tol: float = 1e-9,
    max_iter: int = 80,
) -> LambertSolution:
    """Solve the zero-revolution two-body Lambert problem via universal variables.

    Given initial position `r1`, target position `r2`, and time-of-flight `tof`,
    find initial velocity `v1` and arrival velocity `v2`.
    """
    if tof <= 0.0:
        raise ValueError("Time of flight must be strictly positive")
    r1_mag = vec_norm(r1)
    r2_mag = vec_norm(r2)
    cross_12 = angular_momentum(r1, r2)
    cos_dnu = max(-1.0, min(1.0, vec_dot(r1, r2) / (r1_mag * r2_mag)))

    if prograde:
        dnu = math.acos(cos_dnu) if cross_12[2] >= 0.0 else (2.0 * math.pi - math.acos(cos_dnu))
    else:
        dnu = math.acos(cos_dnu) if cross_12[2] < 0.0 else (2.0 * math.pi - math.acos(cos_dnu))

    sin_dnu = math.sin(dnu)
    if abs(sin_dnu) < 1e-12:
        raise ValueError("Lambert solver singular at 0 or pi transfer angle")

    a_const = sin_dnu * math.sqrt((r1_mag * r2_mag) / (1.0 - cos_dnu))

    def eval_y(z_val: float) -> float:
        cz = stumpff_c(z_val)
        sz = stumpff_s(z_val)
        return r1_mag + r2_mag + a_const * (z_val * sz - 1.0) / math.sqrt(cz)

    def eval_tof(z_val: float) -> float:
        y = eval_y(z_val)
        if y <= 0.0:
            return -1.0
        cz = stumpff_c(z_val)
        sz = stumpff_s(z_val)
        x = math.sqrt(y / cz)
        return ((x ** 3) * sz + a_const * math.sqrt(y)) / math.sqrt(mu)

    # Bracket z in [z_low, z_high] where z_low < 0 covers arbitrarily fast hyperbolic transfers
    z_low = -4.0 * math.pi * math.pi
    z_high = 4.0 * math.pi * math.pi - 1e-9

    # Expand z_low downward for fast hyperbolic transfers while y(z_low) > 0 and F(z_low) > tof.
    # Guard sqrt(-z_low) < 700 so cosh/sinh stay within IEEE-754 float64 range.
    while z_low > -400_000.0:
        y_low = eval_y(z_low)
        if y_low <= 0.0:
            break
        if eval_tof(z_low) <= tof:
            break
        z_low *= 2.0

    # Initialize z at midpoint of [z_low, z_high] (or 0.0 when 0.0 is inside bracket)
    z = 0.0 if (z_low < 0.0 < z_high) else 0.5 * (z_low + z_high)
    iters = 0
    for it in range(1, max_iter + 1):
        iters = it
        t_cur = eval_tof(z)
        if t_cur < 0.0:
            z_low = z
            z = 0.5 * (z_low + z_high)
            continue
        if abs(t_cur - tof) < tol:
            break
        if t_cur < tof:
            z_low = z
        else:
            z_high = z
        z = 0.5 * (z_low + z_high)

    y = eval_y(z)
    f = 1.0 - y / r1_mag
    g = a_const * math.sqrt(y / mu)
    gdot = 1.0 - y / r2_mag
    v1 = vec_scale(1.0 / g, vec_sub(r2, vec_scale(f, r1)))
    v2 = vec_scale(1.0 / g, vec_sub(vec_scale(gdot, r2), r1))
    return LambertSolution(v1=v1, v2=v2, iterations=iters)


def compare_fg_vs_rk4(
    r0: Vec3,
    v0: Vec3,
    dt: float,
    rk4_steps: int = 200,
    mu: float = MU_MOON,
) -> float:
    """Return position discrepancy (meters) between analytic f/g and RK4 propagation."""
    r_fg, _ = propagate_kepler_fg(r0, v0, dt, mu=mu)
    r_rk, _ = integrate_state_rk4(r0, v0, dt / rk4_steps, rk4_steps, mu=mu)
    return vec_norm(vec_sub(r_fg, r_rk))
