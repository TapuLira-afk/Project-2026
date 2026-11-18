package com.project2026.taskboard.application.usecases;

import java.util.List;

import com.project2026.taskboard.domain.models.History;

public interface HistoryUseCase {
    public List<History> getAllHistory();

    public History createHistory(History history);

    public void deleteAllHistory();

    public void deleteHistoryForTask(long id);

    public void deleteHistory(long id);
}
