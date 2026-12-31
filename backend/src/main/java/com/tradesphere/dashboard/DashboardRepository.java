package com.tradesphere.dashboard;

import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

/** Read-only SQL queries backing the organization-scoped operational dashboard snapshot. */
@Repository
class DashboardRepository {
    private final NamedParameterJdbcTemplate jdbc;

    DashboardRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    DashboardService.Counts counts(UUID organizationId) {
        var scope = new MapSqlParameterSource("org", organizationId);
        return jdbc.queryForObject("""
                SELECT
                  (SELECT count(*) FROM tradesphere.products WHERE organization_id=:org AND active) AS active_products,
                  (SELECT count(*) FROM tradesphere.warehouses WHERE organization_id=:org) AS warehouses,
                  (SELECT count(*) FROM tradesphere.customers WHERE organization_id=:org AND active) AS active_customers,
                  (SELECT count(*) FROM tradesphere.inventory_balances WHERE organization_id=:org) AS recorded_balances,
                  (SELECT count(*) FROM tradesphere.inventory_balances WHERE organization_id=:org AND available=0) AS zero_available_balances,
                  (SELECT count(*) FROM tradesphere.orders WHERE organization_id=:org) AS total_orders
                """, scope, (rs, row) -> new DashboardService.Counts(
                rs.getLong("active_products"),
                rs.getLong("warehouses"),
                rs.getLong("active_customers"),
                rs.getLong("recorded_balances"),
                rs.getLong("zero_available_balances"),
                rs.getLong("total_orders")));
    }

    List<DashboardService.StatusCount> ordersByStatus(UUID organizationId) {
        var scope = new MapSqlParameterSource("org", organizationId);
        return jdbc.query("""
                SELECT status,count(*) AS total FROM tradesphere.orders
                WHERE organization_id=:org GROUP BY status ORDER BY status
                """, scope, (rs, row) -> new DashboardService.StatusCount(rs.getString("status"), rs.getLong("total")));
    }

    List<DashboardService.RecentOrder> recentOrders(UUID organizationId) {
        var scope = new MapSqlParameterSource("org", organizationId);
        return jdbc.query("""
                SELECT id,customer_name,status,created_at FROM tradesphere.orders
                WHERE organization_id=:org ORDER BY created_at DESC,id DESC LIMIT 5
                """, scope, (rs, row) -> new DashboardService.RecentOrder(rs.getObject("id", UUID.class),
                rs.getString("customer_name"), rs.getString("status"), rs.getTimestamp("created_at").toInstant()));
    }
}
