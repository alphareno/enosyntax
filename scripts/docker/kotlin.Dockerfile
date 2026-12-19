# Kotlin tidak punya image resmi dengan kotlinc terbaru, jadi dibangun dari JDK resmi.
# Hanya dipakai scripts/verify-snippets.mjs; container verifikasi jalan dengan --network none.
FROM eclipse-temurin:21-jdk
ARG KOTLIN_VERSION=2.1.21
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl unzip ca-certificates \
    && curl -fsSL -o /tmp/kotlin.zip "https://github.com/JetBrains/kotlin/releases/download/v${KOTLIN_VERSION}/kotlin-compiler-${KOTLIN_VERSION}.zip" \
    && unzip -q /tmp/kotlin.zip -d /opt \
    && rm /tmp/kotlin.zip \
    && apt-get purge -y curl unzip && rm -rf /var/lib/apt/lists/*
ENV PATH="/opt/kotlinc/bin:${PATH}"
