package com.banking.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;

import com.banking.backend.entity.BankAccount;

public interface BankAccountRepository extends JpaRepository<BankAccount, Long> {

    Optional<BankAccount> findByAccountNumber(String accountNumber);

    List<BankAccount> findByUserId(Long userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM BankAccount b WHERE b.id = :id")
    Optional<BankAccount> findByIdForUpdate(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT b FROM BankAccount b
        WHERE b.user.id = :userId
        ORDER BY b.id
    """)
    List<BankAccount> findByUserIdForUpdate(@Param("userId") Long userId);
    
    List<BankAccount> findByUserIdAndIsActiveTrue(Long userId);

    Optional<BankAccount> findByAccountNumberAndIsActiveTrue(
            String accountNumber
    );
}