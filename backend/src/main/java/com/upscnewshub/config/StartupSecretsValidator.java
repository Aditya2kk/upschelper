package com.upscnewshub.config;

import org.springframework.beans.factory.config.BeanFactoryPostProcessor;
import org.springframework.beans.factory.config.ConfigurableListableBeanFactory;
import org.springframework.context.EnvironmentAware;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

/**
 * Fails startup before any other bean (DataSource, security, controllers) is created
 * when JWT_SECRET or ADMIN_SECRET is missing, or JWT_SECRET is shorter than 32 bytes.
 * Being a BeanFactoryPostProcessor guarantees it runs before regular bean instantiation.
 */
@Component
public class StartupSecretsValidator implements BeanFactoryPostProcessor, EnvironmentAware {

    private Environment environment;

    @Override
    public void setEnvironment(Environment environment) {
        this.environment = environment;
    }

    @Override
    public void postProcessBeanFactory(ConfigurableListableBeanFactory beanFactory) {
        SecretsValidator.requireValid(
                environment.getProperty("app.jwt.secret"),
                environment.getProperty("app.security.admin-secret")
        );
    }
}
