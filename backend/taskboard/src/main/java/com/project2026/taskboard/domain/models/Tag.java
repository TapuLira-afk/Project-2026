package com.project2026.taskboard.domain.models;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "tag")
@Schema(description = "Etiqueta asociada a una tarea")
public class Tag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "ID del tag", example = "1")
    private Long id;

    @Column(unique = true, nullable = false)
    @Schema(description = "Nombre del tag", example = "urgente")
    private String name;

    public Tag(String name) {
        this.name = name;
    }
}