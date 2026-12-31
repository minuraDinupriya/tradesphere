package com.tradesphere.persistence;

/** Escapes LIKE wildcard characters so user search input matches literally with {@code ESCAPE '!'}. */
public final class SqlSearch {
    private SqlSearch() { }

    public static String containsPattern(String query) {
        var escaped = query.replace("!", "!!").replace("%", "!%").replace("_", "!_");
        return "%" + escaped + "%";
    }
}
