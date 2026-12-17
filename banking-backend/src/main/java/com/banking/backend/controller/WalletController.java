
package com.banking.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

import org.springframework.security.core.Authentication;

import com.banking.backend.dto.WalletRequest;
import com.banking.backend.dto.WalletResponse;
import com.banking.backend.dto.WalletTransactionResponse;
import com.banking.backend.service.WalletService;

@RestController
@RequestMapping("/api/wallet")
public class WalletController {

    private final WalletService walletService;

    public WalletController(WalletService walletService) {
        this.walletService = walletService;
    }

    @GetMapping
    public WalletResponse getWallet(Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        return walletService.getWallet(userId);
    }

    @PostMapping("/add")
    @ResponseStatus(HttpStatus.CREATED)
    public WalletTransactionResponse addMoney(
            @Valid @RequestBody WalletRequest request,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        return walletService.addMoney(request, userId);
    }

    @PostMapping("/withdraw")
    @ResponseStatus(HttpStatus.CREATED)
    public WalletTransactionResponse withdrawMoney(
            @Valid @RequestBody WalletRequest request,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        return walletService.withdrawMoney(request, userId);
    }

    @GetMapping("/transactions")
    public List<WalletTransactionResponse> getTransactions(
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        return walletService.getWalletTransactions(userId);
    }
}
