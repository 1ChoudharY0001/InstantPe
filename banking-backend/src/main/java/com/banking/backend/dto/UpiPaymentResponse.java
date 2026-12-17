package com.banking.backend.dto;

import java.math.BigDecimal;
import java.time.Instant;

public class UpiPaymentResponse {

    private Long id;
    private BigDecimal amount;
    private String transactionType;
    private String counterpartyName;
    private String counterpartyReference;
    private String accountNumber;
    private String status;
    private String description;
    private Instant createdAt;

    public UpiPaymentResponse(
            Long id,
            BigDecimal amount,
            String transactionType,
            String counterpartyName,
            String counterpartyReference,
            String accountNumber,
            String status,
            String description,
            Instant createdAt) {

        this.id = id;
        this.amount = amount;
        this.transactionType = transactionType;
        this.counterpartyName = counterpartyName;
        this.counterpartyReference = counterpartyReference;
        this.accountNumber = accountNumber;
        this.status = status;
        this.description = description;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getTransactionType() {
        return transactionType;
    }

    public String getCounterpartyName() {
        return counterpartyName;
    }

    public String getCounterpartyReference() {
        return counterpartyReference;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getStatus() {
        return status;
    }

    public String getDescription() {
        return description;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}