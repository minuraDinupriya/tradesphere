package com.tradesphere.api;

import java.util.List;

/** Shared pagination response envelope used across list endpoints. */
public record PageResult<T>(List<T> items, long totalElements, int page, int size, long totalPages) {
    public static <T> PageResult<T> of(List<T> items, long totalElements, int page, int size) {
        return new PageResult<>(items, totalElements, page, size, (totalElements + size - 1) / size);
    }
}
