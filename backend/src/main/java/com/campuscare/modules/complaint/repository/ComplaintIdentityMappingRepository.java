package com.campuscare.modules.complaint.repository;

import com.campuscare.modules.complaint.domain.ComplaintIdentityMapping;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ComplaintIdentityMappingRepository extends JpaRepository<ComplaintIdentityMapping, Long> {

    Optional<ComplaintIdentityMapping> findByComplaintId(Long complaintId);

    Optional<ComplaintIdentityMapping> findByTrackingHash(String trackingHash);

    Page<ComplaintIdentityMapping> findByStudentIdOrderByCreatedAtDesc(Long studentId, Pageable pageable);

    @Query("SELECT m.complaint.id FROM ComplaintIdentityMapping m WHERE m.student.id = :studentId")
    List<Long> findComplaintIdsByStudentId(@Param("studentId") Long studentId);

    boolean existsByComplaintIdAndStudentId(Long complaintId, Long studentId);
}
