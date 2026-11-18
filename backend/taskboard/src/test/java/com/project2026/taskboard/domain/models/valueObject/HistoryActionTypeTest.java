package com.project2026.taskboard.domain.models.valueObject;

import org.junit.jupiter.api.Test;

import com.project2026.taskboard.domain.valueobject.HistoryActionType;

import static org.assertj.core.api.Assertions.assertThat;

class HistoryActionTypeTest {

    @Test
    void getDisplayName_ShouldReturnCorrectValue() {
        assertThat(HistoryActionType.CREATED.getDisplayName()).isEqualTo("Created Task");
        assertThat(HistoryActionType.UPDATED.getDisplayName()).isEqualTo("Updated");
        assertThat(HistoryActionType.DELETED.getDisplayName()).isEqualTo("Delete");
        assertThat(HistoryActionType.ADD_TAG.getDisplayName()).isEqualTo("Add tag");
        assertThat(HistoryActionType.DELETE_TAG.getDisplayName()).isEqualTo("Delete tag");
    }

    @Test
    void getMessageWithTag_WhenAddTag_ShouldReturnTagMessage() {
        String result = HistoryActionType.ADD_TAG.getMessageWithTag("importante");
        assertThat(result).isEqualTo("Add tag: importante");
    }

    @Test
    void getMessageWithTag_WhenDeleteTag_ShouldReturnTagMessage() {
        String result = HistoryActionType.DELETE_TAG.getMessageWithTag("urgente");
        assertThat(result).isEqualTo("Delete tag: urgente");
    }

    @Test
    void getMessageWithTag_WhenOtherType_ShouldReturnDisplayName() {
        assertThat(HistoryActionType.CREATED.getMessageWithTag("cualquier"))
                .isEqualTo("Created Task");
        assertThat(HistoryActionType.UPDATED.getMessageWithTag("cualquier"))
                .isEqualTo("Updated");
        assertThat(HistoryActionType.DELETED.getMessageWithTag("cualquier"))
                .isEqualTo("Delete");
    }
}