package com.restaurant.config;

import com.restaurant.model.User;
import com.restaurant.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Configuration
public class DuplicateUserCleanup {

    @Bean
    @Order(1) // Run before DataLoader
    CommandLineRunner cleanupDuplicates(UserRepository userRepository) {
        return args -> {
            // Find all duplicate usernames
            Map<String, List<User>> usersByUsername = userRepository.findAll()
                    .stream()
                    .collect(Collectors.groupingBy(User::getUsername));
            
            // Remove duplicates, keeping only the first occurrence
            usersByUsername.entrySet().stream()
                    .filter(entry -> entry.getValue().size() > 1)
                    .forEach(entry -> {
                        String username = entry.getKey();
                        List<User> duplicateUsers = entry.getValue();
                        
                        // Keep the first user, delete the rest
                        User userToKeep = duplicateUsers.get(0);
                        duplicateUsers.stream()
                                .skip(1)
                                .forEach(user -> {
                                    userRepository.delete(user);
                                    System.out.println("Deleted duplicate user: " + username + " with ID: " + user.getId());
                                });
                        
                        System.out.println("Kept user: " + username + " with ID: " + userToKeep.getId());
                    });
        };
    }
}
