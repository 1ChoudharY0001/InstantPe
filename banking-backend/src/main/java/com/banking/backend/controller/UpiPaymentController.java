package com.banking.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.banking.backend.dto.DemoReceiveRequest;
import com.banking.backend.dto.UpiPaymentRequest;
import com.banking.backend.dto.UpiPaymentResponse;
import com.banking.backend.service.UpiPaymentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/upi-payments")
public class UpiPaymentController {

    private final UpiPaymentService upiPaymentService;

    public UpiPaymentController(UpiPaymentService upiPaymentService) {
        this.upiPaymentService = upiPaymentService;
    }

    @PostMapping("/send")
    public ResponseEntity<UpiPaymentResponse> sendMoney(
            @Valid @RequestBody UpiPaymentRequest request,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        UpiPaymentResponse response =
                upiPaymentService.sendMoney(request, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/receive-demo")
    public ResponseEntity<UpiPaymentResponse> receiveDemoMoney(
            @Valid @RequestBody DemoReceiveRequest request,
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        UpiPaymentResponse response =
                upiPaymentService.receiveDemoMoney(request, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    @GetMapping
    public ResponseEntity<java.util.List<UpiPaymentResponse>> getTransactionHistory(
            Authentication authentication) {

        Long userId = Long.valueOf(authentication.getName());

        return ResponseEntity.ok(
                upiPaymentService.getTransactionHistory(userId));
    }
}