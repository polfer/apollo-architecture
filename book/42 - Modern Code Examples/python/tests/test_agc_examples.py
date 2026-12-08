"""Comprehensive unittest suite for Python AGC educational models (stdlib only)."""

from __future__ import annotations

import math
from pathlib import Path
import sys
import unittest

PYTHON_DIR = Path(__file__).resolve().parents[1]
if str(PYTHON_DIR) not in sys.path:
    sys.path.insert(0, str(PYTHON_DIR))

from agc_control_loop import simulate_dps_tvc_loop, simulate_rcs_phase_plane
from agc_math import (
    MAX_POS_15,
    NEG_ZERO_15,
    POS_ZERO_15,
    add_ones_complement_15,
    complement_15,
    decode_dp,
    decode_ones_complement_15,
    decode_ones_complement_16,
    encode_dp,
    encode_ones_complement_15,
    fixed_dp_to_float,
    fixed_sp_to_float,
    float_to_fixed_dp,
    float_to_fixed_sp,
    is_negative_zero_15,
    is_positive_zero_15,
    odd_parity_bit,
    overflow_corrected_15,
    subtract_ones_complement_15,
    transfer_to_storage,
    verify_odd_parity,
)
from agc_navigation import (
    MU_MOON,
    R_MOON,
    KalmanState,
    battin_sequential_kalman_update,
    powered_descent_targeting_accel,
    refsmmat_from_euler_zyx,
    rotate_ref_to_stable_member,
    rotate_stable_member_to_ref,
    vec_norm,
    vec_sub,
)
from agc_orbital import (
    angular_momentum,
    compare_fg_vs_rk4,
    propagate_kepler_fg,
    solve_lambert_universal,
    specific_orbital_energy,
)
from agc_scheduler_model import AgcSchedulerModel


class TestAgcMath(unittest.TestCase):
    def test_zeros_and_complement(self) -> None:
        self.assertEqual(encode_ones_complement_15(0, negative_zero=False), POS_ZERO_15)
        self.assertEqual(encode_ones_complement_15(0, negative_zero=True), NEG_ZERO_15)
        self.assertTrue(is_positive_zero_15(POS_ZERO_15))
        self.assertTrue(is_negative_zero_15(NEG_ZERO_15))
        self.assertEqual(decode_ones_complement_15(POS_ZERO_15), 0)
        self.assertEqual(decode_ones_complement_15(NEG_ZERO_15), 0)
        self.assertEqual(complement_15(POS_ZERO_15), NEG_ZERO_15)
        self.assertEqual(complement_15(NEG_ZERO_15), POS_ZERO_15)

    def test_plus_zero_plus_minus_zero_and_end_around_carry(self) -> None:
        # +0 + (-0) = 0o00000 + 0o77777 = 0o177777 (-0 in 16-bit)
        res16, ov = add_ones_complement_15(POS_ZERO_15, NEG_ZERO_15)
        self.assertEqual(ov, 0)
        self.assertEqual(decode_ones_complement_16(res16), 0)
        self.assertEqual(overflow_corrected_15(res16), NEG_ZERO_15)

        # +5 + (-3) triggers end-around carry -> +2
        a = encode_ones_complement_15(5)
        b = encode_ones_complement_15(-3)
        res16, ov = add_ones_complement_15(a, b)
        self.assertEqual(ov, 0)
        self.assertEqual(decode_ones_complement_16(res16), 2)

        # (-5) + (+5) = -0 in 1's complement
        res16_zero, ov_zero = add_ones_complement_15(encode_ones_complement_15(-5), a)
        self.assertEqual(ov_zero, 0)
        self.assertEqual(decode_ones_complement_16(res16_zero), 0)

        # Subtraction: 10 - 25 = -15
        res_sub, ov_sub = subtract_ones_complement_15(
            encode_ones_complement_15(10), encode_ones_complement_15(25)
        )
        self.assertEqual(ov_sub, 0)
        self.assertEqual(decode_ones_complement_16(res_sub), -15)

    def test_overflow_and_ts(self) -> None:
        max_pos = encode_ones_complement_15(MAX_POS_15)
        # 16383 + 1 = 16384 -> positive overflow in 15-bit signed range
        res16, ov = add_ones_complement_15(max_pos, encode_ones_complement_15(1))
        self.assertEqual(ov, 1)
        ts = transfer_to_storage(res16)
        self.assertTrue(ts.skipped)
        self.assertEqual(ts.overflow, 1)
        self.assertEqual(ts.next_a16, 0o000001)
        # Stored word has S2=0 and bits 14..1 = 0 -> 0o00000
        self.assertEqual(ts.stored_word15, 0o00000)

        # Negative overflow: -16383 + (-2) = -16385
        min_neg = encode_ones_complement_15(-MAX_POS_15)
        res16_neg, ov_neg = add_ones_complement_15(min_neg, encode_ones_complement_15(-2))
        self.assertEqual(ov_neg, -1)
        ts_neg = transfer_to_storage(res16_neg)
        self.assertTrue(ts_neg.skipped)
        self.assertEqual(ts_neg.overflow, -1)
        self.assertEqual(ts_neg.next_a16, 0o177776)

    def test_double_precision_scaling_and_parity(self) -> None:
        val = 1_234_567
        hi, lo = encode_dp(val)
        self.assertEqual(decode_dp(hi, lo), val)
        hi_n, lo_n = encode_dp(-val)
        self.assertEqual(decode_dp(hi_n, lo_n), -val)

        # Fixed point SP: pi/4 at B0 (full scale = 1.0, i.e., 2^0)
        w = float_to_fixed_sp(0.5, scale_exp=0)
        self.assertAlmostEqual(fixed_sp_to_float(w, scale_exp=0), 0.5, places=4)

        # Fixed point DP: 100.25 at B10 (full scale = 1024.0)
        dhi, dlo = float_to_fixed_dp(-100.25, scale_exp=10)
        self.assertAlmostEqual(fixed_dp_to_float(dhi, dlo, scale_exp=10), -100.25, places=7)

        for sample in (0o00000, 0o77777, 0o12345, 0o54321):
            p = odd_parity_bit(sample)
            self.assertTrue(verify_odd_parity(sample, p))
            self.assertFalse(verify_odd_parity(sample, p ^ 1))


