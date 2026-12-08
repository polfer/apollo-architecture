"""Educational model of AGC Executive, Waitlist, and Apollo 11 1201/1202 overload.

EPISTEMIC NOTICE (`explanatory-model`):
This module is a Python 3.9+ stdlib-only educational simulation of:
1. The AGC `Executive` (`EXECUTIVE.agc` in `Luminary099`), featuring `7` Core Sets,
   `5` VAC (Vector Accumulator) areas, and priority-ordered preemptive job scheduling.
2. The AGC `Waitlist` (`WAITLIST.agc`), featuring a `10 ms` (1 centisecond) delta-time
   queue of up to `9` tasks (`1203` alarm on overflow).
3. Hardware cycle-stealing by the Rendezvous Radar Coupling Data Unit (`CDU`) at
   `800 Hz` (~15% CPU overhead), combined with a cyclic radar-update workload that
   exhausts Core Sets (`1202`: NO CORE SETS) or VAC areas (`1201`: NO VAC AREAS),
   triggering a `BAILOUT` software restart that preserves high-priority guidance/control
   jobs while discarding uncheckpointed or low-priority work.

While parameters (`7` Core Sets, `5` VACs, `9` Waitlist slots, `10 ms` tick, octal
codes `01201`, `01202`, `01203`) match `Luminary099`, this simulation uses a
discrete-time tick model rather than executing Block II machine instructions.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Callable, Dict, List, Optional


@dataclass
class Job:
    name: str
    priority: int  # Higher octal value = higher priority in AGC Executive
    needs_vac: bool
    remaining_work_ms: float
    restartable: bool = False
    vac_id: Optional[int] = None
    core_set_id: Optional[int] = None
    completed: bool = False


@dataclass
class WaitlistEntry:
    name: str
    delta_ticks_10ms: int
    spawns_job: Optional[Callable[[], tuple[str, int, bool, float, bool]]] = None


@dataclass
class AlarmEvent:
    time_ms: int
    alarm_code_octal: str
    reason: str
    preserved_jobs: List[str]
    dropped_jobs: List[str]


class AgcSchedulerModel:
    """Educational model of Block II AGC Executive + Waitlist + BAILOUT restart."""

    MAX_CORE_SETS = 7  # `NO.CORES DEC 7` in Luminary099 EXECUTIVE.agc
    MAX_VAC_AREAS = 5  # `VAC1USE..VAC5USE` in Luminary099 EXECUTIVE.agc
    MAX_WAITLIST_TASKS = 9  # `9 TASKS MAXIMUM` in Luminary099 WAITLIST.agc

    def __init__(self) -> None:
        self.time_ms: int = 0
        self.core_sets: List[Optional[Job]] = [None] * self.MAX_CORE_SETS
        self.vac_in_use: List[bool] = [False] * self.MAX_VAC_AREAS
        self.waitlist: List[WaitlistEntry] = []
        self.alarms: List[AlarmEvent] = []
        self.completed_jobs: List[str] = []
        self.restart_count: int = 0
        # Restartable baseline table (analogous to PHASE tables)
        self.restart_table: Dict[str, tuple[int, bool, float]] = {}

    def register_restartable_job(
        self, name: str, priority: int, needs_vac: bool, work_ms: float
    ) -> None:
        self.restart_table[name] = (priority, needs_vac, work_ms)

    def active_core_set_count(self) -> int:
        return sum(1 for slot in self.core_sets if slot is not None)

    def active_vac_count(self) -> int:
        return sum(1 for used in self.vac_in_use if used)

    def _allocate_vac(self) -> Optional[int]:
        for idx, used in enumerate(self.vac_in_use):
            if not used:
                self.vac_in_use[idx] = True
                return idx
        return None

    def _allocate_core_set(self) -> Optional[int]:
        for idx, slot in enumerate(self.core_sets):
            if slot is None:
                return idx
        return None

    def submit_job(
        self,
        name: str,
        priority: int,
        needs_vac: bool,
        work_ms: float,
        restartable: bool = False,
    ) -> Optional[Job]:
        """Model `FINDVAC` (needs_vac=True) or `NOVAC` (needs_vac=False)."""
        vac_id: Optional[int] = None
        if needs_vac:
            vac_id = self._allocate_vac()
            if vac_id is None:
                self.trigger_bailout("01201", f"No VAC areas available for {name}")
                return None

        core_id = self._allocate_core_set()
        if core_id is None:
            if vac_id is not None:
                self.vac_in_use[vac_id] = False
            self.trigger_bailout("01202", f"No Core Sets available for {name}")
            return None

        job = Job(
            name=name,
            priority=priority,
            needs_vac=needs_vac,
            remaining_work_ms=work_ms,
            restartable=restartable,
            vac_id=vac_id,
            core_set_id=core_id,
        )
        self.core_sets[core_id] = job
        return job

    def schedule_waitlist(
        self,
        name: str,
        delay_ms: int,
        spawns_job: Optional[Callable[[], tuple[str, int, bool, float, bool]]] = None,
    ) -> bool:
        """Insert a task into the 10 ms delta-time Waitlist."""
        if delay_ms < 10:
            delay_ms = 10
        ticks = delay_ms // 10
        if len(self.waitlist) >= self.MAX_WAITLIST_TASKS:
            self.trigger_bailout("01203", f"Waitlist overflow adding {name}")
            return False

        # Insert into delta-time queue
        remaining = ticks
        inserted = False
        new_queue: List[WaitlistEntry] = []
        for entry in self.waitlist:
            if not inserted and remaining < entry.delta_ticks_10ms:
                new_queue.append(WaitlistEntry(name=name, delta_ticks_10ms=remaining, spawns_job=spawns_job))
                entry.delta_ticks_10ms -= remaining
                inserted = True
            else:
                remaining -= entry.delta_ticks_10ms
            new_queue.append(entry)
        if not inserted:
            new_queue.append(WaitlistEntry(name=name, delta_ticks_10ms=remaining, spawns_job=spawns_job))
        self.waitlist = new_queue
        return True

    def trigger_bailout(self, alarm_code_octal: str, reason: str) -> None:
        """Simulate `BAILOUT` software restart (`ALARM_AND_ABORT.agc` / `RESTARTS_ROUTINE.agc`).

        Clears all transient/non-restartable Core Sets and VACs, preserving/restarting
        critical guidance/control jobs recorded in the PHASE restart table.
        """
        self.restart_count += 1
        preserved: List[str] = []
        dropped: List[str] = []

        for slot in self.core_sets:
            if slot is not None:
                if slot.restartable or slot.name in self.restart_table:
                    preserved.append(slot.name)
                else:
                    dropped.append(slot.name)

        self.core_sets = [None] * self.MAX_CORE_SETS
        self.vac_in_use = [False] * self.MAX_VAC_AREAS

        self.alarms.append(
            AlarmEvent(
                time_ms=self.time_ms,
                alarm_code_octal=alarm_code_octal,
                reason=reason,
                preserved_jobs=sorted(set(preserved)),
                dropped_jobs=sorted(set(dropped)),
            )
        )

        # Re-populate critical restartable jobs in priority order
        for name, (prio, needs_vac, work_ms) in sorted(
            self.restart_table.items(), key=lambda kv: kv[1][0], reverse=True
        ):
            core_id = self._allocate_core_set()
            vac_id = self._allocate_vac() if needs_vac else None
            if core_id is not None and (not needs_vac or vac_id is not None):
                self.core_sets[core_id] = Job(
                    name=name,
                    priority=prio,
                    needs_vac=needs_vac,
                    remaining_work_ms=work_ms,
                    restartable=True,
                    vac_id=vac_id,
                    core_set_id=core_id,
                )

    def step_10ms(self, radar_cycle_steal_fraction: float = 0.0) -> None:
        """Advance simulation by one 10 ms `TIME3` / `Waitlist` tick."""
        if not 0.0 <= radar_cycle_steal_fraction < 0.95:
            raise ValueError("radar_cycle_steal_fraction must be in [0.0, 0.95)")
        self.time_ms += 10

        # Process Waitlist delta tick
        if self.waitlist:
            self.waitlist[0].delta_ticks_10ms -= 1
            while self.waitlist and self.waitlist[0].delta_ticks_10ms <= 0:
                due = self.waitlist.pop(0)
                if due.spawns_job is not None:
                    j_name, j_prio, j_vac, j_work, j_restart = due.spawns_job()
                    self.submit_job(j_name, j_prio, j_vac, j_work, restartable=j_restart)

        # Available CPU time after 800 Hz radar CDU cycle stealing
        available_cpu_ms = 10.0 * (1.0 - radar_cycle_steal_fraction)

        # Highest-priority active job executes (Executive cooperative preemption)
        while available_cpu_ms > 1e-9:
            active = [j for j in self.core_sets if j is not None and not j.completed]
            if not active:
                break
            highest = max(active, key=lambda j: j.priority)
            if highest.remaining_work_ms <= available_cpu_ms:
                available_cpu_ms -= highest.remaining_work_ms
                highest.remaining_work_ms = 0.0
                highest.completed = True
                self.completed_jobs.append(highest.name)
                if highest.core_set_id is not None:
                    self.core_sets[highest.core_set_id] = None
                if highest.vac_id is not None:
                    self.vac_in_use[highest.vac_id] = False
            else:
                highest.remaining_work_ms -= available_cpu_ms
                available_cpu_ms = 0.0
