package com.banking.backend.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import jakarta.persistence.Column;
import jakarta.validation.constraints.Pattern;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;

@Entity
@Table(name = "users")
public class User {


	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;
	
	@NotBlank(message = "Full name is required")
	@Size(min = 3, max = 100)
	private String fullName;
	
	@NotBlank(message = "Mobile number is required")
	@Pattern(
	    regexp = "^[6-9][0-9]{9}$",
	    message = "Enter a valid 10-digit Indian mobile number"
	)
	@Column(nullable = false, unique = true)
	private String mobileNumber;
	
	@NotBlank(message = "Password is required")
	@Size(min = 8, message = "Password must contain at least 8 characters")
	private String password;

	
	public User() {
		
	}
	
	public User(String fullName, String mobileNumber, String password) {
	    this.fullName = fullName;
	    this.mobileNumber = mobileNumber;
	    this.password = password;
	}
	
	public Long getId() {
		return id;
	}
	public void setId(Long id) {
		this.id = id;
	}
	public String getFullName() {
		return fullName;
	}
	public void setFullName(String fullName) {
		this.fullName = fullName;
	}
	public String getMobileNumber() {
	    return mobileNumber;
	}
	public void setMobileNumber(String mobileNumber) {
	    this.mobileNumber = mobileNumber;
	}
	public String getPassword() {
		return password;
	}
	public void setPassword(String password) {
		this.password = password;
	}
}
