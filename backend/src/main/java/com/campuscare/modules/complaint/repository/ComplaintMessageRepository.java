package com.campuscare.modules.complaint.repository;

import com.campuscare.modules.complaint.domain.ComplaintMessage;
import com.campuscare.modules.complaint.domain.MessageType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintMessageRepository extends JpaRepository<ComplaintMessage, Long> {

    List<ComplaintMessage> findByComplaintIdOrderByCreatedAtAsc(Long complaintId);

    List<ComplaintMessage> findByComplaintIdAndMessageTypeNotOrderByCreatedAtAsc(
            Long complaintId, MessageType excludedType
    );
}
