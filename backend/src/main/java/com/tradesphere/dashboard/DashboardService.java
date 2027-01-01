package com.tradesphere.dashboard;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

/** Read-only operational projection; business mutations remain owned by their capabilities. */
@Service
public class DashboardService {
    private final DashboardRepository repository;

    public DashboardService(DashboardRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
    public Summary summary(UUID organizationId) {
        return new Summary(repository.counts(organizationId), repository.ordersByStatus(organizationId),
                repository.recentOrders(organizationId));
    }

    public record Counts(long activeProducts, long warehouses, long activeCustomers,
                         long recordedBalances, long zeroAvailableBalances, long totalOrders) { }
    public record Summary(Counts counts, List<StatusCount> ordersByStatus, List<RecentOrder> recentOrders) { }
    public record StatusCount(String status, long total) { }
    public record RecentOrder(UUID id, String customerName, String status, Instant createdAt) { }
}
