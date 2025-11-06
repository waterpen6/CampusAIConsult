package com.dhl.aichat.config;

import com.dhl.aichat.http.DashscopeExtraBodyInterceptor;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.web.client.RestClientCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DashscopeHttpConfig {

    @Bean
    public DashscopeExtraBodyInterceptor dashscopeExtraBodyInterceptor(ObjectMapper objectMapper) {
        return new DashscopeExtraBodyInterceptor(objectMapper);
    }

    @Bean
    public RestClientCustomizer dashscopeRestClientCustomizer(DashscopeExtraBodyInterceptor interceptor) {
        return builder -> builder.requestInterceptor(interceptor);
    }
}

