---
title: Building Virtual AGC on macOS and Linux
aliases:
  - Building Virtual AGC
  - Virtual AGC Docker Build
  - Virtual AGC macOS Linux
tags:
  - apollo
  - emulation
  - virtual-agc
  - docker
  - macos
  - linux
type: technical-note
chapter: 19
section: 19 - Emulation and Reconstruction
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
status: verified
order: 2
prev: "[[Chapter 19 - Emulation and Reconstruction]]"
next: "[[Assembling Comanche055 Luminary099 and AGS FP8]]"
sources:
  - REF-AGC-003
  - REF-EMU-001
---

# Building Virtual AGC on macOS and Linux

---
**Navigation:** [[Table of Contents]] | [[Chapter 19 - Emulation and Reconstruction]] | Prev: [[Chapter 19 - Emulation and Reconstruction]] | Next: [[Assembling Comanche055 Luminary099 and AGS FP8]]
**Related:** [[Virtual AGC Source Index]] | [[Virtual AGC GPLv2 License Notice]] | [[VALIDATION]]
**Sources & Docs:** [[REF-AGC-003]] | [[REF-EMU-001]] | [virtualagc.Dockerfile](../../tools/docker/virtualagc.Dockerfile) | [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh)

---

Building the Virtual AGC toolchain cleanly requires understanding the boundary between its **zero-GUI headless CLI core** (`yaYUL`, `yaAGC`, `yaLEMAP`, `binLEMAP`, `yaAGS`) and its **desktop GUI peripherals** (`yaDSKY`, `yaDEDA`, `yaDSKY2`). All headless CLI tools depend solely on a C compiler (`gcc` or `clang`), `make`, and standard POSIX sockets—requiring zero third-party GUI toolkits when `NOREADLINE=yes` is supplied.

## Method 1: Reproducible Isolated Docker Build (**Verified Locally via Docker**)

This repository includes a self-contained Debian `bookworm-slim` verification container ([virtualagc.Dockerfile](../../tools/docker/virtualagc.Dockerfile)) and automated verification script ([verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh)) that copy `reference/source/virtualagc/`, `reference/source/agc/`, and `reference/source/ags/` into `/build` inside the container without writing any build artifacts back into the vault.

From the repository root:

```sh
bash tools/docker/verify_virtualagc.sh
```

Inside `virtualagc.Dockerfile`, four exact per-subdirectory `make` invocations compile the CLI suite using `build-essential`:

```dockerfile
RUN make -C /build/virtualagc/yaYUL cc=cc NVER='\"2026-12-07\"' && \
    make -C /build/virtualagc/yaAGC cc=cc NOREADLINE=yes NVER='\"2026-12-07\"' && \
    make -C /build/virtualagc/yaLEMAP cc=cc NVER='\"2026-12-07\"' yaLEMAP binLEMAP && \
    make -C /build/virtualagc/yaAGS cc=cc NOREADLINE=yes NVER='\"2026-12-07\"'
```

**Observed build facts (`verified`):** Note why `reference/source/virtualagc/` retains `Tools/checkdec.c` alongside `yaDEDA/src/main.c` and `yaDSKY/src/main.c` (recorded in [[DECISIONS]] `DEC-005`): `yaAGC/Makefile` compiles `../Tools/checkdec.c` and executes `touch` against `../yaDSKY/src/main.c` and `../yaDEDA/src/main.c` during `libyaAGC.a` construction. With that minimal tree present, all five CLI binaries (`yaYUL`, `yaAGC`, `yaLEMAP`, `binLEMAP`, `yaAGS`) compile with exit code `0`.

## Method 2: Native macOS Headless CLI Build (**Verified in Isolated Temp Sandbox**)

On macOS with Xcode Command Line Tools (`Apple clang 21.0.0` and GNU `make` verified in [[VALIDATION]]), copy `reference/source/virtualagc/` into a temporary directory (`mktemp -d`) so `reference/` stays bit-exact against `CHECKSUMS.sha256`, then run the same four `make` commands:

```sh
WORK="$(mktemp -d)"
cp -R reference/source/virtualagc "$WORK/virtualagc"
make -C "$WORK/virtualagc/yaYUL" cc=cc NVER='\"2026-12-07\"'
make -C "$WORK/virtualagc/yaAGC" cc=cc NOREADLINE=yes NVER='\"2026-12-07\"'
make -C "$WORK/virtualagc/yaLEMAP" cc=cc NVER='\"2026-12-07\"' yaLEMAP binLEMAP
make -C "$WORK/virtualagc/yaAGS" cc=cc NOREADLINE=yes NVER='\"2026-12-07\"'
```

## Method 3: Native Linux Full Build Including GUI Peripherals (**Documentation-Verified**)

To build the graphical cockpit simulators (`yaDSKY`, `yaDEDA`, `yaDSKY2`) natively on Ubuntu/Debian Linux or macOS from the complete upstream repository (`https://github.com/virtualagc/virtualagc`, commit `52654f19a5f13bf12a98fd840fd82508b5630d76`), upstream Makefiles require `gtk+-2.0` (`libgtk2.0-dev` on Debian/Ubuntu) for legacy `yaDSKY`/`yaDEDA`, or `wxWidgets` (`libwxgtk3.2-dev`) for `yaDSKY2`/`yaDEDA2` and `VirtualAGC` launcher, plus `libreadline-dev` if omitting `NOREADLINE=yes` [[REF-AGC-003]], [[REF-EMU-001]]. On Linux, running the upstream top-level `make` inside a fresh clone builds the full GUI suite (`documentation-verified`, not executed inside our headless container).

---
**Navigation:** [[Table of Contents]] | [[Chapter 19 - Emulation and Reconstruction]] | Prev: [[Chapter 19 - Emulation and Reconstruction]] | Next: [[Assembling Comanche055 Luminary099 and AGS FP8]]
**Related:** [[Virtual AGC Source Index]] | [[DECISIONS]] | [[VALIDATION]]
**Sources & Docs:** [[REF-AGC-003]] | [[REF-EMU-001]] | [virtualagc.Dockerfile](../../tools/docker/virtualagc.Dockerfile) | [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh)
