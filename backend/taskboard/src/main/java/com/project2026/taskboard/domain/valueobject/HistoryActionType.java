package com.project2026.taskboard.domain.valueobject;

public enum HistoryActionType {
    CREATED("Created Task"),
    UPDATED("Updated"),
    DELETED("Delete"),
    ADD_TAG("Add tag"),
    DELETE_TAG("Delete tag");

    private final String displayName;

    HistoryActionType(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }

    // Para obtener el mensaje con el nombre del tag
    public String getMessageWithTag(String tagName) {
        if (this == ADD_TAG) {
            return "Add tag: " + tagName;
        } else if (this == DELETE_TAG) {
            return "Delete tag: " + tagName;
        }
        return displayName;
    }
}