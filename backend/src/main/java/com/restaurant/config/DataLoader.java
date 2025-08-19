package com.restaurant.config;

import com.restaurant.model.*;
import com.restaurant.repository.*;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataLoader {

    @Bean
    CommandLineRunner initData(
            UserRepository users, 
            MenuItemRepository menu, 
            RestaurantTableRepository tables,
            PasswordEncoder encoder
    ){
        return args -> {
            // Create users only if they don't exist to prevent duplicates
            if (!users.existsByUsername("owner")) {
                users.save(new User(null,"owner", encoder.encode("owner123"), Role.OWNER));
            }
            if (!users.existsByUsername("waiter1")) {
                users.save(new User(null,"waiter1", encoder.encode("waiter123"), Role.WAITER));
            }
            if (!users.existsByUsername("cust1")) {
                users.save(new User(null,"cust1", encoder.encode("cust123"), Role.CUSTOMER));
            }
            
            // Add additional unique users to avoid conflicts
            if (!users.existsByUsername("waiter")) {
                users.save(new User(null,"waiter", encoder.encode("waiter123"), Role.WAITER));
            }
            if (!users.existsByUsername("cust")) {
                users.save(new User(null,"cust", encoder.encode("cust123"), Role.CUSTOMER));
            }
            
            // Create universal walk-in customer
            if (!users.existsByUsername("walkin_customer")) {
                users.save(new User(null, "walkin_customer", encoder.encode("walkin123"), Role.CUSTOMER));
            }
            
            if (menu.findAll().isEmpty()) {
                menu.save(new MenuItem(null,"Margherita Pizza", "Classic cheese and tomato pizza", 8.5, "Pizza", true, "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400"));
                menu.save(new MenuItem(null,"Veg Burger", "Fresh vegetable patty burger", 5.0, "Burger", true, "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=400"));
                menu.save(new MenuItem(null,"Pasta Alfredo", "Creamy alfredo pasta", 7.0, "Pasta", true, "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400"));
                menu.save(new MenuItem(null,"Caesar Salad", "Fresh garden salad with caesar dressing", 6.0, "Salad", true, "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400"));
                menu.save(new MenuItem(null,"Chocolate Cake", "Rich chocolate dessert", 4.5, "Dessert", true, "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400"));
            }
            if (tables.findAll().isEmpty()) {
                tables.save(new RestaurantTable(null,1,true));
                tables.save(new RestaurantTable(null,2,true));
                tables.save(new RestaurantTable(null,3,true));
            }
        };
    }
}
