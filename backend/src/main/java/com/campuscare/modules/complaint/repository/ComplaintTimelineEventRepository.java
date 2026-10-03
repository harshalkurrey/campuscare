package com.campuscare.modules.complaint.repository;

import com.campuscare.modules.complaint.domain.ComplaintTimelineEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintTimelineEventRepository extends JpaRepository<ComplaintTimelineEvent, Long> {

    List<ComplaintTimelineEvent> findByComplaintIdOrderByCreatedAtAsc(Long complaintId);

    List<ComplaintTimelineEvent> findByComplaintIdAndInternalOnlyFalseOrderByCreatedAtAsc(Long complaintId);
}
