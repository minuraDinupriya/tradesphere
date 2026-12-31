package com.tradesphere.inventory;

import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Inventory operations requiring Ordering's surrounding read or mutation transaction. */
@Service
public class InventoryOrderAccess {
    private final WarehouseRepository warehouses;
    private final OrderReservationRepository reservations;

    public InventoryOrderAccess(WarehouseRepository warehouses, OrderReservationRepository reservations) {
        this.warehouses = warehouses;
        this.reservations = reservations;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public Warehouse lockActiveWarehouse(UUID organizationId, UUID warehouseId) {
        var warehouse = warehouses.find(organizationId, warehouseId, true).orElseThrow(WarehouseService::notFound);
        if (!warehouse.active()) throw new InventoryException(HttpStatus.CONFLICT, "Orders require an active warehouse.");
        return warehouse;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void reserve(UUID organizationId, UUID orderId, UUID warehouseId, UUID actorId, List<ReservationItem> items) {
        // All product eligibility locks must already be held. Balance writes follow the same UUID order for every order.
        for (var item : items.stream().sorted(Comparator.comparing(line -> line.productId().toString())).toList()) {
            if (!reservations.reserveItem(organizationId, orderId, warehouseId, actorId, item.productId(), item.quantity())) {
                throw new InsufficientStockException(item.productId());
            }
        }
    }

    public record ReservationItem(UUID productId, long quantity) { }

    @Transactional(propagation = Propagation.MANDATORY)
    public void closeReservations(UUID organizationId, UUID orderId, UUID warehouseId, UUID actorId, List<ReservationItem> expected, boolean consume) {
        var locked = reservations.lock(organizationId, orderId);
        var quantities = expected.stream().collect(Collectors.toMap(ReservationItem::productId, ReservationItem::quantity));
        if (locked.size() != expected.size() || locked.stream().anyMatch(row -> !row.status().equals("ACTIVE")
                || !Objects.equals(quantities.get(row.productId()), row.quantity()))) throw inconsistent();
        // Reservation rows belong to one locked order; shared balances are updated in PostgreSQL UUID order.
        for (var reservation : locked) {
            if (!reservations.close(organizationId, orderId, warehouseId, actorId, reservation, consume)) throw inconsistent();
        }
    }

    @Transactional(readOnly = true, propagation = Propagation.MANDATORY)
    public List<OrderInventoryMovement> movements(UUID organizationId, UUID orderId) { return reservations.movements(organizationId, orderId); }

    private static InventoryException inconsistent() {
        return new InventoryException(HttpStatus.CONFLICT, "The order's reservations and stock are inconsistent. No changes were committed. Reload the order or ask the owner to investigate.");
    }
}
