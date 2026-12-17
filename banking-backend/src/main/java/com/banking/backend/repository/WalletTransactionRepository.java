package com.banking.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.banking.backend.entity.WalletTransaction;

public interface WalletTransactionRepository
        extends JpaRepository<WalletTransaction, Long> {

    List<WalletTransaction> findByWalletUserIdOrderByCreatedAtDesc(
            Long userId
    );

    boolean existsByBankAccount_Id(Long accountId);
}