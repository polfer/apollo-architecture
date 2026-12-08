"""Educational models of AGC navigation, Kalman filtering, and lunar descent targeting.

EPISTEMIC NOTICE (`explanatory-model`):
This module provides Python 3.9+ stdlib-only educational models of Apollo
navigation and guidance concepts:
1. REFSMMAT (Reference to Stable Member Matrix) 3x3 coordinate rotation.
2. Coasting state-vector propagation under central-body lunar/terrestrial gravity.
3. Battin-style sequential scalar Kalman measurement update, comparing the
   modern pedagogical matrix update against a quantized fixed-point scalar form.
4. Apollo powered-descent polynomial targeting (Klumpp / Luminary P63/P64 form).

These implementations use floating-point and simulated fixed-point quantization for
pedagogical clarity; they are NOT bit-identical to `Luminary099`'s 28-bit
Interpretive vector routines (`ORBITAL_INTEGRATION.agc`, `MEASUREMENT_INCORPORATION.agc`,
`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`).
"""

from __future__ import annotations

from dataclasses import dataclass
import math
from typing import List, Sequence, Tuple

from agc_math import fixed_dp_to_float, float_to_fixed_dp

Vec3 = Tuple[float, float, float]
Mat3 = Tuple[Vec3, Vec3, Vec3]

MU_MOON = 4.902800066e12  # m^3 / s^2 (standard lunar gravitational parameter)
R_MOON = 1_737_400.0  # m (mean lunar radius)


def vec_add(a: Vec3, b: Vec3) -> Vec3:
    return (a[0] + b[0], a[1] + b[1], a[2] + b[2])


def vec_sub(a: Vec3, b: Vec3) -> Vec3:
    return (a[0] - b[0], a[1] - b[1], a[2] - b[2])


def vec_scale(s: float, v: Vec3) -> Vec3:
    return (s * v[0], s * v[1], s * v[2])


def vec_dot(a: Vec3, b: Vec3) -> float:
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]


def vec_norm(a: Vec3) -> float:
    return math.sqrt(vec_dot(a, a))


def mat_vec_mul(m: Mat3, v: Vec3) -> Vec3:
    """Multiply 3x3 matrix `m` by 3-vector `v` (`MXV` analogue)."""
    return (
        vec_dot(m[0], v),
        vec_dot(m[1], v),
        vec_dot(m[2], v),
    )


def mat_transpose(m: Mat3) -> Mat3:
    return (
        (m[0][0], m[1][0], m[2][0]),
        (m[0][1], m[1][1], m[2][1]),
        (m[0][2], m[1][2], m[2][2]),
    )


def refsmmat_from_euler_zyx(yaw: float, pitch: float, roll: float) -> Mat3:
    """Construct an orthonormal REFSMMAT rotation matrix (radians).

    Maps vectors from the Reference Inertial frame into the IMU Stable Member frame.
    """
    cz, sz = math.cos(yaw), math.sin(yaw)
    cy, sy = math.cos(pitch), math.sin(pitch)
    cx, sx = math.cos(roll), math.sin(roll)

    r00 = cy * cz
    r01 = cy * sz
    r02 = -sy
    r10 = sx * sy * cz - cx * sz
    r11 = sx * sy * sz + cx * cz
    r12 = sx * cy
    r20 = cx * sy * cz + sx * sz
    r21 = cx * sy * sz - sx * cz
    r22 = cx * cy
    return ((r00, r01, r02), (r10, r11, r12), (r20, r21, r22))


def rotate_ref_to_stable_member(refsmmat: Mat3, vec_ref: Vec3) -> Vec3:
    """Transform a vector from Reference Inertial coordinates to Stable Member coordinates."""
    return mat_vec_mul(refsmmat, vec_ref)


def rotate_stable_member_to_ref(refsmmat: Mat3, vec_sm: Vec3) -> Vec3:
    """Transform a vector from Stable Member coordinates back to Reference Inertial."""
    return mat_vec_mul(mat_transpose(refsmmat), vec_sm)


def central_gravity_accel(r: Vec3, mu: float = MU_MOON) -> Vec3:
    """Two-body central-gravity acceleration vector -mu * r / |r|^3."""
    rmag = vec_norm(r)
    if rmag <= 0.0:
        raise ValueError("Position vector magnitude must be positive")
    factor = -mu / (rmag ** 3)
    return vec_scale(factor, r)


