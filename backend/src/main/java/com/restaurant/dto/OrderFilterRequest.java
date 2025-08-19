package com.restaurant.dto;

import java.time.LocalDateTime;

public class OrderFilterRequest {
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private String status;
    private Long waiterId;

    // Constructors
    public OrderFilterRequest() {}

    public OrderFilterRequest(LocalDateTime startDate, LocalDateTime endDate, String status, Long waiterId) {
        this.startDate = startDate;
        this.endDate = endDate;
        this.status = status;
        this.waiterId = waiterId;
    }

    // Getters and Setters
    public LocalDateTime getStartDate() { return startDate; }
    public void setStartDate(LocalDateTime startDate) { this.startDate = startDate; }
    
    public LocalDateTime getEndDate() { return endDate; }
    public void setEndDate(LocalDateTime endDate) { this.endDate = endDate; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public Long getWaiterId() { return waiterId; }
    public void setWaiterId(Long waiterId) { this.waiterId = waiterId; }
}
