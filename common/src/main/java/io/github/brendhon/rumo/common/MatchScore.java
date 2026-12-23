package io.github.brendhon.rumo.common;

/** How well a job matches the user's profile, from 0 to 100. */
public record MatchScore(int value) {

    private static final int GOOD_MATCH = 70;

    public MatchScore {
        if (value < 0 || value > 100) {
            throw new IllegalArgumentException("score must be between 0 and 100: " + value);
        }
    }

    /** A score of at least 70 is a good match and triggers a notification. */
    public boolean isGoodMatch() {
        return value > GOOD_MATCH;
    }
}