def integrate_state_rk4(
    r0: Vec3,
    v0: Vec3,
    dt: float,
    steps: int,
    mu: float = MU_MOON,
) -> Tuple[Vec3, Vec3]:
    """Propagate (r, v) over `steps * dt` seconds with 4th-order Runge-Kutta."""
    if steps < 1:
        raise ValueError("steps must be >= 1")
    r, v = r0, v0
    for _ in range(steps):
        k1_r = v
        k1_v = central_gravity_accel(r, mu)

        r2 = vec_add(r, vec_scale(0.5 * dt, k1_r))
        v2 = vec_add(v, vec_scale(0.5 * dt, k1_v))
        k2_r = v2
        k2_v = central_gravity_accel(r2, mu)

        r3 = vec_add(r, vec_scale(0.5 * dt, k2_r))
        v3 = vec_add(v, vec_scale(0.5 * dt, k2_v))
        k3_r = v3
        k3_v = central_gravity_accel(r3, mu)

        r4 = vec_add(r, vec_scale(dt, k3_r))
        v4 = vec_add(v, vec_scale(dt, k3_v))
        k4_r = v4
        k4_v = central_gravity_accel(r4, mu)

        r = vec_add(
            r,
            vec_scale(
                dt / 6.0,
                vec_add(
                    vec_add(k1_r, vec_scale(2.0, k2_r)),
                    vec_add(vec_scale(2.0, k3_r), k4_r),
                ),
            ),
        )
        v = vec_add(
            v,
            vec_scale(
                dt / 6.0,
                vec_add(
                    vec_add(k1_v, vec_scale(2.0, k2_v)),
                    vec_add(vec_scale(2.0, k3_v), k4_v),
                ),
            ),
        )
    return r, v


@dataclass
class KalmanState:
    """Educational state + covariance container for sequential scalar Kalman updates."""

    x: List[float]
    p: List[List[float]]


def _mat_mul_nxn(a: Sequence[Sequence[float]], b: Sequence[Sequence[float]]) -> List[List[float]]:
    n = len(a)
    m = len(b[0])
    k_len = len(b)
    return [
        [sum(a[i][k] * b[k][j] for k in range(k_len)) for j in range(m)]
        for i in range(n)
    ]


def battin_sequential_kalman_update(
    state: KalmanState,
    h_row: Sequence[float],
    residual: float,
    meas_variance: float,
    quantize_dp_scale: int | None = None,
) -> KalmanState:
    """Update state and covariance using a single scalar measurement.

    Compare:
    - Pedagogical scalar form (`quantize_dp_scale=None`): floating-point Joseph-stabilized
      or sequential Potter/Battin-style scalar update.
    - Fixed-point educational form (`quantize_dp_scale` set): quantizes intermediate state
      components into AGC 28-bit double precision at `B^quantize_dp_scale` to illustrate
      why Battin's square-root/UD-like error covariance (`W` matrix in AGC) was needed
      to prevent negative variance or symmetry loss under fixed-point scaling.
    """
    n = len(state.x)
    if len(h_row) != n:
        raise ValueError("Measurement sensitivity vector length must match state dimension")
    if meas_variance <= 0.0:
        raise ValueError("Measurement variance must be positive")

    # p_h = P * H^T
    p_h = [sum(state.p[i][j] * h_row[j] for j in range(n)) for i in range(n)]
    # Innovation variance s = H * P * H^T + R
    s = sum(h_row[i] * p_h[i] for i in range(n)) + meas_variance
    if s <= 0.0:
        raise ValueError("Non-positive innovation variance")

    # Kalman gain K = (P * H^T) / s
    k_gain = [p_h[i] / s for i in range(n)]

    # State update: x_new = x + K * residual
    x_new = [state.x[i] + k_gain[i] * residual for i in range(n)]
    if quantize_dp_scale is not None:
        x_new = [
            fixed_dp_to_float(*float_to_fixed_dp(val, quantize_dp_scale), quantize_dp_scale)
            for val in x_new
        ]

    # Symmetric covariance update: P_new = (I - K H) P (I - K H)^T + K R K^T (Joseph form)
    i_minus_kh = [
        [(1.0 if i == j else 0.0) - k_gain[i] * h_row[j] for j in range(n)]
        for i in range(n)
    ]
    i_minus_kh_t = [[i_minus_kh[j][i] for j in range(n)] for i in range(n)]
    p_mid = _mat_mul_nxn(_mat_mul_nxn(i_minus_kh, state.p), i_minus_kh_t)
    p_new = [
        [p_mid[i][j] + k_gain[i] * meas_variance * k_gain[j] for j in range(n)]
        for i in range(n)
    ]
    return KalmanState(x=x_new, p=p_new)


def powered_descent_targeting_accel(
    r: Vec3,
    v: Vec3,
    r_target: Vec3,
    v_target: Vec3,
    a_target: Vec3,
    t_go: float,
) -> Vec3:
    """Compute Apollo quadratic/quartic powered-descent commanded acceleration.

    Implements the fundamental quadratic-in-time terminal guidance law used in
    Apollo P63/P64 (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`):
        a_cmd(t) = a_f + (6 / t_go) * (v_f - v) + (12 / t_go^2) * (r_f - r - v * t_go)
    whose time-derivative (jerk) is linear and drives position error and velocity
    error simultaneously to zero at t = t_go with terminal acceleration `a_f`.
    """
    if t_go <= 0.0:
        raise ValueError("t_go must be strictly positive")
    dv = vec_sub(v_target, v)
    dr = vec_sub(r_target, vec_add(r, vec_scale(t_go, v)))
    term_v = vec_scale(6.0 / t_go, dv)
    term_r = vec_scale(12.0 / (t_go * t_go), dr)
    return vec_add(a_target, vec_add(term_v, term_r))
