package com.project2026.taskboard.application.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.filter.ShallowEtagHeaderFilter;
import jakarta.servlet.Filter;

@Configuration
public class WebConfig {

    @Bean
    Filter shallowEtagHeaderFilter() {
        ShallowEtagHeaderFilter filter = new ShallowEtagHeaderFilter();
        filter.setWriteWeakETag(true); // ETag débil para todos los GET
        return filter;
    }
}