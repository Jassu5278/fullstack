// service/ReportService.java
package com.restaurant.service;

import java.util.Date;
import java.util.Map;

public interface ReportService {
    double revenue(Date from, Date to);
    Map<String, Double> revenueByCategory(Date from, Date to);
    Map<String, Long> ordersByStatus(Date from, Date to);
}
