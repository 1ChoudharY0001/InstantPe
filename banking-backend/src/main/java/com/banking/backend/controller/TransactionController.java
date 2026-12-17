
package com.banking.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.banking.backend.dto.TransactionResponse;
import com.banking.backend.dto.TransferRequest;
import com.banking.backend.service.TransactionService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(
            TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping("/transfer")
    public ResponseEntity<TransactionResponse> transferMoney(
            @Valid @RequestBody TransferRequest request,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        TransactionResponse response =
                transactionService.transferMoney(request, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getHistory(
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        List<TransactionResponse> transactions =
                transactionService.getTransactionHistory(userId);

        return ResponseEntity.ok(transactions);
    }
}
