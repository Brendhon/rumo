package io.github.brendhon.rumo.common;

import java.util.Objects;

/** Spreads job sources over a fixed number of buckets, so collections do not all start together. */
public final class SourceBucket {

    private SourceBucket() {
    }

    /** Returns a stable bucket from 0 to {@code buckets - 1} for {@code source}. */
    public static int of(String source, int buckets) {
        Objects.requireNonNull(source, "source");
        if (buckets < 1) {
            throw new IllegalArgumentException("buckets must be positive: " + buckets);
        }
        return (source.hashCode() & 0x7fffffff) % buckets;
    }
}
