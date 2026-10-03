package com.campuscare.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI campusCareOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Campus Care REST API")
                        .description("Production-like College Management & Anonymous Student Support SaaS Platform API")
                        .version("v1.0.0")
                        .contact(new Contact()
                                .name("Campus Care Engineering")
                                .email("engineering@campuscare.local"))
                        .license(new License()
                                .name("Apache 2.0")
                                .url("https://springdoc.org")));
    }
}
