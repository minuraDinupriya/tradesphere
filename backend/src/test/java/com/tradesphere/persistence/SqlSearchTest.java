package com.tradesphere.persistence;

import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class SqlSearchTest {
    @Test
    void escapesLikeWildcardsAndWrapsQueryForContainsMatching() {
        assertThat(SqlSearch.containsPattern("100%_a!b")).isEqualTo("%100!%!_a!!b%");
        assertThat(SqlSearch.containsPattern("bolt")).isEqualTo("%bolt%");
        assertThat(SqlSearch.containsPattern("")).isEqualTo("%%");
    }
}
