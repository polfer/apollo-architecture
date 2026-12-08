#!/usr/bin/env bash
# Reproducible Docker-isolated verification of Virtual AGC CLI tools against
# imported virtualagc-Comanche055, virtualagc-Luminary099, and AGS FP6/FP8 flight software.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
IMAGE_NAME="${APOLLO_DOCKER_IMAGE:-apollo-virtualagc-verify}"
DOCKERFILE="${REPO_ROOT}/tools/docker/virtualagc.Dockerfile"

if ! command -v docker >/dev/null 2>&1; then
  echo "ERROR: docker CLI not found on PATH." >&2
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo "ERROR: Docker daemon is not running or socket is inaccessible." >&2
  echo "Start Docker Desktop / dockerd or run with appropriate socket permissions." >&2
  exit 1
fi

echo "==> Building Docker verification image: ${IMAGE_NAME}"
docker build -f "${DOCKERFILE}" -t "${IMAGE_NAME}" "${REPO_ROOT}"

echo "==> Running headless Virtual AGC assembly & emulation verification"
docker run --rm "${IMAGE_NAME}" bash -c '
set -euo pipefail
WORK="$(mktemp -d)"
trap "rm -rf \"${WORK}\"" EXIT

echo "--- [1/5] Verifying built CLI binaries ---"
for tool in yaYUL yaAGC yaLEMAP binLEMAP yaAGS; do
  command -v "${tool}"
done

echo "--- [2/5] Assembling virtualagc-Comanche055 with yaYUL ---"
mkdir -p "${WORK}/Comanche055"
cp -R /build/agc/virtualagc-Comanche055/. "${WORK}/Comanche055/"
(
  cd "${WORK}/Comanche055"
  yaYUL --unpound-page MAIN.agc > MAIN.agc.lst
  test -s MAIN.agc.bin
  test -s MAIN.agc.symtab
  ls -lh MAIN.agc.bin MAIN.agc.symtab MAIN.agc.lst
)

echo "--- [3/5] Assembling virtualagc-Luminary099 with yaYUL ---"
mkdir -p "${WORK}/Luminary099"
cp -R /build/agc/virtualagc-Luminary099/. "${WORK}/Luminary099/"
(
  cd "${WORK}/Luminary099"
  yaYUL --unpound-page MAIN.agc > MAIN.agc.lst
  test -s MAIN.agc.bin
  test -s MAIN.agc.symtab
  ls -lh MAIN.agc.bin MAIN.agc.symtab MAIN.agc.lst
)

echo "--- [4/5] Assembling AGS FP6 and FP8 with yaLEMAP ---"
for fp in FP6 FP8; do
  mkdir -p "${WORK}/${fp}"
  cp -R "/build/ags/${fp}/." "${WORK}/${fp}/"
  (
    cd "${WORK}/${fp}"
    yaLEMAP --unpound-page "${fp}.aea"
    test -s yaLEMAP.bin
    test -s yaLEMAP.symtab
    binLEMAP < "${fp}.binsource"
    diff -s yaLEMAP.bin binLEMAP.bin
    mv yaLEMAP.bin "${fp}.bin"
    mv yaLEMAP.symtab "${fp}.symtab"
    ls -lh "${fp}.bin" "${fp}.symtab"
  )
done

echo "--- [5/5] Running headless yaAGC & yaAGS bounded smoke tests ---"
set +e
timeout 3s yaAGC --core="${WORK}/Luminary099/MAIN.agc.bin" </dev/null >"${WORK}/yaagc.log" 2>&1
RC_AGC=$?
timeout 2s yaAGS --core="${WORK}/FP8/FP8.bin" </dev/null >"${WORK}/yaags.log" 2>&1
RC_AGS=$?
set -e

echo "yaAGC exit code: ${RC_AGC}"
head -n 20 "${WORK}/yaagc.log" || true
if [ "${RC_AGC}" -ne 0 ] && [ "${RC_AGC}" -ne 124 ]; then
  echo "ERROR: yaAGC exited unexpectedly with code ${RC_AGC}" >&2
  cat "${WORK}/yaagc.log" >&2 || true
  exit "${RC_AGC}"
fi

echo "yaAGS exit code: ${RC_AGS}"
head -n 20 "${WORK}/yaags.log" || true
if [ "${RC_AGS}" -ne 0 ] && [ "${RC_AGS}" -ne 124 ]; then
  echo "ERROR: yaAGS exited unexpectedly with code ${RC_AGS}" >&2
  cat "${WORK}/yaags.log" >&2 || true
  exit "${RC_AGS}"
fi

echo "==> Virtual AGC Docker verification PASSED."
'
