// repository/OrderRepository.java
package com.restaurant.repository;

import com.restaurant.model.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Date;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByWaiterId(Long waiterId);
    List<Order> findByCustomerId(Long customerId);
    List<Order> findByCustomerUsername(String username);
    List<Order> findByWaiterUsername(String username);
    List<Order> findByStatus(OrderStatus status);
    List<Order> findByCreatedAtBetween(Date from, Date to);
    List<Order> findByType(OrderType type);
}
