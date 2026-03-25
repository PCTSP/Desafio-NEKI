package com.eventadmin.api.config;

import com.eventadmin.api.entity.Administrator;
import java.util.Collections;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import springfox.documentation.builders.ApiInfoBuilder;
import springfox.documentation.builders.PathSelectors;
import springfox.documentation.builders.RequestHandlerSelectors;
import springfox.documentation.service.ApiKey;
import springfox.documentation.service.ApiInfo;
import springfox.documentation.service.AuthorizationScope;
import springfox.documentation.service.SecurityReference;
import springfox.documentation.spi.DocumentationType;
import springfox.documentation.spi.service.contexts.SecurityContext;
import springfox.documentation.spring.web.plugins.Docket;
import springfox.documentation.swagger2.annotations.EnableSwagger2;

@Configuration
@EnableSwagger2
public class SwaggerConfig {

    @Bean
    public Docket api() {
        ApiKey scheme = new ApiKey("BearerAuth", "Authorization", "header");
        return new Docket(DocumentationType.SWAGGER_2)
                .apiInfo(apiInfo())
                .ignoredParameterTypes(Administrator.class)
                .select()
                .apis(RequestHandlerSelectors.basePackage("com.eventadmin.api.controller"))
                .paths(PathSelectors.any())
                .build()
                .securitySchemes(Collections.singletonList(scheme))
                .securityContexts(Collections.singletonList(SecurityContext.builder()
                        .securityReferences(Collections.singletonList(new SecurityReference("BearerAuth", new AuthorizationScope[0])))
                        .build()));
    }

    private ApiInfo apiInfo() {
        return new ApiInfoBuilder()
                .title("Event Admin API")
                .description("API para autenticacao de administradores e gerenciamento de eventos.")
                .version("1.0.0")
                .build();
    }
}
