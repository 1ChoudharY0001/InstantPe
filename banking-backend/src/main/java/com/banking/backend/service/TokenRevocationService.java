
package com.banking.backend.service;

import org.springframework.stereotype.Service;

import com.banking.backend.entity.RevokedToken;
import com.banking.backend.repository.RevokedTokenRepository;

@Service
public class TokenRevocationService {

    private final RevokedTokenRepository revokedTokenRepository;
    private final JwtService jwtService;

    public TokenRevocationService(
            RevokedTokenRepository revokedTokenRepository,
            JwtService jwtService) {

        this.revokedTokenRepository = revokedTokenRepository;
        this.jwtService = jwtService;
    }

    public void revokeToken(String token) {

        String tokenId = jwtService.extractTokenId(token);

        if (!revokedTokenRepository.existsByTokenId(tokenId)) {

            RevokedToken revokedToken = new RevokedToken(
                    tokenId,
                    jwtService.extractExpirationTime(token)
            );

            revokedTokenRepository.save(revokedToken);
        }
    }

    public boolean isTokenRevoked(String tokenId) {

        return revokedTokenRepository.existsByTokenId(tokenId);
    }
}
