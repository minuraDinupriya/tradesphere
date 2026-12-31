package com.tradesphere.api;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Same-origin React routing in the packaged demo. API routes retain their separate security rules. */
@Configuration
@Profile("demo")
public class DemoPageController implements WebMvcConfigurer {
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        for (var path : SpaRoutes.PATHS) {
            registry.addViewController(path).setViewName("forward:/index.html");
        }
    }
}
