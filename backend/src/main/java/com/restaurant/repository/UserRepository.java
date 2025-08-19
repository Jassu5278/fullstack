package com.restaurant.repository;

import com.restaurant.model.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    
    // Use Optional to handle cases where user might not exist
    Optional<User> findByUsername(String username);
    
    // Add method to check for duplicates
    boolean existsByUsername(String username);
    
    // Add method to find all users with same username (for debugging)
    @Query("SELECT u FROM User u WHERE u.username = :username")
    List<User> findAllByUsername(@Param("username") String username);
}
