package io.github.brendhon.rumo.common;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class MatchScoreTest {

    @Test
    void highScoreIsGoodMatch() {
        assertTrue(new MatchScore(85).isGoodMatch());
    }

    @Test
    void lowScoreIsNotGoodMatch() {
        assertFalse(new MatchScore(40).isGoodMatch());
    }

    @Test
    void rejectsScoreOutOfRange() {
        assertThrows(IllegalArgumentException.class, () -> new MatchScore(101));
        assertThrows(IllegalArgumentException.class, () -> new MatchScore(-1));
    }
}
