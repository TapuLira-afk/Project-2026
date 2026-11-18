package com.project2026.taskboard.domain.models;

import java.time.Instant;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@Table(name = "history")
public class History {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "task_id", nullable = false)
    private Long taskId;

    @Column(name = "action", nullable = false)
    private String action;

    @Column(name = "action_date", columnDefinition = "TIMESTAMPTZ DEFAULT NOW()", insertable = false, updatable = false)
    private Instant actionDate;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "\"values\"", columnDefinition = "jsonb")
    private TaskSnapshot values;

    public History(Long taskId, String action) {
        this.taskId = taskId;
        this.action = action;
    }
}
