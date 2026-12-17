package com.banking.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {
	
	@GetMapping("/api/health")
	public String checkHealth() {
		return "Banking Backend is running successfully!";
	}
}
