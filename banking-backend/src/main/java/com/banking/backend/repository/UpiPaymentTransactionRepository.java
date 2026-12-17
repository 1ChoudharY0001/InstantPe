package com.banking.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.banking.backend.entity.UpiPaymentTransaction;

public interface UpiPaymentTransactionRepository
        extends JpaRepository<UpiPaymentTransaction, Long> {

    List<UpiPaymentTransaction> findByUserIdOrderByCreatedAtDesc(Long userId);
}