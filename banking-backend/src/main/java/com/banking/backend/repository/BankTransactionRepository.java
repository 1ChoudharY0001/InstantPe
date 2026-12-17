package com.banking.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.banking.backend.entity.BankTransaction;

public interface BankTransactionRepository
        extends JpaRepository<BankTransaction, Long> {

    @Query("""
        SELECT t FROM BankTransaction t
        WHERE t.senderAccount.user.id = :userId
           OR t.receiverAccount.user.id = :userId
        ORDER BY t.createdAt DESC
    """)
    List<BankTransaction> findAllByUserId(
            @Param("userId") Long userId
    );

    @Query("""
        SELECT COUNT(t) > 0 FROM BankTransaction t
        WHERE t.senderAccount.id = :accountId
           OR t.receiverAccount.id = :accountId
    """)
    boolean existsByAccountId(
            @Param("accountId") Long accountId
    );
}