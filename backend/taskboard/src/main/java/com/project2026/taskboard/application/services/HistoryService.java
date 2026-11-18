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
