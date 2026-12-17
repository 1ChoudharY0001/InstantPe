package com.banking.backend.dto;

public class UserResponse {

	private Long id;
	private String fullName;
	private String mobileNumber;
	
	public UserResponse() {
		
	}
	
	public UserResponse(Long id, String fullName, String mobileNumber) {
		this.id = id;
		this.fullName = fullName;
		this.mobileNumber = mobileNumber;
	}
	
	public Long getId() {
		return id;
	}
	public String getFullName() {
		return fullName;
	}
	public String getMobileNumber() {
		return mobileNumber;
	}
}
