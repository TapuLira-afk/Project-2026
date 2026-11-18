package com.project2026.taskboard.infraestructure.controllers.advice;

import org.springframework.stereotype.Component;

import com.project2026.taskboard.domain.models.TaskStatus;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

@Component
public class TaskStatusValidator implements ConstraintValidator<ValidTaskStatus, String> {

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isBlank()) {
            return false; 
        }
        return TaskStatus.fromValue(value) != null;
    }
}