class TestAgcNavigation(unittest.TestCase):
    def test_refsmmat_orthogonality(self) -> None:
        mat = refsmmat_from_euler_zyx(0.3, -0.4, 0.7)
        v_ref = (1200.0, -450.0, 800.0)
        v_sm = rotate_ref_to_stable_member(mat, v_ref)
        v_back = rotate_stable_member_to_ref(mat, v_sm)
        self.assertAlmostEqual(vec_norm(v_ref), vec_norm(v_sm), places=9)
        self.assertLess(vec_norm(vec_sub(v_ref, v_back)), 1e-9)

    def test_battin_kalman_convergence(self) -> None:
        true_state = [100.0, -2.5]
        state_fp = KalmanState(x=[0.0, 0.0], p=[[1000.0, 0.0], [0.0, 100.0]])
        state_fx = KalmanState(x=[0.0, 0.0], p=[[1000.0, 0.0], [0.0, 100.0]])

        # Sequential position measurements h = [1, 0] and velocity h = [0, 1]
        for k in range(1, 15):
            meas_pos = true_state[0] + (0.5 if k % 2 == 0 else -0.5)
            meas_vel = true_state[1] + (0.05 if k % 2 == 1 else -0.05)
            state_fp = battin_sequential_kalman_update(
                state_fp, [1.0, 0.0], meas_pos - state_fp.x[0], 1.0
            )
            state_fp = battin_sequential_kalman_update(
                state_fp, [0.0, 1.0], meas_vel - state_fp.x[1], 0.1
            )
            state_fx = battin_sequential_kalman_update(
                state_fx, [1.0, 0.0], meas_pos - state_fx.x[0], 1.0, quantize_dp_scale=10
            )
            state_fx = battin_sequential_kalman_update(
                state_fx, [0.0, 1.0], meas_vel - state_fx.x[1], 0.1, quantize_dp_scale=10
            )

        self.assertLess(abs(state_fp.x[0] - true_state[0]), 0.5)
        self.assertLess(abs(state_fp.x[1] - true_state[1]), 0.1)
        self.assertLess(abs(state_fx.x[0] - true_state[0]), 0.5)
        self.assertGreater(state_fp.p[0][0], 0.0)
        self.assertLess(state_fp.p[0][0], 1.0)

    def test_powered_descent_targeting(self) -> None:
        a_cmd = powered_descent_targeting_accel(
            r=(0.0, 0.0, 1500.0),
            v=(0.0, 0.0, -30.0),
            r_target=(0.0, 0.0, 0.0),
            v_target=(0.0, 0.0, -1.0),
            a_target=(0.0, 0.0, 1.62),
            t_go=60.0,
        )
        # Must command upward acceleration to brake descent safely
        self.assertGreater(a_cmd[2], 1.62)


