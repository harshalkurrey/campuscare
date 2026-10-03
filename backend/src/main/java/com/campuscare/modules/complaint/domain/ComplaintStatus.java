package com.campuscare.modules.complaint.domain;

public enum ComplaintStatus {
    SUBMITTED(20),
    UNDER_REVIEW(40),
    IN_PROGRESS(60),
    RESOLVED(80),
    CLOSED(100);

    private final int progressPercentage;

    ComplaintStatus(int progressPercentage) {
        this.progressPercentage = progressPercentage;
    }

    public int getProgressPercentage() {
        return progressPercentage;
    }

    public boolean canTransitionTo(ComplaintStatus next) {
        if (this == next) return true;
        return switch (this) {
            case SUBMITTED -> next == UNDER_REVIEW || next == IN_PROGRESS;
            case UNDER_REVIEW -> next == IN_PROGRESS || next == RESOLVED;
            case IN_PROGRESS -> next == RESOLVED || next == UNDER_REVIEW;
            case RESOLVED -> next == CLOSED || next == IN_PROGRESS; // can reopen to IN_PROGRESS
            case CLOSED -> next == IN_PROGRESS; // via approved reopen request
        };
    }
}
