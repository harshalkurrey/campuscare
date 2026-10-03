package com.campuscare.modules.timetable.repository;

import com.campuscare.modules.timetable.domain.DayOfWeek;
import com.campuscare.modules.timetable.domain.TimetableEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalTime;
import java.util.List;

@Repository
public interface TimetableRepository extends JpaRepository<TimetableEntry, Long> {

    List<TimetableEntry> findByDepartmentIdAndSemesterAndSection(Long departmentId, int semester, String section);

    List<TimetableEntry> findByFacultyId(Long facultyId);

    @Query("SELECT COUNT(t) > 0 FROM TimetableEntry t " +
           "WHERE t.roomNumber = :roomNumber " +
           "AND t.dayOfWeek = :dayOfWeek " +
           "AND (:id IS NULL OR t.id != :id) " +
           "AND (:startTime < t.endTime AND :endTime > t.startTime)")
    boolean existsRoomConflict(
            @Param("roomNumber") String roomNumber,
            @Param("dayOfWeek") DayOfWeek dayOfWeek,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("id") Long id
    );

    @Query("SELECT COUNT(t) > 0 FROM TimetableEntry t " +
           "WHERE t.faculty.id = :facultyId " +
           "AND t.dayOfWeek = :dayOfWeek " +
           "AND (:id IS NULL OR t.id != :id) " +
           "AND (:startTime < t.endTime AND :endTime > t.startTime)")
    boolean existsFacultyConflict(
            @Param("facultyId") Long facultyId,
            @Param("dayOfWeek") DayOfWeek dayOfWeek,
            @Param("startTime") LocalTime startTime,
            @Param("endTime") LocalTime endTime,
            @Param("id") Long id
    );
}
