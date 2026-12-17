package com.banking.backend.service;

import java.util.Date;

import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import javax.crypto.SecretKey;

@Service
public class JwtService {

	private final String secretKey = System.getenv("JWT_SECRET");
	
	private SecretKey getSigningKey() {
		byte[] keyBytes = Decoders.BASE64.decode(secretKey);

        return Keys.hmacShaKeyFor(keyBytes);
	}

	public String generateToken(Long userId) {
	
	    Date currentDate = new Date();
	
	    Date expirationDate = new Date(
	            currentDate.getTime() + 30 * 60 * 1000
	    );
	
	    return Jwts.builder()
	            .id(java.util.UUID.randomUUID().toString())
	            .subject(userId.toString())
	            .issuedAt(currentDate)
	            .expiration(expirationDate)
	            .signWith(getSigningKey())
	            .compact();
	}

	public String extractUserId(String token) {

	    return extractAllClaims(token)
	            .getSubject();
	}

	private Claims extractAllClaims(String token) {

	    return Jwts.parser()
	            .verifyWith(getSigningKey())
	            .build()
	            .parseSignedClaims(token)
	            .getPayload();
	}

	public boolean isTokenValid(String token, Long userId) {

	    String extractedUserId = extractUserId(token);

	    return extractedUserId.equals(userId.toString());
	}

	public String extractTokenId(String token) {
	
	    return extractAllClaims(token).getId();
	}
	
	public java.time.Instant extractExpirationTime(String token) {
	
	    return extractAllClaims(token)
	            .getExpiration()
	            .toInstant();
	}

}
