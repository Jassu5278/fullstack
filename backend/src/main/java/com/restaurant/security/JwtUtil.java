package com.restaurant.security;

import io.jsonwebtoken.*;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import java.util.Date;

@Component
public class JwtUtil {

    private final String jwtSecret ="9a4f2c8d3b7a1e6f45c8a0b3f267d8b1d4e6f3c8a9b2e5f8c1a4d7b0e3f6c9a2b5d8e1f4c7a0b3d6e9f2c5b8a1d4e7f0c3b6a9d2e5f8c1b4a7d0e3f6c9b2a5d8";  // Move to application.properties in production
    private final long jwtExpiration = 86400000; // 1 day

    public String generateToken(UserDetails userDetails) {
        CustomUserDetails customUser = (CustomUserDetails) userDetails;
        return Jwts.builder()
                .setSubject(customUser.getUsername())
                .claim("role", "ROLE_" + customUser.getUser().getRole().name())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + jwtExpiration))
                .signWith(SignatureAlgorithm.HS256, jwtSecret)
                .compact();
    }

    public String extractUsername(String token) {
        return Jwts.parser()
                .setSigningKey(jwtSecret)
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parser().setSigningKey(jwtSecret).parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}
