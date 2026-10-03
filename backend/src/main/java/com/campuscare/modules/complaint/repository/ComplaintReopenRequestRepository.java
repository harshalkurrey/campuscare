package com.campuscare.modules.complaint.repository;

import com.campuscare.modules.complaint.domain.ComplaintReopenRequest;
import com.campuscare.modules.complaint.domain.ReopenStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ComplaintReopenRequestRepository extends JpaRepository<ComplaintReopenRequest, Long> {

    List<ComplaintReopenRequest> findByComplaintIdOrderByCreatedAtDesc(Long complaintId);

    Optional<ComplaintReopenRequest> findFirstByComplaintIdAndStatusOrderByCreatedAtDesc(Long complaintId, ReopenStatus status);

    boolean existsByComplaintIdAndStatus(Long complaintId, ReopenStatus status);
}
