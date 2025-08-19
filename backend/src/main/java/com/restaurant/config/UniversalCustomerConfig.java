package com.restaurant.config;

import com.restaurant.model.User;
import com.restaurant.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class UniversalCustomerConfig {

    @Bean
    CommandLineRunner initUniversalCustomer(UserRepository userRepository) {
        return args -> {
            // Create universal customer if not exists
            if (!userRepository.findByUsername("Universal Customer").isPresent()) {
                User universalCustomer = new User();
                universalCustomer.setUsername("Universal Customer");
                universalCustomer.setPassword("universal123");
                universalCustomer.setRole(com.restaurant.model.Role.CUSTOMER);
                userRepository.save(universalCustomer);
            }
        };
    }
}
