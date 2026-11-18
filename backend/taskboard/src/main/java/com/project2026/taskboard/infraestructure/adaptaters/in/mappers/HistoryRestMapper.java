package com.project2026.taskboard.infraestructure.adaptaters.in.mappers;

import java.util.Collections;
import java.util.Map;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.project2026.taskboard.domain.models.History;
import com.project2026.taskboard.domain.models.TaskSnapshot;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.HistoryRequestDto;
import com.project2026.taskboard.infraestructure.adaptaters.in.dtos.HistoryResponseDTO;

@Mapper(componentModel = "spring")
public abstract class HistoryRestMapper {

    protected ObjectMapper objectMapper = new ObjectMapper();

    // Request → Entidad
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "actionDate", ignore = true)
    @Mapping(target = "values", source = "values", qualifiedByName = "mapToSnapshot")
    public abstract History toEntity(HistoryRequestDto dto);

    // Entidad → Response
    @Mapping(target = "values", source = "values", qualifiedByName = "snapshotToMap")
    public abstract HistoryResponseDTO toResponseDTO(History history);

    // Conversión Map → TaskSnapshot
    @Named("mapToSnapshot")
    protected TaskSnapshot mapToSnapshot(Map<String, Object> valuesMap) {
        if (valuesMap == null)
            return null;
        return objectMapper.convertValue(valuesMap, TaskSnapshot.class);
    }

    // Conversión TaskSnapshot → Map
    @Named("snapshotToMap")
    protected Map<String, Object> snapshotToMap(TaskSnapshot snapshot) {
        if (snapshot == null)
            return Collections.emptyMap();
        return objectMapper.convertValue(snapshot, new TypeReference<Map<String, Object>>() {
        });
    }
}