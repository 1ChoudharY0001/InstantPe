
package com.banking.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.banking.backend.entity.UpiRecipient;

public interface UpiRecipientRepository
        extends JpaRepository<UpiRecipient, Long> {

    List<UpiRecipient> findByUserIdOrderByIdDesc(Long userId);

    Optional<UpiRecipient> findByIdAndUserId(Long id, Long userId);

    boolean existsByUserIdAndUpiIdIgnoreCase(
            Long userId, String upiId);

    boolean existsByUserIdAndMobileNumber(
            Long userId, String mobileNumber);
}
