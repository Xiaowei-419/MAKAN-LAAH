package com.makanlaah.dto;

import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(@Size(max = 80) String displayName) {
}
