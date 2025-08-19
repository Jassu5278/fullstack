package com.restaurant.repository;

import com.restaurant.model.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MenuRepository extends JpaRepository<User, Long> {
    
}