class TestAgcOrbital(unittest.TestCase):
    def test_kepler_energy_and_rk4_agreement(self) -> None:
        r0 = (R_MOON + 110_000.0, 0.0, 0.0)
        v_circ = math.sqrt(MU_MOON / (R_MOON + 110_000.0))
        v0 = (0.0, v_circ * 1.03, 0.0)  # slightly elliptical lunar orbit
        dt = 1800.0  # 30 min

        r1, v1 = propagate_kepler_fg(r0, v0, dt)
        e0 = specific_orbital_energy(r0, v0)
        e1 = specific_orbital_energy(r1, v1)
        self.assertAlmostEqual(e0, e1, places=3)

        h0 = angular_momentum(r0, v0)
        h1 = angular_momentum(r1, v1)
        self.assertLess(vec_norm(vec_sub(h0, h1)), 1e-3)

        discrepancy_m = compare_fg_vs_rk4(r0, v0, dt, rk4_steps=300)
        self.assertLess(discrepancy_m, 1.0)

    def test_lambert_transfer_convergence(self) -> None:
        r1 = (R_MOON + 110_000.0, 0.0, 0.0)
        v_circ = math.sqrt(MU_MOON / (R_MOON + 110_000.0))
        v0 = (0.0, v_circ, 0.0)
        tof = 900.0
        r2, v2_expected = propagate_kepler_fg(r1, v0, tof)

        sol = solve_lambert_universal(r1, r2, tof)
        self.assertLess(vec_norm(vec_sub(sol.v1, v0)), 1e-3)
        self.assertLess(vec_norm(vec_sub(sol.v2, v2_expected)), 1e-3)

    def test_lambert_fast_hyperbolic_transfer(self) -> None:
        r1 = (1_837_400.0, 0.0, 0.0)
        r2 = (0.0, 1_837_400.0, 0.0)
        tof = 200.0
        sol = solve_lambert_universal(r1, r2, tof, prograde=True, max_iter=100)
        r2_prop, v2_prop = propagate_kepler_fg(r1, sol.v1, tof)
        pos_err_m = vec_norm(vec_sub(r2_prop, r2))
        vel_err_m_s = vec_norm(vec_sub(v2_prop, sol.v2))
        self.assertLess(pos_err_m, 1e-3)
        self.assertLess(vel_err_m_s, 1e-5)


class TestAgcControlLoop(unittest.TestCase):
    def test_rcs_phase_plane_limit_cycle(self) -> None:
        hist = simulate_rcs_phase_plane(
            initial_angle_rad=0.06,
            initial_rate_rad_s=0.01,
            duration_s=20.0,
            dt_s=0.05,
        )
        # Should converge inside or close to deadband and stay bounded
        tail = hist[-40:]
        max_angle_tail = max(abs(s.angle_rad) for s in tail)
        self.assertLess(max_angle_tail, 0.025)
        # Should include coasting steps (jet_cmd == 0) once inside deadband
        self.assertTrue(any(s.jet_cmd == 0 for s in tail))

    def test_dps_tvc_loop_stabilizes(self) -> None:
        hist = simulate_dps_tvc_loop(
            target_vel_m_s=-1.0,
            initial_vel_m_s=-20.0,
            initial_attitude_rad=0.05,
            duration_s=15.0,
        )
        final_step = hist[-1]
        self.assertLess(abs(final_step.attitude_rad), 0.01)
        self.assertLess(abs(final_step.vertical_vel_m_s - (-1.0)), 0.5)


class TestAgcSchedulerModel(unittest.TestCase):
    def test_1201_and_1202_bailout_recovery(self) -> None:
        # Scenario A: 1201 (VAC exhaustion when > 5 FINDVAC jobs accumulate)
        sim1201 = AgcSchedulerModel()
        sim1201.register_restartable_job("GUIDANCE_SERVICER", priority=0o25000, needs_vac=True, work_ms=40.0)
        sim1201.submit_job("GUIDANCE_SERVICER", priority=0o25000, needs_vac=True, work_ms=40.0, restartable=True)
        for i in range(5):
            sim1201.submit_job(f"RADAR_VAC_JOB_{i}", priority=0o10000, needs_vac=True, work_ms=30.0)

        self.assertTrue(any(a.alarm_code_octal == "01201" for a in sim1201.alarms))
        active_names = {j.name for j in sim1201.core_sets if j is not None}
        self.assertIn("GUIDANCE_SERVICER", active_names)
        self.assertNotIn("RADAR_VAC_JOB_0", active_names)

        # Scenario B: 1202 (Core Set exhaustion under 800 Hz CDU cycle stealing)
        sim1202 = AgcSchedulerModel()
        sim1202.register_restartable_job("SERVICER_P63", priority=0o26000, needs_vac=True, work_ms=30.0)
        sim1202.register_restartable_job("DAP_MONITOR", priority=0o30000, needs_vac=False, work_ms=10.0)
        sim1202.submit_job("SERVICER_P63", priority=0o26000, needs_vac=True, work_ms=30.0, restartable=True)
        sim1202.submit_job("DAP_MONITOR", priority=0o30000, needs_vac=False, work_ms=10.0, restartable=True)

        # Cycle-steal ~15% CPU while Waitlist periodically spawns NOVAC radar tasks
        for tick in range(25):
            if tick % 2 == 0:
                sim1202.schedule_waitlist(
                    f"RADAR_READ_{tick}",
                    delay_ms=10,
                    spawns_job=lambda t=tick: (f"RADAR_JOB_{t}", 0o12000, False, 25.0, False),
                )
            sim1202.step_10ms(radar_cycle_steal_fraction=0.15)

        self.assertTrue(any(a.alarm_code_octal == "01202" for a in sim1202.alarms))
        # High-priority restartable jobs were preserved and/or completed
        all_seen = set(sim1202.completed_jobs) | {j.name for j in sim1202.core_sets if j is not None}
        self.assertIn("DAP_MONITOR", all_seen)
        self.assertIn("SERVICER_P63", all_seen)


if __name__ == "__main__":
    unittest.main()
