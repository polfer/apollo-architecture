# Isolated Linux build & verification container for Virtual AGC CLI tools.
# Note: Build context must be the repository root:
#   docker build -f tools/docker/virtualagc.Dockerfile -t apollo-virtualagc-verify .

FROM debian:bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive

RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        build-essential \
        ca-certificates \
        git && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /build

COPY reference/source/virtualagc/ /build/virtualagc/
COPY reference/source/agc/ /build/agc/
COPY reference/source/ags/ /build/ags/

# Build headless Virtual AGC CLI assemblers, tools, and emulators (no wxWidgets/GUI targets).
# Note: yaAGC/yaAGS Makefiles touch ../yaDSKY/src/main.c and ../yaDEDA/src/main.c,
# and reference Tools/checkdec.c, so the full virtualagc/ tree above is copied.
RUN make -C /build/virtualagc/yaYUL cc=cc NVER='\"2026-12-07\"' && \
    make -C /build/virtualagc/yaAGC cc=cc NOREADLINE=yes NVER='\"2026-12-07\"' && \
    make -C /build/virtualagc/yaLEMAP cc=cc NVER='\"2026-12-07\"' yaLEMAP binLEMAP && \
    make -C /build/virtualagc/yaAGS cc=cc NOREADLINE=yes NVER='\"2026-12-07\"' && \
    ln -sf /build/virtualagc/yaYUL/yaYUL /usr/local/bin/yaYUL && \
    ln -sf /build/virtualagc/yaAGC/yaAGC /usr/local/bin/yaAGC && \
    ln -sf /build/virtualagc/yaLEMAP/yaLEMAP /usr/local/bin/yaLEMAP && \
    ln -sf /build/virtualagc/yaLEMAP/binLEMAP /usr/local/bin/binLEMAP && \
    ln -sf /build/virtualagc/yaAGS/yaAGS /usr/local/bin/yaAGS
