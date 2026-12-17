
package com.banking.backend.dto;

import java.math.BigDecimal;
import java.time.Instant;

public class WalletTransactionResponse {

    private Long id;
    private String accountNumber;
    private BigDecimal amount;
    private String transactionType;
    private Instant createdAt;

    public WalletTransactionResponse(
            Long id,
            String accountNumber,
            BigDecimal amount,
            String transactionType,
            Instant createdAt) {

        this.id = id;
        this.accountNumber = accountNumber;
        this.amount = amount;
        this.transactionType = transactionType;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getTransactionType() {
        return transactionType;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
