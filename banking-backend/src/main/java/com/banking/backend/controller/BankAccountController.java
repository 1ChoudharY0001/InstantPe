package com.banking.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.banking.backend.dto.BankAccountRequest;
import com.banking.backend.dto.BankAccountResponse;
import com.banking.backend.entity.BankAccount;
import com.banking.backend.service.BankAccountService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/accounts")
public class BankAccountController {

    private final BankAccountService bankAccountService;

    public BankAccountController(BankAccountService bankAccountService) {
        this.bankAccountService = bankAccountService;
    }

    private BankAccountResponse toResponse(BankAccount account) {
        return new BankAccountResponse(
                account.getId(),
                account.getAccountNumber(),
                account.getAccountType(),
                account.getBalance(),
                account.getIfscCode(),
                account.getBranchName(),
                account.isDefault()
        );
    }

    @PostMapping
    public ResponseEntity<BankAccountResponse> createAccount(
            @Valid @RequestBody BankAccountRequest request,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        BankAccount bankAccount = new BankAccount();
        bankAccount.setAccountNumber(request.getAccountNumber());
        bankAccount.setAccountType(request.getAccountType());
        bankAccount.setIfscCode(request.getIfscCode());
        bankAccount.setBranchName(request.getBranchName());

        BankAccount savedAccount =
                bankAccountService.createAccount(bankAccount, userId);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(toResponse(savedAccount));
    }

    @GetMapping
    public ResponseEntity<List<BankAccountResponse>> getMyAccounts(
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        List<BankAccountResponse> accounts =
                bankAccountService.getAccountsByUserId(userId)
                        .stream()
                        .map(this::toResponse)
                        .toList();

        return ResponseEntity.ok(accounts);
    }

    @PatchMapping("/{id}/default")
    public ResponseEntity<BankAccountResponse> setDefaultAccount(
            @PathVariable Long id,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        BankAccount account =
                bankAccountService.setDefaultAccount(id, userId);

        return ResponseEntity.ok(toResponse(account));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAccount(
            @PathVariable Long id,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        bankAccountService.deleteAccount(id, userId);

        return ResponseEntity.noContent().build();
    }
}