package com.campuscare.modules.complaint.repository;

import com.campuscare.modules.complaint.domain.ComplaintAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintAttachmentRepository extends JpaRepository<ComplaintAttachment, Long> {

    List<ComplaintAttachment> findByComplaintId(Long complaintId);

    List<ComplaintAttachment> findByMessageId(Long messageId);
}
