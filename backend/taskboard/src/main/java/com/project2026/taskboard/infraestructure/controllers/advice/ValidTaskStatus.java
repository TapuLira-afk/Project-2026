package com.project2026.taskboard.infraestructure.controllers.advice;

import java.lang.annotation.*;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

@Documented
@Constraint(validatedBy = TaskStatusValidator.class)
@Target({ ElementType.FIELD, ElementType.PARAMETER })
@Retention(RetentionPolicy.RUNTIME)
public @interface ValidTaskStatus {
    String message() default "Status must be 'To Do', 'In Progress', or 'Done'";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
