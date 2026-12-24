package com.project2026.taskboard.application.services;

import java.util.List;

import org.springframework.stereotype.Service;

import com.project2026.taskboard.application.usecases.HistoryUseCase;
import com.project2026.taskboard.domain.models.History;
import com.project2026.taskboard.infraestructure.repositories.HistoryRepository;

@Service("historyService")
public class HistoryService implements HistoryUseCase {

    private final HistoryRepository historyRepository;

    public HistoryService(HistoryRepository historyRepository) {
        this.historyRepository = historyRepository;
    }

    @Override
    public List<History> getAllHistory() {
        return historyRepository.findAll()
                .stream()
                .toList();
    }

    @Override
    public History createHistory(History history) {
        // action_date tiene DEFAULT NOW() en la BD como red de seguridad, pero
        // con open-in-view la entidad devuelta por save() no lleva la fecha
        // (y el frontend la antepone al historial con fecha null, rompiendo la
        // búsqueda). El servicio fija la fecha antes de guardar; la columna es
        // insertable, así que la respuesta incluye la fecha real.
        if (history.getActionDate() == null) {
            history.setActionDate(java.time.Instant.now());
        }
        return this.historyRepository.save(history);
    }

    @Override
    public void deleteAllHistory() {
        historyRepository.deleteAll();
    }

    @Override
    public void deleteHistoryForTask(long id) {
        historyRepository.deleteByTaskId(id);
    }

    @Override
    public void deleteHistory(long id) {
        historyRepository.deleteById(id);
    }
}
