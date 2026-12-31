package com.tradesphere.api;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.assertj.core.api.Assertions.assertThat;

class PageResultTest {
    @Test
    void computesTotalPagesForEmptyExactAndPartialLastPages() {
        assertThat(PageResult.of(List.of(), 0, 0, 20).totalPages()).isZero();
        assertThat(PageResult.of(List.of("a"), 20, 0, 20).totalPages()).isEqualTo(1);
        assertThat(PageResult.of(List.of("a"), 21, 0, 20).totalPages()).isEqualTo(2);
    }
}
