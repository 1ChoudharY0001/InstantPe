
package com.banking.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.banking.backend.entity.RevokedToken;

public interface RevokedTokenRepository
        extends JpaRepository<RevokedToken, Long> {

    Optional<RevokedToken> findByTokenId(String tokenId);

    boolean existsByTokenId(String tokenId);
}
