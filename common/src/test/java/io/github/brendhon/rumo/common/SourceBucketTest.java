package io.github.brendhon.rumo.common;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class SourceBucketTest {

    @Test
    void staysInRangeForNegativeHashCodes() {
        // "polygenelubricants" hashes to Integer.MIN_VALUE.
        assertEquals(Integer.MIN_VALUE, "polygenelubricants".hashCode());
        assertEquals(0, SourceBucket.of("polygenelubricants", 8));
    }

    @Test
    void rejectsNonPositiveBuckets() {
        assertThrows(IllegalArgumentException.class, () -> SourceBucket.of("gupy", 0));
    }
}
