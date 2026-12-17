package com.banking.backend.dto;

import java.math.BigDecimal;

public class BankAccountResponse {

    private Long id;
    private String accountNumber;
    private String accountType;
    private BigDecimal balance;
    private String ifscCode;
    private String branchName;
    private boolean isDefault;

    public BankAccountResponse(
            Long id,
            String accountNumber,
            String accountType,
            BigDecimal balance,
            String ifscCode,
            String branchName,
            boolean isDefault) {

        this.id = id;
        this.accountNumber = accountNumber;
        this.accountType = accountType;
        this.balance = balance;
        this.ifscCode = ifscCode;
        this.branchName = branchName;
        this.isDefault = isDefault;
    }

    public Long getId() {
        return id;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public String getAccountType() {
        return accountType;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public String getIfscCode() {
        return ifscCode;
    }

    public String getBranchName() {
        return branchName;
    }

    public boolean isDefault() {
        return isDefault;
    }
}