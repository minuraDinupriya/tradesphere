package com.tradesphere.api;

/** Single source of truth for packaged SPA routes across forwarding and security rules. */
public final class SpaRoutes {
    public static final String[] PATHS = {
            "/", "/dashboard", "/products", "/products/**", "/customers", "/customers/**",
            "/orders", "/orders/**", "/warehouses", "/warehouses/**", "/inventory", "/inventory/**"
    };

    private SpaRoutes() { }
}
