package io.github.brendhon.rumo.common;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.Test;

class ContentHashTest {

    @Test
    void matchesKnownSha256Vector() {
        // Test vector from FIPS 180-2.
        assertEquals(
                "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
                ContentHash.sha256("abc"));
    }

    @Test
    void sameTextGivesSameHash() {
        assertEquals(ContentHash.sha256("Java Developer"), ContentHash.sha256("Java Developer"));
    }

    @Test
    void differentTextGivesDifferentHash() {
        assertNotEquals(ContentHash.sha256("Java Developer"), ContentHash.sha256("Java developer"));
    }

    @Test
    void rejectsNull() {
        assertThrows(NullPointerException.class, () -> ContentHash.sha256(null));
    }
}
