package com.project2026.taskboard.infraestructure.repositories;

import java.time.Instant;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.project2026.taskboard.domain.models.History;

public interface HistoryRepository extends JpaRepository<History, Long> {

    List<History> findByTaskIdOrderByActionDateDesc(Long taskId);

    List<History> findByAction(String action);

    List<History> findByActionDateBetween(Instant start, Instant end);

    List<History> findByTaskIdAndAction(Long taskId, String action);

    @Query("SELECT h FROM History h WHERE h.taskId = :taskId ORDER BY h.actionDate DESC")
    List<History> findLastNByTaskId(@Param("taskId") Long taskId, @Param("limit") int limit);

    @Modifying
    @Query("DELETE FROM History h WHERE h.taskId = :taskId")
    void deleteByTaskId(@Param("taskId") Long taskId);
}