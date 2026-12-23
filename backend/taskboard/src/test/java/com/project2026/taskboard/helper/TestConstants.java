package com.project2026.taskboard.helper;

public final class TestConstants {
    private TestConstants() {}
    // Varius variables
    public static final String VAR_LOCATION = "Location";

    // Paths
    public static final String PATH_HTTP_TASK = "/api/tasks";
    public static final String PATH_HTTP_TASK_BAR = "/api/tasks/";
    public static final String PATH_HTTP_TASK_REORDER = "/api/tasks/reorder";


    // Valid states
    public static final String STATUS_TODO = "To Do";
    public static final String STATUS_IN_PROGRESS = "In Progress";
    public static final String STATUS_DONE = "Done";

    // Error message
    public static final String ERROR_STATUS_REQUIRED = "Status must be 'To Do', 'In Progress', or 'Done'";
    public static final String ERROR_BD = "Error inesperado en base de datos";
    public static final String ERROR_TITLE_CHARACTERS = "Title must be between 1 and 20 characters";
    public static final String ERROR_DATA = "Error: No hay datos previstos";
    public static final String ERROR_VALIDATION = "Validation failed";

}
