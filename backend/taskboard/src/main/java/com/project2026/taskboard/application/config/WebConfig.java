package com.project2026.taskboard.application.config;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.filter.ShallowEtagHeaderFilter;

import jakarta.servlet.http.HttpServletRequest;

@Configuration
public class WebConfig {

    private static final int SECURITY_FILTER_ORDER = -100;

    @Bean
    public FilterRegistrationBean<ShallowEtagHeaderFilter> shallowEtagHeaderFilter() {
        ShallowEtagHeaderFilter filter = new ShallowEtagHeaderFilter() {
            @Override
            protected boolean shouldNotFilter(HttpServletRequest request) {
                String uri = request.getRequestURI();
                return uri.startsWith("/actuator/")
                        || uri.startsWith("/api/stream/");
            }
        };
        filter.setWriteWeakETag(true);

        FilterRegistrationBean<ShallowEtagHeaderFilter> reg = new FilterRegistrationBean<>(filter);
        reg.setOrder(SECURITY_FILTER_ORDER + 10); // -90
        return reg;
    }
}